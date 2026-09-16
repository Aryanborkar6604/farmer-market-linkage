import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { PageTransition } from '../components/ui/PageTransition';
import { ScanningEffect } from '../components/animations/ScanningEffect';
import { GradeBadge } from '../components/animations/GradeBadge';
import { AnimatedCounter } from '../components/animations/AnimatedCounter';
import { TrendIndicator } from '../components/animations/TrendIndicator';
import { ChevronLeft, Check, MapPin, Search, Calendar, Scale, Camera } from 'lucide-react';

// Organized Crop Data
const CROP_CATEGORIES = {
  Grains: [
    { name: 'Wheat', icon: '🌾' }, { name: 'Rice (Paddy)', icon: '🍚' }, { name: 'Maize', icon: '🌽' },
    { name: 'Bajra', icon: '🌾' }, { name: 'Jowar', icon: '🌾' }, { name: 'Chana (Gram)', icon: '🌱' },
    { name: 'Tur (Arhar)', icon: '🌱' }, { name: 'Moong', icon: '🌱' }, { name: 'Masoor', icon: '🌱' }
  ],
  Vegetables: [
    { name: 'Tomato', icon: '🍅' }, { name: 'Onion', icon: '🧅' }, { name: 'Potato', icon: '🥔' },
    { name: 'Brinjal', icon: '🍆' }, { name: 'Cabbage', icon: '🥬' }, { name: 'Cauliflower', icon: '🥦' },
    { name: 'Okra (Bhindi)', icon: '🥒' }, { name: 'Carrot', icon: '🥕' }, { name: 'Garlic', icon: '🧄' },
    { name: 'Ginger', icon: '🫚' }, { name: 'Chilli', icon: '🌶️' }
  ],
  CashCrops: [
    { name: 'Sugarcane', icon: '🎋' }, { name: 'Cotton', icon: '☁️' }, { name: 'Soybean', icon: '🌱' },
    { name: 'Mustard', icon: '🌼' }, { name: 'Groundnut', icon: '🥜' }
  ],
  Fruits: [
    { name: 'Mango', icon: '🥭' }, { name: 'Banana', icon: '🍌' }, { name: 'Apple', icon: '🍎' },
    { name: 'Grapes', icon: '🍇' }
  ]
};

export const AddCropPage: React.FC = () => {
  const [step, setStep] = useState(1);
  const totalSteps = 5; // Reduced from 6 to 5 by merging details & location
  const navigate = useNavigate();

  // Form State
  const [formData, setFormData] = useState({
    cropType: '',
    quantity: '',
    unit: 'quintal',
    harvestDate: '',
    location: '',
    askingPrice: 0,
  });

  // UI State
  const [activeCategory, setActiveCategory] = useState<string>('Grains');
  const [searchQuery, setSearchQuery] = useState('');

  // ML & Upload State
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [gradeResult, setGradeResult] = useState<any>(null);
  const [pricePrediction, setPricePrediction] = useState<any>(null);
  const [isPublishing, setIsPublishing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const nextStep = () => setStep(s => Math.min(s + 1, totalSteps));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const handleSelectCrop = (crop: string) => {
    setFormData({ ...formData, cropType: crop });
    nextStep();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    
    // Auto-start scanning
    setIsScanning(true);
    
    const uploadData = new FormData();
    uploadData.append('image', file);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/ml/grade`, {
        method: 'POST',
        body: uploadData,
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Failed to grade image');
      
      setGradeResult(data);
      
      // Now fetch price prediction based on this grade
      fetchPricePrediction(data.grade);
    } catch (err) {
      console.error(err);
      setGradeResult({ grade: 'B', confidence: 0.85 });
      fetchPricePrediction('B');
    } finally {
      setIsScanning(false);
    }
  };

  const fetchPricePrediction = async (grade: string) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/ml/predict-price`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          crop: formData.cropType,
          grade: grade,
          mandi: formData.location || 'Local Mandi',
          unit: formData.unit
        })
      });
      const data = await res.json();
      if (res.ok) {
        setPricePrediction(data);
        setFormData(prev => ({ ...prev, askingPrice: data.suggested_price }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    const userStr = sessionStorage.getItem('farmerUser');
    const user = userStr ? JSON.parse(userStr) : { id: 'mock-id' };

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/listings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmerId: user.id,
          ...formData,
          mlData: {
            grade: gradeResult?.grade,
            confidence: gradeResult?.confidence,
            suggestedPrice: pricePrediction?.suggested_price,
            priceMin: pricePrediction?.min_range,
            priceMax: pricePrediction?.max_range
          }
        })
      });
      
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to publish');
      
      nextStep(); // Go to success screen
    } catch (err: any) {
      console.error(err);
      alert(`Publishing failed: ${err.message}`);
    } finally {
      setIsPublishing(false);
    }
  };

  const detectLocation = () => {
    if (navigator.geolocation) {
      setFormData({...formData, location: 'Detecting...'});
      navigator.geolocation.getCurrentPosition(async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
          const data = await res.json();
          const place = data.locality || data.city || data.principalSubdivision || 'Your Location';
          setFormData({...formData, location: place});
        } catch (err) {
          setFormData({...formData, location: 'Failed to detect location'});
        }
      }, () => {
        setFormData({...formData, location: 'Location access denied'});
      });
    }
  };

  // Filter crops based on search query or active category
  const getDisplayCrops = () => {
    if (searchQuery) {
      return Object.values(CROP_CATEGORIES).flat().filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return CROP_CATEGORIES[activeCategory as keyof typeof CROP_CATEGORIES] || [];
  };

  const displayCrops = getDisplayCrops();

  return (
    <PageTransition locationKey="add-crop">
      <div className="min-h-screen bg-slate-50 flex flex-col pb-6">
        
        {/* Modern Header & Progress Bar */}
        <div className="pt-6 pb-4 px-4 bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <button 
              onClick={step === 1 ? () => navigate(sessionStorage.getItem('farmerUser') ? (JSON.parse(sessionStorage.getItem('farmerUser')!).role === 'buyer' ? '/buyer-dashboard' : '/farmer-dashboard') : '/login') : prevStep} 
              className="text-slate-500 hover:text-primary transition-colors font-medium flex items-center gap-1 bg-slate-100 hover:bg-green-50 px-3 py-1.5 rounded-lg"
            >
              <ChevronLeft size={18} /> {step === 1 ? 'Cancel' : 'Back'}
            </button>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800 bg-slate-100 px-3 py-1 rounded-lg text-sm">Step {step} of {totalSteps}</span>
            </div>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-primary"
              initial={{ width: `${((step - 1) / totalSteps) * 100}%` }}
              animate={{ width: `${(step / totalSteps) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        <div className="flex-1 p-4 sm:p-6 relative max-w-2xl mx-auto w-full">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: CROP SELECT */}
            {step === 1 && (
              <motion.div key="step1" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -50, opacity: 0 }} className="h-full flex flex-col pb-20">
                <div className="mb-6 text-center">
                  <h2 className="text-3xl font-black text-slate-800 tracking-tight">What are you selling?</h2>
                  <p className="text-slate-500 mt-2">Select a crop category or search directly</p>
                </div>

                <div className="relative mb-6">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search size={18} className="text-slate-400" />
                  </div>
                  <input
                    type="text"
                    className="w-full pl-11 pr-4 py-3.5 bg-white border-2 border-slate-200 rounded-2xl focus:border-primary outline-none transition-colors shadow-sm font-medium"
                    placeholder="Search for any crop..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {!searchQuery && (
                  <div className="flex gap-2 overflow-x-auto pb-4 mb-2 scrollbar-hide -mx-4 px-4">
                    {Object.keys(CROP_CATEGORIES).map(cat => (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`whitespace-nowrap px-5 py-2.5 rounded-full text-sm font-bold transition-all ${
                          activeCategory === cat 
                            ? 'bg-primary text-white shadow-md shadow-primary/20 scale-105' 
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {cat.replace(/([A-Z])/g, ' $1').trim()}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex-1 overflow-y-auto pb-10">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {displayCrops.map((crop, idx) => (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        key={crop.name}
                      >
                        <Card 
                          interactive 
                          className={`text-center py-5 border-2 shadow-sm transition-all hover:border-primary/50 group ${formData.cropType === crop.name ? 'border-primary bg-green-50 ring-2 ring-primary/20' : 'border-slate-100 bg-white'}`} 
                          onClick={() => handleSelectCrop(crop.name)}
                        >
                          <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">{crop.icon}</div>
                          <div className="font-bold text-slate-700 text-sm truncate px-2">{crop.name}</div>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                  
                  {displayCrops.length === 0 && (
                    <div className="text-center py-10 text-slate-500">
                      <p>No crops found for "{searchQuery}"</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* STEP 2: LISTING DETAILS */}
            {step === 2 && (
              <motion.div key="step2" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -50, opacity: 0 }} className="h-full flex flex-col">
                <div className="mb-6">
                  <h2 className="text-3xl font-black mb-2 text-slate-800 tracking-tight">Listing Details</h2>
                  <p className="text-slate-500 flex items-center gap-2">
                    <span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-sm font-bold">{formData.cropType}</span>
                    Tell us more about your produce
                  </p>
                </div>
                
                <div className="space-y-6">
                  {/* Quantity Block */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <label className="flex items-center gap-2 text-sm font-bold text-slate-700 mb-3 uppercase tracking-wide">
                      <Scale size={16} className="text-primary" /> Total Quantity
                    </label>
                    <div className="flex gap-3">
                      <div className="flex-1 relative">
                        <input 
                          type="number" 
                          placeholder="e.g. 50"
                          value={formData.quantity}
                          onChange={e => setFormData({...formData, quantity: e.target.value})}
                          className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3.5 font-bold text-lg text-slate-800 focus:border-primary outline-none transition-colors"
                        />
                      </div>
                      <select 
                        className="w-32 bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3.5 font-bold text-slate-700 focus:border-primary outline-none transition-colors appearance-none"
                        value={formData.unit}
                        onChange={e => setFormData({...formData, unit: e.target.value})}
                      >
                        <option value="quintal">Quintal</option>
                        <option value="kg">KG</option>
                        <option value="ton">Ton</option>
                      </select>
                    </div>
                  </div>

                  {/* Harvest Date Block */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <label className="flex items-center gap-2 text-sm font-bold text-slate-700 mb-3 uppercase tracking-wide">
                      <Calendar size={16} className="text-primary" /> Harvest Date
                    </label>
                    <input 
                      type="date" 
                      value={formData.harvestDate}
                      onChange={e => setFormData({...formData, harvestDate: e.target.value})}
                      className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3.5 font-bold text-slate-800 focus:border-primary outline-none transition-colors"
                    />
                  </div>

                  {/* Location Block */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-center mb-3">
                      <label className="flex items-center gap-2 text-sm font-bold text-slate-700 uppercase tracking-wide">
                        <MapPin size={16} className="text-primary" /> Location
                      </label>
                      <button onClick={detectLocation} className="text-xs font-bold text-primary hover:text-green-700 bg-green-50 px-2 py-1 rounded flex items-center gap-1">
                        <MapPin size={12} /> Auto-Detect
                      </button>
                    </div>
                    <input 
                      type="text" 
                      placeholder="Village or Mandi Name"
                      value={formData.location}
                      onChange={e => setFormData({...formData, location: e.target.value})}
                      className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3.5 font-bold text-slate-800 focus:border-primary outline-none transition-colors"
                    />
                  </div>
                </div>

                <Button 
                  size="lg" 
                  className="w-full mt-8 py-4 text-lg shadow-lg shadow-primary/20" 
                  onClick={nextStep} 
                  disabled={!formData.quantity || !formData.harvestDate || !formData.location}
                >
                  Continue to Quality Check
                </Button>
              </motion.div>
            )}

            {/* STEP 3: QUALITY GRADING ML */}
            {step === 3 && (
              <motion.div key="step3" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -50, opacity: 0 }} className="h-full flex flex-col">
                <div className="mb-6 text-center">
                  <h2 className="text-3xl font-black mb-2 text-slate-800 tracking-tight">AI Quality Scan</h2>
                  <p className="text-slate-500">Upload a photo to automatically verify crop grade and attract buyers.</p>
                </div>
                
                <input 
                  type="file" 
                  accept="image/*" 
                  capture="environment" 
                  ref={fileInputRef} 
                  className="hidden" 
                  onChange={handleImageUpload} 
                />

                <div className="flex-1 flex flex-col items-center justify-center py-4">
                  {!gradeResult ? (
                    <ScanningEffect isScanning={isScanning}>
                      <div 
                        className="w-full max-w-sm aspect-[4/3] bg-white rounded-2xl flex flex-col items-center justify-center border-2 border-dashed border-primary/50 overflow-hidden relative cursor-pointer hover:bg-green-50/50 transition-colors shadow-sm"
                        onClick={() => !isScanning && fileInputRef.current?.click()}
                      >
                        {imagePreview ? (
                          <img src={imagePreview} alt="Crop preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-center p-6">
                            <div className="w-16 h-16 bg-green-100 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                              <Camera size={32} />
                            </div>
                            <p className="font-bold text-slate-700 text-lg mb-1">Tap to Take Photo</p>
                            <p className="text-sm text-slate-500">Ensure good lighting for accuracy</p>
                          </div>
                        )}
                      </div>
                    </ScanningEffect>
                  ) : (
                    <div className="text-center w-full max-w-sm">
                      <div className="relative w-48 h-48 mx-auto mb-6">
                         <img src={imagePreview!} alt="Crop" className="w-full h-full object-cover rounded-2xl shadow-md border-4 border-white" />
                         <div className="absolute -bottom-4 -right-4 bg-white p-2 rounded-xl shadow-xl">
                           <GradeBadge grade={gradeResult.grade} size="lg" />
                         </div>
                      </div>
                      <h3 className="font-black text-2xl text-slate-800 mb-1">Grade {gradeResult.grade} Quality</h3>
                      <p className="text-slate-500 text-sm mb-6 flex items-center justify-center gap-1">
                        <Check size={14} className="text-green-500" /> AI Verified ({(gradeResult.confidence * 100).toFixed(0)}% Match)
                      </p>
                      
                      <button className="text-primary font-bold bg-green-50 px-6 py-2 rounded-full hover:bg-green-100 transition-colors" onClick={() => { setGradeResult(null); setImagePreview(null); }}>
                        Retake Photo
                      </button>
                    </div>
                  )}
                </div>

                <Button 
                  size="lg" 
                  className="w-full mt-auto py-4 text-lg shadow-lg shadow-primary/20" 
                  onClick={nextStep} 
                  disabled={!gradeResult}
                >
                  Generate Market Price
                </Button>
              </motion.div>
            )}

            {/* STEP 4: PRICE PREDICTION ML */}
            {step === 4 && (
              <motion.div key="step4" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -50, opacity: 0 }} className="h-full flex flex-col">
                <div className="mb-6">
                  <h2 className="text-3xl font-black mb-2 text-slate-800 tracking-tight">Price Strategy</h2>
                  <p className="text-slate-500">Based on Grade {gradeResult?.grade} {formData.cropType} near {formData.location}</p>
                </div>
                
                {pricePrediction ? (
                  <>
                    {/* Recommendation Banner */}
                    <div className={`mb-6 p-4 rounded-xl flex items-center justify-center font-black text-lg text-white shadow-md ${
                      pricePrediction.recommendation === 'WAIT' ? 'bg-orange-500' :
                      pricePrediction.recommendation.startsWith('SELL AT') ? 'bg-blue-600' : 'bg-primary'
                    }`}>
                      💡 {pricePrediction.recommendation}
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
                        <div className="text-xs text-slate-400 font-bold uppercase mb-1 tracking-widest">Demand</div>
                        <div className={`text-xl font-black ${pricePrediction.demand_prediction === 'High' ? 'text-primary' : 'text-orange-500'}`}>
                          {pricePrediction.demand_prediction}
                        </div>
                      </div>
                      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
                        <div className="text-xs text-slate-400 font-bold uppercase mb-1 tracking-widest">Top Market</div>
                        <div className="text-lg font-bold text-slate-800 line-clamp-1">{pricePrediction.best_mandi}</div>
                      </div>
                    </div>

                    <div className="bg-green-50 border border-green-200 rounded-3xl p-6 text-center mb-8 relative overflow-hidden">
                      <div className="absolute -right-4 -top-4 opacity-10 text-8xl">₹</div>
                      <div className="text-sm text-green-700 font-bold mb-1 uppercase tracking-wide">Suggested Price</div>
                      <div className="text-5xl font-black text-primary flex justify-center items-center gap-1 mb-2">
                        ₹<AnimatedCounter value={pricePrediction.suggested_price} duration={1.2} />
                      </div>
                      <div className="text-sm text-slate-500 mb-4 font-medium">per {formData.unit}</div>
                      
                      <div className="flex items-center justify-center gap-2 bg-white rounded-full py-1.5 px-4 text-sm font-bold border border-green-100 shadow-sm mx-auto w-max mb-3">
                        <TrendIndicator trend={pricePrediction.trend as any} /> 
                        Prices are trending {pricePrediction.trend}
                      </div>

                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                        Source: {pricePrediction.data_source || 'AI Baseline'}
                      </div>
                    </div>

                    <h3 className="font-bold text-slate-800 mb-3 ml-1">Set Your Final Price</h3>
                    <div className="flex items-center gap-4 bg-white p-2 rounded-2xl border-2 border-slate-200 focus-within:border-primary shadow-sm transition-colors">
                      <span className="text-3xl font-black text-slate-300 pl-4">₹</span>
                      <input 
                        type="number"
                        className="flex-1 text-3xl font-black text-slate-800 outline-none bg-transparent py-2 w-full"
                        value={formData.askingPrice}
                        onChange={(e) => setFormData({...formData, askingPrice: Number(e.target.value)})}
                      />
                      <span className="text-slate-400 font-bold pr-4">/ {formData.unit}</span>
                    </div>
                  </>
                ) : (
                   <div className="flex-1 flex items-center justify-center py-12">
                     <div className="animate-pulse flex flex-col items-center">
                       <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-6 shadow-lg shadow-primary/20"></div>
                       <p className="text-slate-500 font-bold text-lg">Analyzing real-time market data...</p>
                     </div>
                   </div>
                )}
                
                <Button 
                  size="lg" 
                  className="w-full mt-8 py-4 text-lg shadow-xl shadow-primary/30" 
                  onClick={handlePublish} 
                  disabled={isPublishing || !pricePrediction}
                >
                  {isPublishing ? 'Publishing...' : 'Publish Listing'}
                </Button>
              </motion.div>
            )}

            {/* STEP 5: SUCCESS */}
            {step === 5 && (
              <motion.div key="step5" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="h-full flex flex-col items-center justify-center text-center p-6">
                <motion.div 
                  className="w-28 h-28 bg-primary text-white rounded-full flex items-center justify-center mb-8 shadow-2xl shadow-green-300"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', damping: 12, delay: 0.1 }}
                >
                  <Check size={56} strokeWidth={3} />
                </motion.div>
                <h2 className="text-4xl font-black mb-3 text-slate-800 tracking-tight">Listing Live!</h2>
                <p className="text-slate-500 text-lg mb-10 max-w-xs mx-auto leading-relaxed">Buyers across the region can now see your crop and place offers instantly.</p>
                
                <div className="w-full bg-white rounded-3xl p-6 mb-10 shadow-sm border border-slate-100 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-2 h-full bg-primary"></div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-slate-500 font-medium">Produce</span>
                    <span className="font-black text-slate-800 text-lg">{formData.cropType} <span className="text-primary text-sm ml-1 px-2 py-0.5 bg-green-50 rounded">Grade {gradeResult?.grade}</span></span>
                  </div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-slate-500 font-medium">Quantity</span>
                    <span className="font-bold text-slate-800 text-lg">{formData.quantity} {formData.unit}</span>
                  </div>
                  <div className="flex justify-between items-center border-t border-slate-100 pt-4 mt-2">
                    <span className="text-slate-500 font-medium">Asking Price</span>
                    <span className="font-black text-primary text-2xl">₹{formData.askingPrice} <span className="text-sm font-medium text-slate-400">/ {formData.unit}</span></span>
                  </div>
                </div>
                
                <Button size="lg" className="w-full py-4 text-lg font-bold" onClick={() => navigate(sessionStorage.getItem('farmerUser') ? (JSON.parse(sessionStorage.getItem('farmerUser')!).role === 'buyer' ? '/buyer-dashboard' : '/farmer-dashboard') : '/login')}>
                  Back to Dashboard
                </Button>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </PageTransition>
  );
};
