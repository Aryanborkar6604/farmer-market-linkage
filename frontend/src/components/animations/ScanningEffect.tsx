import React from 'react';
import { motion } from 'framer-motion';

interface ScanningEffectProps {
  isScanning: boolean;
  children: React.ReactNode;
}

export const ScanningEffect: React.FC<ScanningEffectProps> = ({ isScanning, children }) => {
  return (
    <div className="relative overflow-hidden rounded-card inline-block w-full">
      {children}
      
      {isScanning && (
        <motion.div
          className="absolute inset-0 z-10 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Semi-transparent overlay */}
          <div className="absolute inset-0 bg-primary/10" />
          
          {/* Scanning line */}
          <motion.div
            className="w-full h-1 bg-accent shadow-[0_0_8px_2px_rgba(249,168,37,0.5)] absolute top-0"
            animate={{
              y: ["0%", "400%", "0%"]
            }}
            transition={{
              duration: 2,
              ease: "linear",
              repeat: Infinity
            }}
          />
        </motion.div>
      )}
    </div>
  );
};

