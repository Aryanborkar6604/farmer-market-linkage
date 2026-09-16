import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { PageTransition } from '../components/ui/PageTransition';
import { ArrowLeft } from 'lucide-react';

export const ActiveListingsPage: React.FC = () => {
  const [listings, setListings] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = sessionStorage.getItem('farmerUser');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      if (parsedUser.id) {
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/listings/me?farmerId=${parsedUser.id}`)
          .then(res => res.json())
          .then(data => {
            if (data && data.data) {
              setListings(data.data);
            }
          })
          .catch(console.error);
      }
    } else {
      navigate('/login');
    }
  }, [navigate]);

  return (
    <PageTransition locationKey="active-listings">
      <div className="min-h-screen bg-slate-50 flex flex-col pb-20">
        
        {/* Header */}
        <div className="bg-white p-4 pt-6 border-b border-slate-200 sticky top-0 z-10 shadow-sm flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 bg-slate-100 rounded-full">
            <ArrowLeft size={20} className="text-slate-600" />
          </button>
          <h1 className="text-xl font-bold text-slate-800">Your Active Listings</h1>
        </div>

        <div className="p-4 mt-2">
          {listings.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="flex flex-col items-center justify-center py-12 text-center bg-white rounded-xl border-2 border-dashed border-slate-300 mb-6"
            >
              <div className="text-5xl mb-4 opacity-50">🌾</div>
              <h3 className="font-bold text-lg text-slate-700 mb-2">No active listings</h3>
              <p className="text-slate-500 text-sm max-w-xs">List your harvest to find buyers and get the best price.</p>
            </motion.div>
          ) : (
            <div className="space-y-4 mb-6">
              {listings.map((listing: any, i: number) => (
                <motion.div
                  key={listing._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="p-4 flex justify-between items-center bg-white shadow-sm border border-slate-100">
                    <div>
                      <h3 className="font-bold text-slate-800 text-lg">{listing.cropType}</h3>
                      <p className="text-sm text-slate-500">{listing.quantity} {listing.unit}</p>
                      <span className={`inline-block mt-1 px-2 py-0.5 text-xs font-bold rounded ${
                        listing.mlData?.grade === 'A' ? 'bg-green-100 text-green-700' : 
                        listing.mlData?.grade === 'B' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                      }`}>
                        Quality: {listing.mlData?.grade || 'N/A'}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-primary">₹{listing.askingPrice}</div>
                      <div className="text-xs text-slate-400">Asking Price</div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
};

