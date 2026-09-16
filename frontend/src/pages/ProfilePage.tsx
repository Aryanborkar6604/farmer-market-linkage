import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { User, CheckCircle, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { PageTransition } from '../components/ui/PageTransition';

export const ProfilePage: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [formData, setFormData] = useState({ name: '', mobile: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = sessionStorage.getItem('farmerUser');
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      setUser(parsed);
      setFormData({ name: parsed.name || '', mobile: parsed.mobile || parsed.email || '' });
    } else {
      navigate('/login');
    }
  }, [navigate]);

  const handleSave = () => {
    setIsSaving(true);
    // In a real app, POST to /api/users/me
    setTimeout(() => {
      const updatedUser = { ...user, name: formData.name, mobile: formData.mobile };
      sessionStorage.setItem('farmerUser', JSON.stringify(updatedUser));
      
      // Dispatch storage event so App.tsx sidebar updates
      window.dispatchEvent(new Event('storage'));
      
      setIsSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }, 1000);
  };

  if (!user) return null;

  return (
    <PageTransition locationKey="profile">
      <div className="min-h-screen bg-slate-50 flex flex-col pb-20">
        
        {/* Header */}
        <div className="bg-white p-4 pt-6 border-b border-slate-200 sticky top-0 z-10 shadow-sm flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 bg-slate-100 rounded-full">
            <ArrowLeft size={20} className="text-slate-600" />
          </button>
          <h1 className="text-xl font-bold text-slate-800">Profile Settings</h1>
        </div>

        <div className="p-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col items-center mb-6"
          >
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-4 relative">
              <User size={48} className="text-primary" />
              <div className="absolute bottom-0 right-0 bg-white p-1 rounded-full border border-slate-200 shadow-sm text-xs cursor-pointer">
                ✏️
              </div>
            </div>
            <h2 className="text-lg font-bold text-slate-800">{formData.name}</h2>
            <p className="text-slate-500 text-sm">Farmer Account</p>
          </motion.div>

          <div className="space-y-4">
            <Input 
              label="Full Name" 
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              className="bg-white"
            />
            
            <Input 
              label="Email / Mobile" 
              value={formData.mobile}
              onChange={e => setFormData({...formData, mobile: e.target.value})}
              className="bg-white"
            />

            <Button size="lg" className="w-full mt-4" onClick={handleSave} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
            
            {saved && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center justify-center gap-2 text-green-600 mt-4 font-bold"
              >
                <CheckCircle size={18} /> Profile Updated Successfully
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

