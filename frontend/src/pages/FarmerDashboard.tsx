import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Search, Bell, ChevronDown, MessageCircle } from 'lucide-react';
import { PageTransition } from '../components/ui/PageTransition';
import { ChatModal } from '../components/chat/ChatModal';

export const FarmerDashboard: React.FC<{ user: any }> = ({ user }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [listings, setListings] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [chatOfferId, setChatOfferId] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.id) return;

    const fetchData = () => {
      // Fetch listings
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/listings/me?farmerId=${user.id}`, { cache: 'no-store' })
        .then(res => res.json())
        .then(data => {
          if (data && data.data) {
            setListings(data.data);
          }
        })
        .catch(console.error);

      // Fetch offers received
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/offers/farmer?farmerId=${user.id}`, { cache: 'no-store' })
        .then(res => res.json())
        .then(data => {
          if (data && data.data) {
            setOffers(data.data);
          }
        })
        .catch(console.error);
    };

    fetchData(); // Initial fetch
    const interval = setInterval(fetchData, 5000); // Poll every 5 seconds
    
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    if (user && user.role === 'buyer') {
      navigate('/buyer-dashboard', { replace: true });
    }
  }, [user, navigate]);

  if (!user) return null;

  // Calculate Real Stats from Listings
  const totalListingsValue = listings.reduce((sum, item) => sum + (Number(item.askingPrice) || 0), 0);
  const totalListingsCount = listings.length;
  const premiumCrops = listings.filter(l => l.mlData?.grade === 'A').length;

  const areaData = [
    { name: '01 May', value: 10 },
    { name: '08 May', value: 15 },
    { name: '15 May', value: 25 },
    { name: '22 May', value: 35 },
    { name: '31 May', value: totalListingsValue > 0 ? 45 : 0 }, // Just a slight visual connection
  ];

  const pieData1 = [
    { name: 'A Grade', value: premiumCrops > 0 ? Math.round((premiumCrops/totalListingsCount)*100) : 0, color: '#22c55e' },
    { name: 'B Grade', value: (totalListingsCount - premiumCrops) > 0 ? Math.round(((totalListingsCount - premiumCrops)/totalListingsCount)*100) : 0, color: '#eab308' },
  ];

  const handleOfferAction = async (offerId: string, status: 'accepted' | 'rejected') => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/offers/${offerId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setOffers(prev => prev.map(o => o._id === offerId ? { ...o, status } : o));
      }
    } catch (err) {
      console.error('Failed to update offer', err);
    }
  };

  return (
    <PageTransition locationKey="dashboard">
      <div className="min-h-screen bg-slate-100 flex p-2 md:p-4 gap-4 font-sans pb-24">
        
        <div className="flex-1 flex flex-col w-full max-w-7xl mx-auto">
          {/* Top Header */}
          <div className="flex justify-between items-center mb-6 px-2 pt-4">
            <div>
              <h1 className="text-2xl font-black text-slate-800">Dashboard</h1>
              <p className="text-sm font-medium text-slate-500">Ram Ram, {user.name || 'Kisan'} 🙏</p>
            </div>
            {/* The right side is intentionally left empty so the global sliding menu bar button from App.tsx fits perfectly in the top right corner without overlapping! */}
          </div>

          {/* Quick Actions */}
          <div className="flex gap-4 mb-6 px-2">
            <button 
              onClick={() => navigate('/add-crop')}
              className="flex-1 bg-primary text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-green-700 transition-colors shadow-sm"
            >
              🌾 List New Crop
            </button>
            <button 
              onClick={() => navigate('/marketplace')}
              className="flex-1 bg-white text-primary border-2 border-primary py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-green-50 transition-colors shadow-sm"
            >
              🛒 Browse Marketplace
            </button>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {[
              { title: t('Total Asking Value'), value: `₹${totalListingsValue.toLocaleString()}`, change: 'Current', color: 'text-green-500', icon: '💰' },
              { title: t('Active Listings'), value: totalListingsCount.toString(), change: 'Live', color: 'text-purple-500', icon: '🌾' },
              { title: t('Premium Crops (Grade A)'), value: premiumCrops.toString(), change: 'Verified', color: 'text-yellow-500', icon: '⭐' },
              { title: t('Sold Crops'), value: '0', change: 'This month', color: 'text-slate-500', icon: '🛒' },
            ].map((stat, i) => (
              <div key={i} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
                <div className="flex items-center gap-2 mb-2 text-slate-500 text-sm font-medium">
                  <span className="p-1.5 bg-slate-50 rounded-lg">{stat.icon}</span> {stat.title}
                </div>
                <div className="text-2xl font-black text-slate-800 mb-1">{stat.value}</div>
                <div className={`text-xs font-bold ${stat.color}`}>{stat.change}</div>
              </div>
            ))}
          </div>

          {/* Middle Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
            <div className="lg:col-span-2 bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="font-bold text-slate-800">Value Overview</h3>
                  <div className="flex items-end gap-2">
                    <span className="text-2xl font-black">₹{totalListingsValue.toLocaleString()}</span>
                  </div>
                </div>
                <select className="text-sm bg-slate-50 border-none rounded-lg px-2 py-1 outline-none font-medium">
                  <option>Monthly</option>
                </select>
              </div>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={areaData}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} width={30} tickFormatter={(v) => `₹${v}k`} />
                    <Area type="monotone" dataKey="value" stroke="#22c55e" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-800">Crop Distribution</h3>
                <button className="text-xs text-slate-500 font-medium">View report</button>
              </div>
              <div className="flex items-center justify-center h-40 relative mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData1} innerRadius={50} outerRadius={70} paddingAngle={2} dataKey="value">
                      {pieData1.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute flex flex-col items-center">
                  <span className="text-lg font-black">{totalListingsCount}</span>
                  <span className="text-xs text-slate-400">Total</span>
                </div>
              </div>
              <div className="space-y-2">
                {pieData1.map(item => (
                  <div key={item.name} className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></span>
                      <span className="text-slate-600 font-medium">{item.name}</span>
                    </div>
                    <span className="font-bold text-slate-700">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Row */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mb-4">
            <div className="p-5 flex justify-between items-center border-b border-slate-50">
              <h3 className="font-bold text-slate-800">{t('Your Recent Listings')}</h3>
              <button onClick={() => navigate('/active-listings')} className="text-xs text-primary font-bold">View all</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-xs text-slate-400 uppercase font-medium">
                  <tr>
                    <th className="px-5 py-3">{t('Crop')}</th>
                    <th className="px-5 py-3">{t('Quantity')}</th>
                    <th className="px-5 py-3">Location</th>
                    <th className="px-5 py-3">{t('Price')}</th>
                    <th className="px-5 py-3">{t('Grade')}</th>
                    <th className="px-5 py-3">{t('Status')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {listings.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                        No listings yet. Add a crop to see it here!
                      </td>
                    </tr>
                  ) : (
                    listings.slice(0, 5).map((listing, i) => (
                      <tr key={i} className="hover:bg-slate-50/50">
                        <td className="px-5 py-3 font-bold text-slate-800">{listing.cropType}</td>
                        <td className="px-5 py-3">{listing.quantity} {listing.unit}</td>
                        <td className="px-5 py-3">{listing.location}</td>
                        <td className="px-5 py-3 font-bold text-slate-800">₹{listing.askingPrice}</td>
                        <td className="px-5 py-3">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${listing.mlData?.grade === 'A' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                            {listing.mlData?.grade || 'N/A'}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-slate-400 cursor-pointer hover:text-primary">•••</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Offers Received */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mb-8">
            <div className="p-5 flex justify-between items-center border-b border-slate-50">
              <h3 className="font-bold text-slate-800">{t('Recent Offers Received')}</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-xs text-slate-400 uppercase font-medium">
                  <tr>
                    <th className="px-5 py-3">Buyer Name</th>
                    <th className="px-5 py-3">Delivery Location</th>
                    <th className="px-5 py-3">{t('Crop')}</th>
                    <th className="px-5 py-3">Offered Price</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {offers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                        No offers received yet.
                      </td>
                    </tr>
                  ) : (
                    offers.slice(0, 10).map((offer) => (
                      <tr key={offer._id} className="hover:bg-slate-50/50">
                        <td className="px-5 py-3 font-bold text-slate-800">{offer.buyerId?.name || 'Unknown Buyer'}</td>
                        <td className="px-5 py-3">{offer.deliveryLocation || offer.buyerId?.location?.village || 'Unknown Location'}</td>
                        <td className="px-5 py-3">{offer.listingId?.cropType} ({offer.listingId?.quantity} {offer.listingId?.unit})</td>
                        <td className="px-5 py-3 font-bold text-primary">₹{offer.offerPrice}</td>
                        <td className="px-5 py-3">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${
                            offer.status === 'accepted' ? 'bg-green-100 text-green-700' :
                            offer.status === 'paid' ? 'bg-blue-100 text-blue-700' :
                            offer.status === 'rejected' ? 'bg-red-100 text-red-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            {offer.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="flex gap-2 justify-end items-center">
                            <button onClick={() => setChatOfferId(offer._id)} className="p-1.5 text-slate-400 hover:text-primary transition-colors bg-slate-50 hover:bg-slate-100 rounded" title="Chat with Buyer">
                              <MessageCircle size={16} />
                            </button>
                            {offer.status === 'pending' && (
                              <>
                                <button onClick={() => handleOfferAction(offer._id, 'accepted')} className="px-3 py-1 bg-green-500 hover:bg-green-600 text-white rounded text-xs font-bold transition-colors">Accept</button>
                                <button onClick={() => handleOfferAction(offer._id, 'rejected')} className="px-3 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-xs font-bold transition-colors">Reject</button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
        </div>

      </div>

      <ChatModal 
        isOpen={!!chatOfferId} 
        onClose={() => setChatOfferId(null)} 
        offerId={chatOfferId!} 
        user={user} 
      />
    </PageTransition>
  );
};
