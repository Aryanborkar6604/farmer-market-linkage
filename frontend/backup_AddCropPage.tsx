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

export const AddCropPage: React.FC = () => {
  const [step, setStep] = useState(1);
  const totalSteps = 6;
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
      alert('Grading failed. For demo, setting grade to B.');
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

  return (
    <PageTransition locationKey="add-crop">
      <div className="min-h-screen bg-background flex flex-col pb-6">
        
        {/* Header & Progress Bar */}
        <div className="pt-6 pb-4 px-4 bg-white border-b border-slate-200 sticky top-0 z-10">
          <div className="flex justify-between items-center mb-4">
            <button onClick={step === 1 ? () => navigate('/dashboard') : prevStep} className="text-slate-500 font-medium flex items-center gap-1">
              â† Back
            </button>
            <span className="font-bold text-slate-800">Step {step} of {totalSteps}</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-primary"
              initial={{ width: `${((step - 1) / totalSteps) * 100}%` }}
              animate={{ width: `${(step / totalSteps) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        <div className="flex-1 p-6 relative">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: CROP SELECT */}
            {step === 1 && (
              <motion.div key="step1" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -50, opacity: 0 }} className="h-full flex flex-col pb-20">
                <h2 className="text-2xl font-bold mb-4 text-slate-800">What are you selling?</h2>
                <div className="flex-1 overflow-y-auto pr-2 pb-10 custom-scrollbar">
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { name: 'Wheat', icon: 'ðŸŒ¾' }, { name: 'Rice (Paddy)', icon: 'ðŸš' }, { name: 'Maize', icon: 'ðŸŒ½' },
                      { name: 'Bajra', icon: 'ðŸŒ¾' }, { name: 'Jowar', icon: 'ðŸŒ¿' }, { name: 'Chana (Gram)', icon: 'ðŸŒ±' },
                      { name: 'Tur (Arhar)', icon: 'ðŸŒ±' }, { name: 'Moong', icon: 'ðŸŒ±' }, { name: 'Masoor', icon: 'ðŸŒ±' },
                      { name: 'Tomato', icon: 'ðŸ…' }, { name: 'Onion', icon: 'ðŸ§…' }, { name: 'Potato', icon: 'ðŸ¥”' },
                      { name: 'Brinjal', icon: 'ðŸ†' }, { name: 'Cabbage', icon: 'ðŸ¥¬' }, { name: 'Cauliflower', icon: 'ðŸ¥¦' },
                      { name: 'Okra (Bhindi)', icon: 'ðŸ¥’' }, { name: 'Carrot', icon: 'ðŸ¥•' }, { name: 'Mango', icon: 'ðŸ¥­' },
                      { name: 'Banana', icon: 'ðŸŒ' }, { name: 'Apple', icon: 'ðŸŽ' }, { name: 'Grapes', icon: 'ðŸ‡' },
                      { name: 'Sugarcane', icon: 'ðŸŽ‹' }, { name: 'Cotton', icon: 'â˜ï¸' }, { name: 'Soybean', icon: 'ðŸŒ¿' },
                      { name: 'Mustard', icon: 'ðŸŒ¼' }, { name: 'Groundnut', icon: 'ðŸ¥œ' }, { name: 'Garlic', icon: 'ðŸ§„' },
                      { name: 'Ginger', icon: 'ðŸ«š' }, { name: 'Chilli', icon: 'ðŸŒ¶ï¸' }
                    ].map(crop => (
                      <Card 
                        key={crop.name} 
                        interactive 
                        className={`text-center py-4 border-2 shadow-sm ${formData.cropType === crop.name ? 'border-primary bg-green-50' : 'border-transparent'}`} 
                        onClick={() => handleSelectCrop(crop.name)}
                      >
                        <div className="text-3xl mb-1">{crop.icon}</div>
                        <div className="font-semibold text-slate-700 text-xs truncate px-1">{crop.name}</div>
                      </Card>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 2: QUANTITY & DATE */}
            {step === 2 && (
              <motion.div key="step2" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -50, opacity: 0 }} className="h-full flex flex-col">
                <h2 className="text-2xl font-bold mb-6 text-slate-800">Details for {formData.cropType}</h2>
                
                <div className="flex gap-4 mb-4">
                  <div className="flex-1">
                    <Input 
                      label="Quantity" 
                      type="number" 
                      value={formData.quantity}
                      onChange={e => setFormData({...formData, quantity: e.target.value})}
                      className="bg-white"
                    />
                  </div>
                  <select 
                    className="h-[56px] px-4 mt-6 bg-white border-2 border-slate-300 rounded-xl font-medium focus:border-primary outline-none"
                    value={formData.unit}
                    onChange={e => setFormData({...formData, unit: e.target.value})}
                  >
                    <option value="quintal">Quintal</option>
                    <option value="kg">KG</option>
                    <option value="ton">Ton</option>
                  </select>
                </div>

                <Input 
                  label="Harvest Date (or expected)" 
                  type="date" 
                  value={formData.harvestDate}
                  onChange={e => setFormData({...formData, harvestDate: e.target.value})}
                  className="bg-white"
                />

                <Button size="lg" className="w-full mt-auto py-4" onClick={nextStep} disabled={!formData.quantity || !formData.harvestDate}>
                  Continue
                </Button>
              </motion.div>
            )}

            {/* STEP 3: LOCATION */}
            {step === 3 && (
              <motion.div key="step3" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -50, opacity: 0 }} className="h-full flex flex-col">
                <h2 className="text-2xl font-bold mb-2 text-slate-800">Where is the crop?</h2>
                <p className="text-slate-500 mb-8">This helps us predict local mandi prices.</p>
                
                <Input 
                  label="Village / Mandi Name" 
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  className="bg-white"
                />
                
                <Button variant="outline" className="py-4 bg-white" onClick={() => {
                  if (navigator.geolocation) {
                    setFormData({...formData, location: 'Detecting location...'});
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
                  } else {
                    alert('Geolocation is not supported by your browser');
                  }
                }}>
                  ðŸ“ Use Current Location
                </Button>

                <Button size="lg" className="w-full mt-auto py-4" onClick={nextStep} disabled={!formData.location || formData.location === 'Detecting location...'}>
                  Continue
                </Button>
              </motion.div>
            )}

            {/* STEP 4: QUALITY GRADING ML */}
            {step === 4 && (
              <motion.div key="step4" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -50, opacity: 0 }} className="h-full flex flex-col">
                <h2 className="text-2xl font-bold mb-2 text-slate-800">Quality Grading</h2>
                <p className="text-slate-500 mb-6">Upload a photo for AI quality verification. This builds trust with buyers.</p>
                
                <input 
                  type="file" 
                  accept="image/*" 
                  capture="environment" 
                  ref={fileInputRef} 
                  className="hidden" 
                  onChange={handleImageUpload} 
                />

                <div className="flex-1 flex flex-col items-center justify-center">
                  {!gradeResult ? (
                    <ScanningEffect isScanning={isScanning}>
                      <div 
                        className="w-full aspect-square bg-white rounded-xl flex flex-col items-center justify-center border-2 border-dashed border-slate-300 overflow-hidden relative cursor-pointer"
                        onClick={() => !isScanning && fileInputRef.current?.click()}
                      >
                        {imagePreview ? (
                          <img src={imagePreview} alt="Crop" className="absolute inset-0 w-full h-full object-cover" />
                        ) : (
                          <>
                            <div className="text-4xl mb-4">ðŸ“·</div>
                            <span className="text-slate-500 font-medium">Tap to take a photo</span>
                          </>
                        )}
                        {isScanning && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center z-20">
                            <span className="text-white font-bold bg-black/50 px-4 py-2 rounded-full">Analyzing Crop...</span>
                          </div>
                        )}
                      </div>
                    </ScanningEffect>
                  ) : (
                    <div className="text-center">
                      <div className="relative w-48 h-48 mx-auto mb-6 rounded-xl overflow-hidden shadow-md">
                         <img src={imagePreview!} alt="Crop" className="w-full h-full object-cover opacity-60" />
                         <div className="absolute inset-0 flex items-center justify-center">
                           <GradeBadge grade={gradeResult.grade as any} />
                         </div>
                      </div>
                      <p className="font-bold text-xl text-slate-800 mb-1">Grade {gradeResult.grade} Quality</p>
                      <p className="text-slate-500 text-sm">AI Confidence: {(gradeResult.confidence * 100).toFixed(0)}%</p>
                      
                      <button className="text-primary mt-4 font-medium" onClick={() => { setGradeResult(null); setImagePreview(null); }}>
                        Retake Photo
                      </button>
                    </div>
                  )}
                </div>

                <Button size="lg" className="w-full mt-6 py-4" onClick={nextStep} disabled={!gradeResult}>
                  Get Price Prediction
                </Button>
              </motion.div>
            )}

            {/* STEP 5: PRICE PREDICTION ML */}
            {step === 5 && (
              <motion.div key="step5" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -50, opacity: 0 }} className="h-full flex flex-col">
                <h2 className="text-2xl font-bold mb-2 text-slate-800">Market Insights</h2>
                <p className="text-slate-500 mb-6">Based on Grade {gradeResult?.grade} {formData.cropType} near {formData.location}</p>
                
                {pricePrediction ? (
                  <>
                    {/* Recommendation Banner */}
                    <div className={`mb-4 p-4 rounded-xl flex items-center justify-center font-black text-lg text-white shadow-md ${
                      pricePrediction.recommendation === 'WAIT' ? 'bg-orange-500' :
                      pricePrediction.recommendation.startsWith('SELL AT') ? 'bg-blue-600' : 'bg-primary'
                    }`}>
                      ðŸ’¡ {pricePrediction.recommendation}
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="bg-white p-3 rounded-xl border border-slate-200">
                        <div className="text-xs text-slate-500 font-bold uppercase mb-1">Demand</div>
                        <div className={`font-bold ${pricePrediction.demand_prediction === 'High' ? 'text-primary' : 'text-orange-500'}`}>
                          {pricePrediction.demand_prediction}
                        </div>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-slate-200">
                        <div className="text-xs text-slate-500 font-bold uppercase mb-1">Top Market</div>
                        <div className="font-bold text-slate-800 line-clamp-1">{pricePrediction.best_mandi}</div>
                      </div>
                    </div>

                    <Card className="p-6 text-center bg-green-50 border-green-200 mb-8 relative overflow-hidden">
                      <div className="absolute -right-4 -top-4 opacity-10 text-8xl">ðŸ¤–</div>
                      <div className="text-sm text-green-700 font-bold mb-2 uppercase tracking-wide">Suggested Price</div>
                      <div className="text-5xl font-black text-primary flex justify-center items-center gap-1 mb-2">
                        â‚¹<AnimatedCounter value={pricePrediction.suggested_price} duration={1.2} />
                      </div>
                      <div className="text-sm text-slate-500 mb-4">per {formData.unit}</div>
                      
                      <div className="flex items-center justify-center gap-2 bg-white rounded-full py-1 px-4 text-sm font-medium border border-green-100 shadow-sm mx-auto w-max mb-3">
                        <TrendIndicator trend={pricePrediction.trend as any} /> 
                        Prices are trending {pricePrediction.trend}
                      </div>

                      <div className="text-xs text-slate-400 font-medium bg-white/60 inline-block px-2 py-1 rounded">
                        Source: {pricePrediction.data_source || 'AI Baseline'}
                      </div>
                    </Card>

                    <h3 className="font-bold text-slate-800 mb-4">Set Your Final Price</h3>
                    <div className="flex items-center gap-4 bg-white p-2 rounded-xl border-2 border-slate-200 focus-within:border-primary">
                      <span className="text-2xl font-bold text-slate-400 pl-4">â‚¹</span>
                      <input 
                        type="number"
                        className="flex-1 text-3xl font-bold text-slate-800 outline-none bg-transparent py-2"
                        value={formData.askingPrice}
                        onChange={(e) => setFormData({...formData, askingPrice: Number(e.target.value)})}
                      />
                      <span className="text-slate-400 font-medium pr-4">/ {formData.unit}</span>
                    </div>
                  </>
                ) : (
                   <div className="flex-1 flex items-center justify-center">
                     <div className="animate-pulse flex flex-col items-center">
                       <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                       <p className="text-slate-500 font-medium">Analyzing market data & predicting demand...</p>
                     </div>
                   </div>
                )}
                
                <Button size="lg" className="w-full mt-8 py-4" onClick={handlePublish} disabled={isPublishing || !pricePrediction}>
                  {isPublishing ? 'Publishing...' : 'Publish Listing'}
                </Button>
              </motion.div>
            )}

            {/* STEP 6: SUCCESS */}
            {step === 6 && (
              <motion.div key="step6" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="h-full flex flex-col items-center justify-center text-center p-6">
                <motion.div 
                  className="w-24 h-24 bg-primary text-white rounded-full flex items-center justify-center mb-6 shadow-xl shadow-green-200"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', damping: 15 }}
                >
                  <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </motion.div>
                <h2 className="text-3xl font-bold mb-2 text-slate-800">Listing Live!</h2>
                <p className="text-slate-500 mb-8">Buyers across the region can now see your crop and place offers.</p>
                
                <Card className="w-full text-left p-4 mb-8 bg-slate-50">
                  <div className="flex justify-between mb-2">
                    <span className="text-slate-500">Crop</span>
                    <span className="font-bold text-slate-800">{formData.cropType} (Grade {gradeResult?.grade})</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-slate-500">Quantity</span>
                    <span className="font-bold text-slate-800">{formData.quantity} {formData.unit}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 mt-2">
                    <span className="text-slate-500">Asking Price</span>
                    <span className="font-bold text-primary text-lg">â‚¹{formData.askingPrice} / {formData.unit}</span>
                  </div>
                </Card>
                
                <Button size="lg" className="w-full py-4" onClick={() => navigate('/dashboard')}>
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
