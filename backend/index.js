if (require.main === module) require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const mongoose = require('mongoose');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { createIntrusionProtection } = require('./security/ids-ips');

const app = express();
const http = require('http');
const { Server } = require('socket.io');

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || Buffer.byteLength(JWT_SECRET) < 32) {
  throw new Error('JWT_SECRET must be configured with at least 32 bytes.');
}

const allowedOrigins = (process.env.FRONTEND_ORIGINS ||
  (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173'))
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);
const uploadDirectory = path.join(__dirname, 'uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });

const upload = multer({
  dest: uploadDirectory,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      return callback(new Error('Only JPEG, PNG, and WebP images are allowed.'));
    }
    callback(null, true);
  }
});

const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: 1e6,
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"]
  },
  allowRequest: (req, callback) => {
    const origin = req.headers.origin;
    callback(null, !origin || allowedOrigins.includes(origin));
  }
});

const PORT = process.env.PORT || 5000;

// Middleware
app.disable('x-powered-by');
const trustedProxyHops = Number(process.env.TRUST_PROXY_HOPS);
if (Number.isInteger(trustedProxyHops) && trustedProxyHops > 0) {
  app.set('trust proxy', trustedProxyHops);
}

app.use(helmet());
app.use(createIntrusionProtection());
app.use((req, res, next) => {
  const origin = req.get('origin');
  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }
  next();
});
app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400
}));

const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' }
});
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' }
});
const gradingRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 12,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many image grading requests. Please try again later.' }
});

app.use('/api', apiRateLimit);
app.use('/api/auth', authRateLimit);
app.use('/api/ml/grade', gradingRateLimit);
app.use(express.json({ limit: '1mb' }));

// Socket.io Logic
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join_room', (offerId) => {
    socket.join(offerId);
    console.log(`User ${socket.id} joined room: ${offerId}`);
  });

  socket.on('send_message', async (data) => {
    // data: { offerId, senderId, senderName, text }
    try {
      if (mongoose.connection.readyState === 1) {
        const Message = require('./models/Message');
        const Offer = require('./models/Offer');
        const Notification = require('./models/Notification');
        const Listing = require('./models/Listing');

        const newMessage = new Message(data);
        await newMessage.save();

        // Find the other user to notify them
        const offer = await Offer.findById(data.offerId).populate('listingId');
        if (offer) {
          const isFarmerSender = data.senderId === offer.listingId.farmerId.toString();
          const recipientId = isFarmerSender ? offer.buyerId : offer.listingId.farmerId;
          
          if (recipientId) {
            await new Notification({
              userId: recipientId,
              title: `New Message from ${data.senderName}`,
              message: data.text.substring(0, 50) + (data.text.length > 50 ? '...' : '')
            }).save();
          }
        }
      }
      
      // Broadcast to everyone in the room (including sender to verify)
      io.to(data.offerId).emit('receive_message', { ...data, createdAt: new Date() });
    } catch (err) {
      console.error('Error saving message:', err);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Basic Route
app.get('/', (req, res) => {
  res.json({ message: 'Farmer Market API (Node.js/Express) is running!' });
});

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('./models/User');

const isValidEmail = email =>
  typeof email === 'string' &&
  email.length <= 254 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

const isValidRegistrationPassword = password =>
  typeof password === 'string' &&
  password.length >= 12 &&
  Buffer.byteLength(password, 'utf8') <= 72;

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, village, role } = req.body || {};
    if (!isValidEmail(email)) return res.status(400).json({ error: 'A valid email is required' });
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) {
      return res.status(400).json({ error: 'Name must be between 1 and 100 characters' });
    }
    if (!isValidRegistrationPassword(password)) {
      return res.status(400).json({ error: 'Password must be at least 12 characters and no more than 72 UTF-8 bytes' });
    }
    if (role !== undefined && !['farmer', 'buyer'].includes(role)) {
      return res.status(400).json({ error: 'Role must be farmer or buyer' });
    }
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Registration is temporarily unavailable' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) return res.status(409).json({ error: 'Email already exists' });
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      email: normalizedEmail,
      password: hashedPassword,
      name: name.trim(),
      role: role || 'farmer',
      location: { village }
    });
    await user.save();

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!isValidEmail(email) || typeof password !== 'string' || !password || Buffer.byteLength(password, 'utf8') > 72) {
      return res.status(400).json({ error: 'A valid email and password are required' });
    }
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Login is temporarily unavailable' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

const { GoogleGenAI } = require('@google/genai');

// --- ML Real Routes via Gemini ---
app.post('/api/ml/grade', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
  
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    // Fallback to random if they haven't configured the API key yet
    console.warn("No GEMINI_API_KEY found, falling back to mock grade.");
    const grades = ['A', 'A', 'B', 'C'];
    fs.unlink(req.file.path, err => {
      if (err) console.error('Failed to remove uploaded image:', err.message);
    });
    return setTimeout(() => res.json({
      grade: grades[Math.floor(Math.random() * grades.length)],
      confidence: parseFloat((0.75 + Math.random() * 0.24).toFixed(2)),
      filename: req.file.originalname
    }), 1500);
  }

  try {
    const sharp = require('sharp');
    const ai = new GoogleGenAI({ apiKey });
    
    // Resize image heavily to speed up transmission and processing
    const buffer = await sharp(req.file.path)
      .resize({ width: 512, height: 512, fit: 'inside' })
      .jpeg({ quality: 60 })
      .toBuffer();
      
    const mimeType = 'image/jpeg';
    const base64Image = buffer.toString('base64');
    
    const prompt = `You are an expert agricultural AI. Analyze this image of a crop. 
    Evaluate its quality based on visual appearance, color, size consistency, and visible defects.
    Classify it strictly into one of three grades:
    'A': Premium quality, clean, uniform, no defects.
    'B': Good quality, minor defects, slightly uneven.
    'C': Fair/Poor quality, noticeable defects, rot, or heavy dirt.
    
    Return ONLY a JSON object exactly like this, nothing else:
    {"grade": "A", "confidence": 0.95}
    Choose A, B, or C, and a confidence float between 0.0 and 1.0.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: [
        prompt,
        { inlineData: { data: base64Image, mimeType: mimeType } }
      ],
      config: {
        responseMimeType: "application/json",
      }
    });

    const result = JSON.parse(response.text);
    
    // Clean up temp file
    fs.unlinkSync(req.file.path);

    res.json({
      grade: result.grade || 'B',
      confidence: result.confidence || 0.85,
      filename: req.file.originalname
    });
  } catch (error) {
    console.error("Gemini ML Error:", error);
    // Cleanup if error
    if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: 'Failed to process image with ML model' });
  }
});

app.post('/api/ml/predict-price', async (req, res) => {
  const { crop, grade, mandi } = req.body;
  
  let basePrice = 2000;
  let source = "AI Baseline (Offline)";
  
  // Real-world integration via Data.gov.in (Agmarknet)
  if (process.env.DATAGOV_API_KEY) {
    try {
      // Example endpoint for current daily mandi prices
      const apiUrl = `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${process.env.DATAGOV_API_KEY}&format=json&filters[commodity]=${crop}`;
      const response = await fetch(apiUrl);
      const data = await response.json();
      
      if (data.records && data.records.length > 0) {
        // Average the modal prices from the real data
        const prices = data.records.map((r) => parseFloat(r.modal_price));
        basePrice = prices.reduce((a, b) => a + b, 0) / prices.length;
        source = "Live Agmarknet Data";
      }
    } catch (err) {
      console.error("Failed to fetch real mandi data:", err);
    }
  } else {
    // Realistic fallback baselines if no API key is provided
    const basePrices = {
      'Wheat': 2350,  // Approx current MSP
      'Tomato': 1800,
      'Onion': 2100,
      'Potato': 1500,
      'Rice (Paddy)': 2200,
      'Maize': 2090,
      'Bajra': 2500,
      'Jowar': 3180,
      'Chana (Gram)': 5440,
      'Tur (Arhar)': 7000,
      'Moong': 8558,
      'Masoor': 6425,
      'Brinjal': 1600,
      'Cabbage': 1200,
      'Cauliflower': 1400,
      'Okra (Bhindi)': 2500,
      'Carrot': 1800,
      'Mango': 5000,
      'Banana': 2000,
      'Apple': 7000,
      'Grapes': 4500,
      'Sugarcane': 315, // usually per quintal
      'Cotton': 6620,
      'Soybean': 4600,
      'Mustard': 5450,
      'Groundnut': 6377,
      'Garlic': 9000,
      'Ginger': 8500,
      'Chilli': 15000
    };
    basePrice = basePrices[crop] || 2000;
  }
  
  const gradeMultiplier = { 'A': 1.15, 'B': 0.95, 'C': 0.8 }[grade] || 1.0;
  
  // Base price is per quintal (100 kg)
  let suggestedPrice = basePrice * gradeMultiplier;
  
  // Scale price based on requested unit
  const requestedUnit = req.body.unit || 'quintal';
  if (requestedUnit === 'kg') {
    suggestedPrice = suggestedPrice / 100;
  } else if (requestedUnit === 'ton') {
    suggestedPrice = suggestedPrice * 10;
  }

  const variation = 0.98 + (Math.random() * 0.04); // +/- 2% market fluctuation
  let finalPrice = Math.round(suggestedPrice * variation);
  
  // If price is very low (e.g. per kg), round to 1 decimal instead of whole integer if needed, 
  // but Math.round is usually fine for rupees unless it's < 1. Let's keep it simple.
  if (finalPrice === 0) finalPrice = parseFloat((suggestedPrice * variation).toFixed(2));
  
  // Suggest nearest major market based on farmer's location
  const farmerLoc = (mandi || '').toLowerCase();
  
  let bestMandi = 'Local APMC'; // Default fallback
  const marketMap = {
    'pune': ['Pune APMC', 'Vashi Market, Mumbai'],
    'mumbai': ['Vashi Market, Mumbai', 'Kalyan APMC'],
    'nashik': ['Lasalgaon Mandi', 'Pimpalgaon Mandi'],
    'indore': ['Choithram Mandi, Indore', 'Ujjain Mandi'],
    'bhopal': ['Karond Mandi, Bhopal', 'Sehore Mandi'],
    'delhi': ['Azadpur Mandi', 'Ghazipur Mandi'],
    'bangalore': ['Yeshwanthpur APMC', 'K.R. Market'],
    'hyderabad': ['Bowenpally Market', 'Gudimalkapur'],
  };

  // Find a matching city in our simple database, or just suggest a generic nearby one
  let found = false;
  for (const city in marketMap) {
    if (farmerLoc.includes(city)) {
      const options = marketMap[city];
      bestMandi = options[Math.floor(Math.random() * options.length)];
      found = true;
      break;
    }
  }
  
  if (!found) {
    // If we don't know the city, suggest a dynamic "District Market" instead of their exact village
    bestMandi = farmerLoc ? `${farmerLoc.charAt(0).toUpperCase() + farmerLoc.slice(1)} District Mandi` : 'Nearest Major Mandi';
  }

  const trendDir = Math.random() > 0.5 ? 'up' : 'down';
  const demandLevel = Math.random() > 0.5 ? 'High' : 'Medium';
  const marketRankings = [bestMandi, ...Object.values(marketMap).flat()].slice(0, 3);
  
  let recommendation = `SELL AT ${bestMandi.toUpperCase()}`; // Default to suggesting the nearest major market
  
  // Refine recommendation based on demand
  if (trendDir === 'down' && demandLevel === 'Low') recommendation = 'HOLD & WAIT';
  if (trendDir === 'up' && demandLevel === 'High') recommendation = 'SELL NOW (HIGH DEMAND)';

  res.json({
    suggested_price: finalPrice,
    min_range: Math.round(finalPrice * 0.95),
    max_range: Math.round(finalPrice * 1.05),
    trend: trendDir,
    confidence: parseFloat((0.80 + Math.random() * 0.15).toFixed(2)),
    demand_prediction: demandLevel,
    market_ranking: marketRankings,
    best_mandi: bestMandi,
    recommendation: recommendation,
    data_source: source
  });
});

// Database Connection
function connectDatabase() {
  if (!process.env.MONGO_URI) {
    console.log('Skipping MongoDB connection. MONGO_URI not provided.');
    return;
  }

  const connectDB = () => {
    mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000
    })
      .then(() => console.log('Connected to MongoDB'))
      .catch(err => {
        console.error('MongoDB connection error, retrying in 5 seconds...', err.message);
        setTimeout(connectDB, 5000);
      });
  };
  connectDB();
}

// Models
const Listing = require('./models/Listing');

// --- Listing Routes ---
app.post('/api/listings', async (req, res) => {
  try {
    const { farmerId, cropType, quantity, unit, harvestDate, location, askingPrice, mlData } = req.body;
    
    // We'll mock the DB save if not connected to avoid crashing
    if (mongoose.connection.readyState !== 1) {
      return res.status(201).json({ message: 'Mock save successful', data: req.body });
    }

    if (farmerId === 'mock-id-offline' || !mongoose.Types.ObjectId.isValid(farmerId)) {
      return res.status(401).json({ error: 'You are using an old offline session. Please click Logout on the Dashboard, and create a new account to sync with MongoDB.' });
    }

    const newListing = new Listing({
      farmerId, cropType, quantity, unit, harvestDate, location, askingPrice, mlData
    });
    
    const savedListing = await newListing.save();
    res.status(201).json({ message: 'Listing created', data: savedListing });
  } catch (error) {
    console.error('Error saving listing:', error.message);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/listings', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      // Mock Data for Demo if MongoDB is not connected
      return res.json({ data: [
        {
          _id: 'mock-1',
          cropType: 'Wheat',
          quantity: 50,
          unit: 'quintal',
          location: 'Indore Mandi',
          askingPrice: 2350,
          mlData: { grade: 'A', confidence: 0.92 },
          farmerId: { name: 'Ramesh Singh' },
          createdAt: new Date().toISOString()
        },
        {
          _id: 'mock-2',
          cropType: 'Tomato',
          quantity: 200,
          unit: 'kg',
          location: 'Kolar',
          askingPrice: 1800,
          mlData: { grade: 'B', confidence: 0.85 },
          farmerId: { name: 'Suresh Kumar' },
          createdAt: new Date(Date.now() - 86400000).toISOString()
        }
      ] }); 
    }
    const listings = await Listing.find({ status: 'active' }).populate('farmerId', 'name location');
    res.json({ data: listings });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/listings/me', async (req, res) => {
  try {
    const { farmerId } = req.query;
    if (mongoose.connection.readyState !== 1) {
      return res.json({ data: [] });
    }
    const listings = await Listing.find({ farmerId, status: 'active' }).sort({ createdAt: -1 });
    res.json({ data: listings });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const Offer = require('./models/Offer');

  app.post('/api/offers', async (req, res) => {
    try {
      const { listingId, buyerId, offerPrice, deliveryLocation } = req.body;
      if (mongoose.connection.readyState !== 1) {
        return res.status(201).json({ message: 'Mock offer successful' });
      }
      const newOffer = new Offer({ listingId, buyerId, offerPrice, deliveryLocation });
      await newOffer.save();
      
      const listing = await Listing.findById(listingId);
      const buyer = await User.findById(buyerId);
      if (listing && buyer) {
        await new Notification({
          userId: listing.farmerId,
          title: 'New Offer Received!',
          message: `${buyer.name} sent an offer of ₹${offerPrice} for your ${listing.cropType}.`
        }).save();
      }

      res.status(201).json({ message: 'Offer placed successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/offers/buyer', async (req, res) => {
    try {
      const { buyerId } = req.query;
      if (mongoose.connection.readyState !== 1) {
        return res.json({ data: [] });
      }
      // Populate listing to show what they bid on
      const offers = await Offer.find({ buyerId }).populate('listingId').sort({ createdAt: -1 });
      res.json({ data: offers });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/offers/farmer', async (req, res) => {
    try {
      const { farmerId } = req.query;
      if (mongoose.connection.readyState !== 1) {
        return res.json({ data: [] });
      }
      
      const listings = await Listing.find({ farmerId });
      const listingIds = listings.map(l => l._id);
      
      const offers = await Offer.find({ listingId: { $in: listingIds } })
        .populate('listingId')
        .populate('buyerId', 'name location')
        .sort({ createdAt: -1 });
        
      res.json({ data: offers });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch('/api/offers/:id', async (req, res) => {
    try {
      const { status, offerPrice } = req.body;
      if (mongoose.connection.readyState !== 1) {
        return res.json({ message: 'Mock update' });
      }
      
      const updateData = {};
      if (status) updateData.status = status;
      if (offerPrice) updateData.offerPrice = offerPrice;

      const oldOffer = await Offer.findById(req.params.id).populate('listingId');
      const updatedOffer = await Offer.findByIdAndUpdate(req.params.id, updateData, { new: true });
      
      if (oldOffer) {
        if (status && status !== oldOffer.status) {
          if (status === 'accepted' || status === 'rejected') {
            await new Notification({
              userId: updatedOffer.buyerId,
              title: `Offer ${status.toUpperCase()}`,
              message: `The farmer has ${status} your offer of ₹${updatedOffer.offerPrice} for ${oldOffer.listingId.cropType}.`
            }).save();
          } else if (status === 'paid') {
            await new Notification({
              userId: oldOffer.listingId.farmerId,
              title: 'Payment Received!',
              message: `The buyer has successfully paid ₹${updatedOffer.offerPrice} for ${oldOffer.listingId.cropType}.`
            }).save();
          }
        }
        
        if (offerPrice && offerPrice !== oldOffer.offerPrice) {
          await new Notification({
            userId: oldOffer.listingId.farmerId,
            title: 'Offer Price Updated',
            message: `The buyer updated their offer to ₹${offerPrice} for your ${oldOffer.listingId.cropType}.`
          }).save();
        }
      }

      res.json({ data: updatedOffer });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // --- NOTIFICATIONS API ---
  const Notification = require('./models/Notification');
  app.get('/api/notifications', async (req, res) => {
    try {
      const { userId } = req.query;
      if (mongoose.connection.readyState !== 1) return res.json({ data: [] });
      const notifs = await Notification.find({ userId }).sort({ createdAt: -1 }).limit(20);
      res.json({ data: notifs });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch('/api/notifications/:id/read', async (req, res) => {
    try {
      if (mongoose.connection.readyState !== 1) return res.json({ message: 'mock' });
      await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/messages/:offerId', async (req, res) => {
    try {
      if (mongoose.connection.readyState !== 1) {
        return res.json({ data: [] });
      }
      const Message = require('./models/Message');
      const messages = await Message.find({ offerId: req.params.offerId }).sort({ createdAt: 1 });
      res.json({ data: messages });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
      const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      return res.status(status).json({ error: error.message });
    }
    if (error.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Request body is too large' });
    }
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Invalid JSON body' });
    }
    if (error.message === 'Only JPEG, PNG, and WebP images are allowed.') {
      return res.status(415).json({ error: error.message });
    }
    console.error('Unhandled request error:', error);
    res.status(500).json({ error: 'Internal server error' });
  });

  // Start Server
function startServer() {
  connectDatabase();
  server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`MongoDB connection string should be provided in .env as MONGO_URI`);
  });
  return server;
}

if (require.main === module) startServer();

module.exports = { app, server, io, connectDatabase, startServer };

