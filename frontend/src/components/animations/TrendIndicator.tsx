import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { cn } from '../ui/Button';

interface TrendIndicatorProps {
  trend: 'up' | 'down';
  className?: string;
}

export const TrendIndicator: React.FC<TrendIndicatorProps> = ({ trend, className }) => {
  const isUp = trend === 'up';
  
  return (
    <motion.div
      initial={{ opacity: 0, y: isUp ? 5 : -5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "inline-flex items-center justify-center p-1 rounded-full",
        isUp ? "bg-green-100 text-primary" : "bg-red-100 text-red-600",
        className
      )}
    >
      <motion.div
        animate={{ y: isUp ? [0, -3, 0] : [0, 3, 0] }}
        transition={{ 
          duration: 1.5, 
          repeat: Infinity, 
          ease: "easeInOut",
          repeatDelay: 1
        }}
      >
        {isUp ? <ArrowUp size={16} strokeWidth={3} /> : <ArrowDown size={16} strokeWidth={3} />}
      </motion.div>
    </motion.div>
  );
};

