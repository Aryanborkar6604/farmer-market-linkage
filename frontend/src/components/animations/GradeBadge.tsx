import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../ui/Button';

interface GradeBadgeProps {
  grade: 'A' | 'B' | 'C';
  className?: string;
}

export const GradeBadge: React.FC<GradeBadgeProps> = ({ grade, className }) => {
  const colors = {
    A: 'bg-primary text-white border-primary',
    B: 'bg-accent text-white border-accent',
    C: 'bg-orange-500 text-white border-orange-500',
  };

  return (
    <motion.div
      initial={{ scale: 2, opacity: 0, rotate: -15 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ 
        type: "spring", 
        stiffness: 300, 
        damping: 15,
        delay: 0.2
      }}
      className={cn(
        "inline-flex items-center justify-center w-16 h-16 rounded-full border-4 shadow-lg font-bold text-3xl",
        colors[grade],
        className
      )}
    >
      {grade}
    </motion.div>
  );
};

