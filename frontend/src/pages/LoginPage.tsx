import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, ArrowRight, Smartphone } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { OTPInput } from '../components/ui/OTPInput';
import { PageTransition } from '../components/ui/PageTransition';

export const LoginPage: React.FC = () => {
  const [step, setStep] = useState<'welcome' | 'register'>('welcome');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();



  const [name, setName] = useState('');
  const [village, setVillage] = useState('');
  const [role, setRole] = useState<'farmer' | 'buyer'>('farmer');

  const handleEmailLogin = async () => {
    setError('');
    if (!email.includes('@') || !password) {
      return setError('Please enter a valid email and password');
    }
    
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      
      sessionStorage.setItem('farmerToken', data.token);
      sessionStorage.setItem('farmerUser', JSON.stringify(data.user));
      window.dispatchEvent(new Event('farmerUserChanged'));
      navigate(data.user.role === 'buyer' ? '/buyer-dashboard' : '/farmer-dashboard');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleRegister = async () => {
    setError('');
    if (!name) {
      return setError('Full Name is required');
    }
    if (!email || !email.includes('@')) {
      return setError('Please enter a valid email address containing an @');
    }
    if (!password) {
      return setError('Password is required');
    }
    if (password.length < 12) {
      return setError('Use a password with at least 12 characters');
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, village, role })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      
      sessionStorage.setItem('farmerToken', data.token);
      sessionStorage.setItem('farmerUser', JSON.stringify(data.user));
      window.dispatchEvent(new Event('farmerUserChanged'));
      navigate(data.user.role === 'buyer' ? '/buyer-dashboard' : '/farmer-dashboard');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <PageTransition locationKey="login">
      <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
        
        {/* Decorative background circle */}
        <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>

        <AnimatePresence mode="wait">
          
          {/* STEP 2: WELCOME (Email Login) */}
          {step === 'welcome' && (
            <motion.div 
              key="welcome"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col p-6 pt-8"
            >
              <div className="flex-1 flex flex-col max-w-sm mx-auto w-full">
                <button className="text-slate-400 mb-8 self-start flex items-center gap-1 hover:text-slate-600 transition-colors" onClick={() => navigate('/')}>
                  ← Back to Home
                </button>
                <div className="flex-1 flex flex-col justify-center w-full">
                  <h1 className="text-3xl font-bold mb-2 text-slate-800">Sign In</h1>
                <p className="text-slate-500 mb-8">Access your farmer dashboard</p>

                <div className="space-y-4 mb-8">
                  <Input 
                    label="Email Address" 
                    type="email" 
                    className="bg-white" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Input 
                    label="Password" 
                    type="password" 
                    className="bg-white" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  {error && <p className="text-red-500 text-sm">{error}</p>}
                </div>

                <Button size="lg" className="w-full mb-6 py-4 flex items-center justify-center gap-2" onClick={handleEmailLogin}>
                  <LogIn size={20} /> Login
                </Button>

                <div className="relative flex items-center justify-center my-6">
                  <div className="absolute border-b border-slate-300 w-full"></div>
                  <span className="bg-background px-4 text-sm text-slate-500 relative">New to the platform?</span>
                </div>

                <Button size="lg" variant="secondary" className="w-full py-4 flex items-center justify-center gap-2" onClick={() => setStep('register')}>
                  <UserPlus size={20} /> Create an Account
                </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 5: REGISTER */}
          {step === 'register' && (
            <motion.div 
              key="register"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col p-6 pt-12"
            >
              <div className="flex-1 flex flex-col max-w-sm mx-auto w-full">
                <button className="text-slate-400 mb-4 self-start flex items-center gap-1 hover:text-slate-600 transition-colors" onClick={() => setStep('welcome')}>
                  ← Back to Login
                </button>
                <h1 className="text-3xl font-bold mb-2 text-slate-800">Create Account</h1>
                <p className="text-slate-500 mb-6">Join the farmer network</p>
                
                <div className="space-y-4">
                  <div className="flex bg-slate-100 p-1 rounded-lg">
                    <button 
                      className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${role === 'farmer' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                      onClick={() => setRole('farmer')}
                    >
                      I am a Farmer
                    </button>
                    <button 
                      className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${role === 'buyer' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                      onClick={() => setRole('buyer')}
                    >
                      I am a Buyer
                    </button>
                  </div>
                  <Input label="Full Name" className="bg-white" value={name} onChange={e => setName(e.target.value)} />
                  <Input label="Email Address" type="email" className="bg-white" value={email} onChange={e => setEmail(e.target.value)} />
                  <Input label="Password" type="password" autoComplete="new-password" minLength={12} maxLength={72} className="bg-white" value={password} onChange={e => setPassword(e.target.value)} />
                  <p className="text-xs text-slate-500 -mt-2">Use a unique passphrase with at least 12 characters.</p>
                  
                  <div className="relative">
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Location</label>
                      <button 
                        type="button"
                        onClick={() => {
                          if (navigator.geolocation) {
                            setVillage('Detecting...');
                            navigator.geolocation.getCurrentPosition(async (position) => {
                              try {
                                const { latitude, longitude } = position.coords;
                                const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
                                const data = await res.json();
                                const place = data.locality || data.city || data.principalSubdivision || 'Your Location';
                                setVillage(place);
                              } catch (err) {
                                setVillage('Failed to detect');
                              }
                            }, () => {
                              setVillage('Access denied');
                            });
                          }
                        }}
                        className="text-xs font-bold text-primary hover:text-green-700 bg-green-50 px-2 py-1 rounded transition-colors"
                      >
                        Auto-Detect
                      </button>
                    </div>
                    <Input label="Village / District" className="bg-white" value={village} onChange={e => setVillage(e.target.value)} />
                  </div>
                </div>
                
                {error && <p className="text-red-500 text-sm mt-4 text-center bg-red-50 p-2 rounded">{error}</p>}

                <Button size="lg" className="mt-6 w-full py-4" onClick={handleRegister}>
                  Sign Up
                </Button>
                
                <p className="text-center text-slate-500 text-sm mt-6">
                  By signing up, you agree to our Terms and Privacy Policy.
                </p>
              </div>
            </motion.div>
          )}
          
        </AnimatePresence>
      </div>
    </PageTransition>
  );
};
