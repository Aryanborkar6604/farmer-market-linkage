import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = sessionStorage.getItem('farmerUser');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      navigate(parsedUser.role === 'buyer' ? '/buyer-dashboard' : '/farmer-dashboard', { replace: true });
    } else {
      navigate('/login');
    }
  }, [navigate]);

  return null;
};
