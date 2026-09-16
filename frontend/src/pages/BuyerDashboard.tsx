import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, Bell, ChevronDown, CheckCircle, Clock, MessageCircle, Edit2, CreditCard } from 'lucide-react';
import { PageTransition } from '../components/ui/PageTransition';
import { ChatModal } from '../components/chat/ChatModal';
import { PaymentModal } from '../components/payment/PaymentModal';

export const BuyerDashboard: React.FC<{ user: any }> = ({ user }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [offers, setOffers] = useState<any[]>([]);
  const [chatOfferId, setChatOfferId] = useState<string | null>(null);
  const [editOfferId, setEditOfferId] = useState<string | null>(null);
  const [editOfferPrice, setEditOfferPrice] = useState<string>('');
  const [paymentOffer, setPaymentOffer] = useState<any | null>(null);

  useEffect(() => {
    if (!user?.id) return;

    const fetchOffers = () => {
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/offers/buyer?buyerId=${user.id}`, { cache: 'no-store' })
        .then(res => res.json())
        .then(data => setOffers(data.data || []))
        .catch(console.error);
    };

    // Fetch immediately
    fetchOffers();

    // Poll every 5 seconds to keep dashboard live
    const interval = setInterval(fetchOffers, 5000);
    return () => clearInterval(interval);
  }, [user]);

  const handleUpdateOfferPrice = async (offerId: string) => {
    if (!editOfferPrice) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/offers/${offerId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ offerPrice: Number(editOfferPrice) })
      });
      if (res.ok) {
        setOffers(offers.map(o => o._id === offerId ? { ...o, offerPrice: Number(editOfferPrice) } : o));
        setEditOfferId(null);
        setEditOfferPrice('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePaymentSuccess = async () => {
    if (!paymentOffer) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/offers/${paymentOffer._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'paid' })
      });
      if (res.ok) {
        setOffers(offers.map(o => o._id === paymentOffer._id ? { ...o, status: 'paid' } : o));
        setPaymentOffer(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user && user.role !== 'buyer') {
      navigate('/farmer-dashboard', { replace: true });
    }
  }, [user, navigate]);

  if (!user) return null;

  const totalBids = offers.length;
  const pendingBids = offers.filter(o => o.status === 'pending').length;
  const acceptedBids = offers.filter(o => o.status === 'accepted').length;

  return (
    <PageTransition locationKey="buyer-dash">
      <div className="flex-1 bg-slate-50 min-h-screen pb-20">
        <div className="absolute top-0 left-0 right-0 h-64 bg-primary/5 pointer-events-none"></div>

        <div className="flex justify-between items-center mb-8 pr-16 relative z-20">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">{t('Dashboard')}</h1>
            <p className="text-slate-500 mt-1">{t('Welcome')}, {user.name} 👋</p>
          </div>
          <div className="flex items-center gap-4">
            <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-slate-200 text-slate-600 hover:bg-slate-50">
              <Bell size={18} />
            </button>
            <div className="h-10 px-4 bg-white rounded-full border border-slate-200 flex items-center gap-2 cursor-pointer hover:bg-slate-50">
              <span className="text-sm font-medium text-slate-700">{user.name.split(' ')[0]}</span>
              <ChevronDown size={16} className="text-slate-400" />
            </div>
          </div>
        </div>

        {/* METRICS ROW */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 relative z-20">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
            <h3 className="text-slate-500 text-sm font-medium mb-4">Total Bids Placed</h3>
            <div className="text-3xl font-black text-slate-800">{totalBids}</div>
          </div>
          
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
            <h3 className="text-slate-500 text-sm font-medium mb-4">Pending Offers</h3>
            <div className="text-3xl font-black text-slate-800 flex items-center gap-2">
              <Clock size={28} className="text-yellow-500" /> {pendingBids}
            </div>
          </div>
          
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
            <h3 className="text-slate-500 text-sm font-medium mb-4">Accepted Deals</h3>
            <div className="text-3xl font-black text-slate-800 flex items-center gap-2">
              <CheckCircle size={28} className="text-green-500" /> {acceptedBids}
            </div>
          </div>
        </div>

        {/* RECENT BIDS */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mb-4 relative z-20">
            <div className="p-5 flex justify-between items-center border-b border-slate-50">
              <h3 className="font-bold text-slate-800">Your Recent Bids</h3>
              <button onClick={() => navigate('/marketplace')} className="text-xs text-primary font-bold">Browse Market</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-xs text-slate-400 uppercase font-medium">
                  <tr>
                    <th className="px-5 py-3">Crop</th>
                    <th className="px-5 py-3">Quantity</th>
                    <th className="px-5 py-3">Delivery To</th>
                    <th className="px-5 py-3">Your Offer</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {offers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                        You haven't placed any offers yet.
                      </td>
                    </tr>
                  ) : (
                    offers.slice(0, 10).map((offer) => (
                      <tr key={offer._id} className="hover:bg-slate-50/50">
                        <td className="px-5 py-3 font-bold text-slate-800">{offer.listingId?.cropType || 'Unknown Crop'}</td>
                        <td className="px-5 py-3">{offer.listingId?.quantity} {offer.listingId?.unit}</td>
                        <td className="px-5 py-3 text-sm text-slate-600">{offer.deliveryLocation || 'Not Provided'}</td>
                        <td className="px-5 py-3 font-bold text-slate-800">
                          {editOfferId === offer._id ? (
                            <div className="flex items-center gap-2">
                              <input 
                                type="number" 
                                className="w-24 border border-slate-300 rounded px-2 py-1 text-sm outline-none focus:border-primary"
                                value={editOfferPrice}
                                onChange={e => setEditOfferPrice(e.target.value)}
                                autoFocus
                              />
                              <button onClick={() => handleUpdateOfferPrice(offer._id)} className="text-green-600 hover:text-green-700">
                                <CheckCircle size={16} />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              ₹{offer.offerPrice}
                              {offer.status === 'pending' && (
                                <button onClick={() => { setEditOfferId(offer._id); setEditOfferPrice(offer.offerPrice.toString()); }} className="text-slate-400 hover:text-primary transition-colors" title="Update Price">
                                  <Edit2 size={14} />
                                </button>
                              )}
                            </div>
                          )}
                        </td>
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
                          <div className="flex items-center justify-end gap-2">
                            {offer.status === 'accepted' && (
                              <button onClick={() => setPaymentOffer(offer)} className="px-3 py-1.5 text-xs font-bold text-white bg-primary hover:bg-green-700 rounded transition-colors flex items-center gap-1">
                                <CreditCard size={14} /> Pay
                              </button>
                            )}
                            <button onClick={() => setChatOfferId(offer._id)} className="p-1.5 text-slate-400 hover:text-primary transition-colors bg-slate-50 hover:bg-slate-100 rounded inline-flex" title="Chat with Farmer">
                              <MessageCircle size={16} />
                            </button>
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

      <PaymentModal
        isOpen={!!paymentOffer}
        onClose={() => setPaymentOffer(null)}
        offerAmount={paymentOffer?.offerPrice || 0}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </PageTransition>
  );
};

