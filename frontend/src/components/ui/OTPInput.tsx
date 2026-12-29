import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { cn } from './Button';

interface OTPInputProps {
  length?: number;
  onComplete?: (otp: string) => void;
  className?: string;
}

export const OTPInput: React.FC<OTPInputProps> = ({ length = 4, onComplete, className }) => {
  const [otp, setOtp] = useState<string[]>(Array(length).fill(''));
  const [activeInput, setActiveInput] = useState<number>(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const value = e.target.value;
    if (isNaN(Number(value))) return;

    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1); // Only take the last digit
    setOtp(newOtp);

    // Focus next input
    if (value && index < length - 1) {
      setActiveInput(index + 1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      setActiveInput(index - 1);
    }
  };

  useEffect(() => {
    inputRefs.current[activeInput]?.focus();
  }, [activeInput]);

  useEffect(() => {
    if (otp.every((val) => val !== '')) {
      onComplete?.(otp.join(''));
    }
  }, [otp, onComplete]);

  return (
    <div className={cn("flex justify-center gap-3", className)}>
      {otp.map((digit, index) => (
        <motion.div
          key={index}
          animate={
            digit ? { scale: [1, 1.15, 1] } : { scale: 1 }
          }
          transition={{ duration: 0.2 }}
        >
          <input
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(e, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            onFocus={() => setActiveInput(index)}
            className={cn(
              "w-12 h-14 text-center text-xl font-bold rounded-xl border-2 transition-colors duration-200 focus:outline-none",
              activeInput === index ? "border-primary" : "border-slate-300",
              digit ? "bg-green-50/50" : "bg-transparent"
            )}
          />
        </motion.div>
      ))}
    </div>
  );
};

