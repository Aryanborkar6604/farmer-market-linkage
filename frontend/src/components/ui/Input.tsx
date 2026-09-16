import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from './Button';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, id, ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const inputId = id || label.replace(/\s+/g, '-').toLowerCase();

    return (
      <div className="relative w-full mb-4">
        <motion.label
          htmlFor={inputId}
          initial={false}
          animate={{
            y: isFocused || props.value || props.defaultValue ? -24 : 0,
            scale: isFocused || props.value || props.defaultValue ? 0.85 : 1,
            color: isFocused ? '#2E7D32' : '#64748B',
          }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="absolute left-3 top-3 origin-[0] pointer-events-none text-slate-500"
        >
          {label}
        </motion.label>
        
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'block w-full px-3 pb-2 pt-6 text-base text-slate-800 bg-transparent border-2 rounded-xl appearance-none focus:outline-none transition-colors duration-200',
            isFocused ? 'border-primary' : 'border-slate-300',
            className
          )}
          onFocus={(e) => {
            setIsFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            props.onBlur?.(e);
          }}
          {...props}
        />
      </div>
    );
  }
);

Input.displayName = 'Input';

