import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Filter, Search, MapPin, CheckCircle, Navigation } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PageTransition } from '../components/ui/PageTransition';

export const MarketplacePage: React.FC = () => {
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [selectedListing, setSelectedListing] = useState<any>(null); // For modal
  const [offerPrice, setOfferPrice] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [offerSuccess, setOfferSuccess] = useState(false);
  const navigate = useNavigate();

  // Helper to get user
  const getUser = () => {
    const userStr = sessionStorage.getItem('farmerUser');
    return userStr ? JSON.parse(userStr) : null;
  };

  const handleOpenModal = (listing: any) => {
    setSelectedListing(listing);
    const user = getUser();
    if (user?.location?.village) {
      setDeliveryLocation(user.location.village);
    } else {
      setDeliveryLocation('');
    }
  };

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/listings`);
        const json = await res.json();
        setListings(json.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  const handlePlaceOffer = async () => {
    if (!offerPrice) return;
    
    // In a real app, buyerId would come from the logged in user's token
    const userStr = sessionStorage.getItem('farmerUser');
    const user = userStr ? JSON.parse(userStr) : null;
    
    try {
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/offers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listingId: selectedListing._id,
          buyerId: user?.id || null, // Might be null if guest, but schema allows it
          offerPrice: Number(offerPrice),
          deliveryLocation: deliveryLocation || 'Not Provided'
        })
      });
      
      setOfferSuccess(true);
      setTimeout(() => {
        setOfferSuccess(false);
        setSelectedListing(null);
        setOfferPrice('');
        setDeliveryLocation('');
      }, 2000);
    } catch (err) {
      console.error('Failed to place offer', err);
    }
  };

  const filteredListings = filter === 'All' ? listings : listings.filter(l => l.cropType === filter);

  return (
    <PageTransition locationKey="marketplace">
      <div className="min-h-screen bg-slate-50 pb-24 flex flex-col">
        
        {/* Header */}
        <div className="bg-white p-4 pt-6 border-b border-slate-200 sticky top-0 z-10 shadow-sm flex items-center gap-3">
          <button onClick={() => navigate('/dashboard')} className="p-2 bg-slate-100 rounded-full">
            <Navigation size={20} className="text-slate-600 -rotate-90" />
          </button>
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search crops..." 
              className="w-full pl-10 pr-4 py-2 bg-slate-100 rounded-full text-sm outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <button className="p-2 bg-slate-100 rounded-full">
            <Filter size={20} className="text-slate-600" />
          </button>
        </div>

        {/* Categories (Horizontal Scroll) */}
        <div className="flex gap-2 overflow-x-auto p-4 no-scrollbar">
          {['All', 'Wheat', 'Rice (Paddy)', 'Cotton', 'Tomato', 'Onion', 'Potato', 'Sugarcane', 'Soybean', 'Chilli'].map(cat => (
            <button 
              key={cat}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                filter === cat ? 'bg-primary text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200'
              }`}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Feed */}
        <div className="flex-1 p-4 flex flex-col gap-4">
          {loading ? (
            <div className="text-center text-slate-500 py-12 animate-pulse">Loading market data...</div>
          ) : filteredListings.length === 0 ? (
            <div className="text-center text-slate-500 py-12">No crops found matching your filters.</div>
          ) : (
            filteredListings.map((listing, i) => {
              const emojiMap: Record<string, string> = {
                'Wheat': '🌾', 'Rice (Paddy)': '🍚', 'Maize': '🌽', 'Bajra': '🌾', 'Jowar': '🌿',
                'Chana (Gram)': '🌱', 'Tur (Arhar)': '🌱', 'Moong': '🌱', 'Masoor': '🌱',
                'Tomato': '🍅', 'Onion': '🧅', 'Potato': '🥔', 'Brinjal': '🍆', 'Cabbage': '🥬',
                'Cauliflower': '🥦', 'Okra (Bhindi)': '🥒', 'Carrot': '🥕', 'Mango': '🥭',
                'Banana': '🍌', 'Apple': '🍎', 'Grapes': '🍇', 'Sugarcane': '🎋', 'Cotton': '☁️',
                'Soybean': '🌿', 'Mustard': '🌼', 'Groundnut': '🥜', 'Garlic': '🧄', 'Ginger': '🫚', 'Chilli': '🌶️'
              };
              
              return (
              <motion.div
                key={listing._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card interactive className="overflow-hidden p-0 flex flex-col" onClick={() => setSelectedListing(listing)}>
                  {/* Fake Image based on crop */}
                  <div className="h-32 bg-slate-200 relative flex items-center justify-center text-5xl">
                    {emojiMap[listing.cropType] || '📦'}
                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-xs font-bold shadow-sm flex items-center gap-1">
                      <span className={`w-2 h-2 rounded-full ${listing.mlData?.grade === 'A' ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
                      Grade {listing.mlData?.grade || 'N/A'}
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-bold text-lg text-slate-800">{listing.cropType}</h3>
                      <div className="text-lg font-black text-primary">₹{listing.askingPrice}<span className="text-xs font-normal text-slate-500">/{listing.unit}</span></div>
                    </div>
                    
                    <div className="flex items-center gap-1 text-slate-500 text-sm mb-3">
                      <MapPin size={14} /> {listing.location}
                    </div>
                    
                    <div className="flex items-center justify-between text-sm mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center text-xs">👤</div>
                        <span className="text-slate-600 font-medium">{listing.farmerId?.name || 'Farmer'}</span>
                      </div>
                      <span className="bg-slate-100 px-2 py-1 rounded text-slate-600 font-medium">{listing.quantity} {listing.unit} total</span>
                    </div>

                    {getUser()?.role === 'buyer' ? (
                      <Button 
                        className="w-full mt-auto py-3 bg-white hover:bg-slate-50 text-slate-800 border-2 border-slate-200"
                        onClick={() => handleOpenModal(listing)}
                      >
                        Make an Offer
                      </Button>
                    ) : (
                      <Button 
                        className="w-full mt-auto py-3 bg-slate-100 text-slate-400 border-2 border-transparent cursor-not-allowed"
                        onClick={() => {}}
                      >
                        {getUser()?.role === 'farmer' ? 'Farmers cannot buy' : 'Login as Buyer to offer'}
                      </Button>
                    )}
                  </div>
                </Card>
              </motion.div>
            );
          })
          )}
        </div>

        {/* Offer Modal */}
        <AnimatePresence>
          {selectedListing && (
            <motion.div 
              className="fixed inset-0 bg-black/50 z-50 flex flex-col justify-end"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedListing(null)}
            >
              <motion.div 
                className="bg-white rounded-t-3xl p-6 pb-12"
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                onClick={e => e.stopPropagation()}
              >
                {offerSuccess ? (
                  <div className="flex flex-col items-center py-8">
                    <CheckCircle size={64} className="text-green-500 mb-4" />
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Offer Sent!</h2>
                    <p className="text-slate-500 text-center">The farmer will be notified via SMS.<br/>You can track status in your dashboard.</p>
                  </div>
                ) : (
                  <>
                    <h2 className="text-2xl font-bold text-slate-800 mb-1">Make an Offer</h2>
                    <p className="text-slate-500 mb-6">For {selectedListing.quantity} {selectedListing.unit} of Grade {selectedListing.mlData?.grade} {selectedListing.cropType}</p>
                    
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6 flex justify-between items-center">
                      <span className="text-slate-600 font-medium">Asking Price</span>
                      <span className="font-bold text-lg">₹{selectedListing.askingPrice} / {selectedListing.unit}</span>
                    </div>

                    <div className="mb-4">
                      <label className="block text-sm font-bold text-slate-700 mb-2">Your Offer (₹ / {selectedListing.unit})</label>
                      <input 
                        type="number" 
                        className="w-full bg-white border-2 border-slate-300 rounded-xl px-4 py-3 text-lg font-bold focus:border-primary outline-none transition-colors"
                        placeholder={`e.g. ${selectedListing.askingPrice - 50}`}
                        value={offerPrice}
                        onChange={e => setOfferPrice(e.target.value)}
                        autoFocus
                      />
                    </div>
                    
                    <div className="mb-6">
                      <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-bold text-slate-700">Delivery Location</label>
                        <button 
                          type="button"
                          onClick={() => {
                            if (navigator.geolocation) {
                              setDeliveryLocation('Detecting...');
                              navigator.geolocation.getCurrentPosition(async (position) => {
                                try {
                                  const { latitude, longitude } = position.coords;
                                  const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
                                  const data = await res.json();
                                  const place = data.locality || data.city || data.principalSubdivision || 'Your Location';
                                  setDeliveryLocation(place);
                                } catch (err) {
                                  setDeliveryLocation('Failed to detect');
                                }
                              }, () => {
                                setDeliveryLocation('Access denied');
                              });
                            }
                          }}
                          className="text-xs font-bold text-primary hover:text-green-700 bg-green-50 px-2 py-1 rounded transition-colors"
                        >
                          Auto-Detect
                        </button>
                      </div>
                      <input 
                        type="text" 
                        className="w-full bg-white border-2 border-slate-300 rounded-xl px-4 py-3 font-medium focus:border-primary outline-none transition-colors"
                        placeholder="e.g. Pune Market, Maharashtra"
                        value={deliveryLocation}
                        onChange={e => setDeliveryLocation(e.target.value)}
                      />
                      <p className="text-xs text-slate-400 mt-1">Let the farmer know where you want the crop delivered.</p>
                    </div>
                    
                    <div className="flex gap-3">
                      <Button variant="outline" className="flex-1 py-4" onClick={() => setSelectedListing(null)}>Cancel</Button>
                      {JSON.parse(sessionStorage.getItem('farmerUser') || '{}')?.role === 'buyer' ? (
                        <Button className="flex-1 py-4" onClick={handlePlaceOffer} disabled={!offerPrice}>Send Offer</Button>
                      ) : (
                        <Button className="flex-1 py-4 bg-slate-300 hover:bg-slate-300 cursor-not-allowed" onClick={() => {}}>Buyers Only</Button>
                      )}
                    </div>
                  </>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </PageTransition>
  );
};

