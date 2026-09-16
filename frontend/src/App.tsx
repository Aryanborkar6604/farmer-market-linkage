import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { AddCropPage } from './pages/AddCropPage';
import { DashboardPage } from './pages/DashboardPage';
import { FarmerDashboard } from './pages/FarmerDashboard';
import { BuyerDashboard } from './pages/BuyerDashboard';
import { MarketplacePage } from './pages/MarketplacePage';
import { ProfilePage } from './pages/ProfilePage';
import { ActiveListingsPage } from './pages/ActiveListingsPage';
import { Sidebar } from './components/ui/Sidebar';
import { NotificationDropdown } from './components/ui/NotificationDropdown';
import { Menu } from 'lucide-react';

const AppRoutes = ({ user, isMenuOpen, setIsMenuOpen }: any) => {
  const location = useLocation();
  const showMenu = user && !['/', '/login'].includes(location.pathname);

  return (
    <>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/farmer-dashboard" element={<FarmerDashboard user={user} />} />
          <Route path="/buyer-dashboard" element={<BuyerDashboard user={user} />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/add-crop" element={<AddCropPage />} />
          <Route path="/marketplace" element={<MarketplacePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/active-listings" element={<ActiveListingsPage />} />
        </Routes>
      </AnimatePresence>

      {/* Global Floating Menu Button (hidden on landing and login) */}
      {showMenu && (
        <div className="fixed top-4 right-4 z-30 flex items-center gap-3">
          <NotificationDropdown user={user} />
          <button 
            onClick={() => setIsMenuOpen(true)}
            className="p-3 bg-white text-primary border-2 border-primary rounded-full shadow-lg hover:bg-green-50 transition-colors"
          >
            <Menu size={24} />
          </button>
        </div>
      )}
      
      <Sidebar isOpen={isMenuOpen} setIsOpen={setIsMenuOpen} user={user} />
    </>
  );
};

function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

  // Sync user state on changes
  useEffect(() => {
    const checkUser = () => {
      const stored = sessionStorage.getItem('farmerUser');
      if (stored) {
        setUser(JSON.parse(stored));
      } else {
        setUser(null);
      }
    };
    checkUser();
    
    // Custom event for same-tab storage updates
    window.addEventListener('storage', checkUser);
    window.addEventListener('farmerUserChanged', checkUser);
    
    return () => {
      window.removeEventListener('storage', checkUser);
      window.removeEventListener('farmerUserChanged', checkUser);
    };
  }, []);

  return (
    <BrowserRouter>
      <main className="pb-16 relative">
        <AppRoutes user={user} isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
      </main>
    </BrowserRouter>
  );
}

export default App;
