'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useDraftStore } from '@/store/useDraftStore';
import { LoginModal } from '@/components/auth/LoginModal';
import { Shield, Zap, Target, Swords, Trophy, Activity } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';

export default function LandingPage() {
  const router = useRouter();
  const { setGuestMode } = useDraftStore();
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center">
        <Spinner size="lg" className="opacity-20" />
      </div>
    );
  }

  const handleGuestEntry = () => {
    setGuestMode(true);
    router.push('/draft');
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] text-foreground font-sans selection:bg-primary/30 selection:text-primary relative overflow-hidden flex flex-col items-center justify-center p-6">

      {/* Dynamic Cyberpunk Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-background to-background opacity-50" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8ff5ff05_1px,transparent_1px),linear-gradient(to_bottom,#8ff5ff05_1px,transparent_1px)] bg-[size:40px_40px]" />

        {/* Animated Scanning Line */}
        <motion.div
          animate={{ top: ['0%', '100%', '0%'] }}
          transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
          className="absolute left-0 w-full h-[1px] bg-primary/20 shadow-[0_0_15px_rgba(143,245,255,0.5)] z-10"
        />
      </div>

      <main className="relative z-10 max-w-5xl w-full flex flex-col items-center text-center space-y-12">

        {/* Decorative Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 backdrop-blur-md mb-4"
        >
          <span className="text-[10px] font-heading font-black tracking-[0.4em] uppercase text-primary">VERSION 2.4 // PROTOCOL_READY</span>
        </motion.div>

        {/* Hero Title */}
        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.23, 1, 0.32, 1] }}
          >
            <h1 className="text-6xl md:text-8xl font-black text-foreground italic tracking-tighter uppercase leading-[0.9]">
              MLBB: <span className="text-primary glow-text">HERO DRAFT</span> <br /> SIMULATOR
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="text-muted-foreground/60 text-lg md:text-xl font-heading font-bold tracking-widest uppercase max-w-2xl mx-auto"
          >
            Master the Meta. Outdraft your Opponents. <br />
            <span className="text-secondary/60">Advanced analytical simulation for pro tiers.</span>
          </motion.p>
        </div>

        {/* Interactive Icon Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="flex flex-wrap justify-center gap-12 md:gap-20 opacity-30 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-700"
        >
          <div className="flex flex-col items-center gap-2 group">
            <Shield className="w-8 h-8 text-primary group-hover:scale-110 transition-transform" />
            <span className="text-[9px] font-heading font-black tracking-widest uppercase">STRATEGY</span>
          </div>
          <div className="flex flex-col items-center gap-2 group">
            <Zap className="w-8 h-8 text-secondary group-hover:scale-110 transition-transform" />
            <span className="text-[9px] font-heading font-black tracking-widest uppercase">SYNERGY</span>
          </div>
          <div className="flex flex-col items-center gap-2 group">
            <Target className="w-8 h-8 text-tertiary group-hover:scale-110 transition-transform" />
            <span className="text-[9px] font-heading font-black tracking-widest uppercase">PRECISION</span>
          </div>
          <div className="flex flex-col items-center gap-2 group">
            <Activity className="w-8 h-8 text-primary group-hover:scale-110 transition-transform" />
            <span className="text-[9px] font-heading font-black tracking-widest uppercase">ANALYTICS</span>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1 }}
          className="flex flex-col items-center gap-6 w-full max-w-sm"
        >
          <Button
            onClick={() => setIsLoginOpen(true)}
            className="w-full h-16 bg-primary text-primary-foreground font-heading font-black tracking-[0.3em] uppercase transition-all duration-300 hover:scale-105 hover:glow-primary relative overflow-hidden group rounded-none"
          >
            <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            <span className="relative z-10">LOGIN TO SAVE</span>
          </Button>

          <Button
            onClick={handleGuestEntry}
            variant="outline"
            className="w-full h-16 border-primary/20 text-primary font-heading font-black tracking-[0.3em] uppercase transition-all duration-300 hover:bg-primary/10 hover:border-primary rounded-none"
          >
            QUICK DRAFT (GUEST)
          </Button>
        </motion.div>

        {/* Footer Credit */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
          transition={{ duration: 1, delay: 1.5 }}
          className="pt-20 flex flex-col items-center gap-4"
        >
          <div className="flex items-center gap-6">
            <div className="h-[1px] w-12 bg-primary/30" />
            <span className="text-[10px] font-heading font-bold tracking-[0.5em] uppercase">LINK_STABLE // 99.8%</span>
            <div className="h-[1px] w-12 bg-primary/30" />
          </div>
          <p className="text-[9px] font-heading font-bold uppercase tracking-widest text-muted-foreground">© 2026 AGRAVITY SYSTEMS // NEURAL DRAFT UNIT</p>
        </motion.div>

      </main>

      {/* Auth UI */}
      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />

      {/* Background Scanning Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-[100] opacity-[0.03] scanning-line-pattern"></div>
    </div>
  );
}
