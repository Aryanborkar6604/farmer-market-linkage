import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, Smartphone, CreditCard, Landmark } from 'lucide-react';
import { Button } from '../ui/Button';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  offerAmount: number;
  onPaymentSuccess: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, offerAmount, onPaymentSuccess }) => {
  const [step, setStep] = useState<'method' | 'processing' | 'success'>('method');

  // Reset step when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep('method');
    }
  }, [isOpen]);

  const handlePay = () => {
    setStep('processing');
    
    // Simulate network/payment delay
    setTimeout(() => {
      setStep('success');
      
      // Auto close and trigger success after showing the success checkmark
      setTimeout(() => {
        onPaymentSuccess();
        onClose();
      }, 2000);
    }, 2500);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
        >
          {/* Header */}
          <div className="bg-slate-50 p-6 flex justify-between items-center border-b border-slate-100">
            <div>
              <h2 className="text-xl font-bold text-slate-800">Complete Payment</h2>
              <p className="text-sm text-slate-500 mt-1">Secure Checkout</p>
            </div>
            {step === 'method' && (
              <button onClick={onClose} className="p-2 bg-white rounded-full text-slate-400 hover:text-slate-600 shadow-sm border border-slate-100">
                <X size={20} />
              </button>
            )}
          </div>

          {/* Body */}
          <div className="p-6">
            {step === 'method' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="bg-primary/5 rounded-2xl p-5 mb-6 flex justify-between items-center border border-primary/10">
                  <span className="text-slate-600 font-medium">Total Amount Payable</span>
                  <span className="text-2xl font-black text-primary">₹{offerAmount.toLocaleString('en-IN')}</span>
                </div>

                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Select Payment Method</h3>
                
                <div className="space-y-3 mb-8">
                  <label className="flex items-center p-4 border-2 border-primary bg-primary/5 rounded-xl cursor-pointer">
                    <input type="radio" name="payment" defaultChecked className="w-4 h-4 text-primary" />
                    <div className="ml-3 flex items-center gap-3 w-full">
                      <div className="p-2 bg-white rounded-lg shadow-sm">
                        <Smartphone size={20} className="text-primary" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">UPI / QR Code</p>
                        <p className="text-xs text-slate-500">GPay, PhonePe, Paytm</p>
                      </div>
                    </div>
                  </label>

                  <label className="flex items-center p-4 border-2 border-slate-100 hover:border-slate-200 rounded-xl cursor-pointer transition-colors">
                    <input type="radio" name="payment" className="w-4 h-4 text-primary" />
                    <div className="ml-3 flex items-center gap-3 w-full">
                      <div className="p-2 bg-slate-50 rounded-lg">
                        <CreditCard size={20} className="text-slate-400" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-700">Credit / Debit Card</p>
                        <p className="text-xs text-slate-500">Visa, Mastercard, RuPay</p>
                      </div>
                    </div>
                  </label>

                  <label className="flex items-center p-4 border-2 border-slate-100 hover:border-slate-200 rounded-xl cursor-pointer transition-colors">
                    <input type="radio" name="payment" className="w-4 h-4 text-primary" />
                    <div className="ml-3 flex items-center gap-3 w-full">
                      <div className="p-2 bg-slate-50 rounded-lg">
                        <Landmark size={20} className="text-slate-400" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-700">Net Banking</p>
                        <p className="text-xs text-slate-500">All Indian Banks Supported</p>
                      </div>
                    </div>
                  </label>
                </div>

                <Button className="w-full py-4 text-lg" onClick={handlePay}>
                  Pay ₹{offerAmount.toLocaleString('en-IN')}
                </Button>
                
                <p className="text-center text-xs text-slate-400 mt-4 flex items-center justify-center gap-1">
                  🔒 100% Secure Transaction (Hackathon Demo)
                </p>
              </motion.div>
            )}

            {step === 'processing' && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} 
                className="py-12 flex flex-col items-center justify-center text-center"
              >
                <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-6"></div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Processing Payment...</h3>
                <p className="text-slate-500">Please do not close this window.</p>
              </motion.div>
            )}

            {step === 'success' && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} 
                className="py-12 flex flex-col items-center justify-center text-center"
              >
                <motion.div 
                  initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.5 }}
                >
                  <CheckCircle size={80} className="text-green-500 mb-6" />
                </motion.div>
                <h3 className="text-2xl font-black text-slate-800 mb-2">Payment Successful!</h3>
                <p className="text-slate-500">Your funds have been safely escrowed.</p>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

