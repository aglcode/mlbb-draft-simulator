'use client';

import React, { useEffect, useState } from 'react';
import { useDraftStore } from '@/store/useDraftStore';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export const TopGauges: React.FC = () => {
  const { timeLeft, tickTimer, currentPhase, currentTurnIndex, blueAnalysis, redAnalysis } = useDraftStore();
  const [isUrgent, setIsUrgent] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      tickTimer();
    }, 1000);
    return () => clearInterval(timer);
  }, [tickTimer]);

  useEffect(() => {
    setIsUrgent(timeLeft < 10);
  }, [timeLeft]);

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-12 z-20">
      <div className="flex flex-col items-center">
        <div className="relative w-24 h-12 flex items-center justify-center border-b-2 border-primary glow-primary glass-panel overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.span 
              key={blueAnalysis.rankTier}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="text-3xl font-heading font-black text-primary italic z-10"
            >
              {blueAnalysis.rankTier}
            </motion.span>
          </AnimatePresence>
          <div className="absolute -top-1 -right-1 w-2 h-2 bg-primary"></div>
          {/* Progress fill */}
          <div 
            className="absolute bottom-0 left-0 h-1 bg-primary/20 transition-all duration-1000" 
            style={{ width: `${blueAnalysis.synergyScore}%` }} 
          />
        </div>
        <span className="text-[10px] font-heading text-primary/80 tracking-[0.2em] mt-2 font-bold">BLUE RANK</span>
      </div>

      {/* Timer / Phase Indicator */}
      <div className="flex flex-col items-center justify-center px-4">
        <motion.div 
          animate={isUrgent ? { scale: [1, 1.1, 1], color: ['#fff', '#ff716c', '#fff'] } : {}}
          transition={{ duration: 0.5, repeat: isUrgent ? Infinity : 0 }}
          className={cn(
            "text-4xl font-heading font-black transition-colors duration-300",
            isUrgent ? "text-destructive" : "text-foreground"
          )}
        >
          {timeLeft}<span className="text-lg text-primary/60 ml-0.5">s</span>
        </motion.div>
        <div className="text-[10px] font-heading flex flex-col items-center gap-0.5 font-bold uppercase tracking-[0.2em]">
          <span className={cn(
            "px-2 py-0.5 rounded-sm",
            currentPhase === 'BANNING' ? "bg-destructive/20 text-destructive" : "bg-primary/20 text-primary"
          )}>
            {currentPhase}
          </span>
        </div>
      </div>

      <div className="flex flex-col items-center">
        <div className="relative w-24 h-12 flex items-center justify-center border-b-2 border-tertiary glow-tertiary glass-panel overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.span 
              key={redAnalysis.rankTier}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="text-3xl font-heading font-black text-tertiary italic z-10"
            >
              {redAnalysis.rankTier}
            </motion.span>
          </AnimatePresence>
          <div className="absolute -top-1 -left-1 w-2 h-2 bg-tertiary"></div>
          {/* Progress fill */}
          <div 
            className="absolute bottom-0 left-0 h-1 bg-tertiary/20 transition-all duration-1000" 
            style={{ width: `${redAnalysis.synergyScore}%` }} 
          />
        </div>
        <span className="text-[10px] font-heading text-tertiary tracking-[0.2em] mt-2 font-bold uppercase">Red Rank</span>
      </div>
    </div>
  );
};
