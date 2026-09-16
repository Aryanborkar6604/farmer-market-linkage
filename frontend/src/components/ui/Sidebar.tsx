import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { User, X, Home, ShoppingBag, Leaf, Settings, LogOut, Menu, Globe } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  user: { name?: string, mobile?: string, role?: string } | null;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen, user }) => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const handleLogout = () => {
    sessionStorage.removeItem('farmerToken');
    sessionStorage.removeItem('farmerUser');
    window.dispatchEvent(new Event('farmerUserChanged'));
    setIsOpen(false);
    navigate('/login');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
            className="fixed inset-y-0 left-0 w-3/4 max-w-sm bg-white z-50 shadow-2xl flex flex-col rounded-r-3xl"
          >
            <div className="bg-primary p-6 pt-12 rounded-tr-3xl">
              <div className="flex justify-between items-start mb-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center border-2 border-white/50">
                  <User size={32} className="text-white" />
                </div>
                <button onClick={() => setIsOpen(false)} className="p-2 bg-white/10 rounded-full text-white">
                  <X size={20} />
                </button>
              </div>
              <h2 className="text-xl font-bold text-white">{user?.name || 'Kisan'}</h2>
              <p className="text-green-100 text-sm">{user?.mobile || ''}</p>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2 pt-6 pb-8 scrollbar-hide">
              <button onClick={() => { setIsOpen(false); navigate(user?.role === 'buyer' ? '/buyer-dashboard' : '/farmer-dashboard'); }} className="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors text-left text-slate-700 font-medium">
                <Home size={22} /> {t('Dashboard')}
              </button>
              <button onClick={() => { setIsOpen(false); navigate('/marketplace'); }} className="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors text-left text-slate-700 font-medium">
                <ShoppingBag size={22} /> {t('Marketplace')}
              </button>
              
              {user?.role === 'farmer' || !user?.role ? (
                <>
                  <button onClick={() => { setIsOpen(false); navigate('/add-crop'); }} className="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors text-left text-slate-700 font-medium">
                    <Leaf size={22} /> {t('Add Crop')}
                  </button>
                  <button onClick={() => { setIsOpen(false); navigate('/active-listings'); }} className="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors text-left text-slate-700 font-medium">
                    <Menu size={22} /> {t('Active Listings')}
                  </button>
                </>
              ) : (
                <button onClick={() => { setIsOpen(false); navigate('/buyer-dashboard'); }} className="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors text-left text-slate-700 font-medium">
                  <Menu size={22} /> {t('My Offers')}
                </button>
              )}

              <button onClick={() => { setIsOpen(false); navigate('/profile'); }} className="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors text-left text-slate-700 font-medium">
                <Settings size={22} /> {t('Profile Settings')}
              </button>
              
              <div className="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors text-left text-slate-700 font-medium w-full">
                <Globe size={22} className="shrink-0" />
                <select 
                  className="bg-transparent font-medium text-slate-700 w-full outline-none cursor-pointer" 
                  value={i18n.language} 
                  onChange={(e) => i18n.changeLanguage(e.target.value)}
                >
                  <option value="en">English</option>
                  <option value="hi">हिंदी (Hindi)</option>
                  <option value="mr">मराठी (Marathi)</option>
                  <option value="te">తెలుగు (Telugu)</option>
                  <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
                </select>
              </div>
            </div>
            
            <div className="p-4 border-t border-slate-100">
              <button onClick={handleLogout} className="flex items-center gap-4 p-4 rounded-xl hover:bg-red-50 text-red-600 transition-colors text-left w-full font-bold">
                <LogOut size={22} /> {t('Logout')}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

