'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDraftStore } from '@/store/useDraftStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Spinner } from "@/components/ui/spinner";
import { supabase } from "@/utils/supabase/client";
import { toast } from "sonner";
import { User } from "@supabase/supabase-js";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const router = useRouter();
  const { setAuth, setGuestMode } = useDraftStore();
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isLogin) {
        // Sign In Logic
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        toast.success("ACCESS_GRANTED // Welcome back.");
        setAuth(data.user as User);
        setGuestMode(false);
        onClose();
        router.push('/draft');
      } else {
        // Sign Up Logic
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) throw error;

        if (data.user && !data.session) {
          toast.warning("SYSTEM_NOTICE: Neural link synchronization required. Please check your inbox to activate.", {
            duration: 6000,
          });
        } else {
          toast.success("ENROLLMENT_SUCCESSful // Welcome to the network.");
        }
        
        setIsLogin(true); // Switch to login after signup
      }
    } catch (error: any) {
      if (error.code === 'email_not_confirmed') {
        toast.error("PROTOCOL_ERROR: Neural link not active. Please check your inbox for synchronization.");
      } else {
        toast.error(`SYSTEM_ERROR: ${error.message || "Operation failed"}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px] bg-card border-primary/20 p-0 overflow-hidden rounded-none">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent animate-pulse" />

        <div className="p-8 space-y-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black text-primary italic tracking-tighter uppercase">
              {isLogin ? 'SYSTEM: ACCESS' : 'SYSTEM: ENROLL'}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground/60 font-heading text-[10px] tracking-widest uppercase">
              Enter your credentials to synchronize data.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-[10px] font-heading font-black tracking-widest uppercase text-primary/70">Email Address</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="PRO_DRAFTER@DOMAIN.COM"
                className="bg-background border-primary/10 rounded-none focus-visible:ring-primary focus-visible:ring-1 text-xs font-heading font-bold"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" throws-error="true" className="text-[10px] font-heading font-black tracking-widest uppercase text-primary/70">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-background border-primary/10 rounded-none focus-visible:ring-primary focus-visible:ring-1 text-xs font-heading font-bold"
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary text-primary-foreground font-heading font-black tracking-[0.3em] uppercase transition-all hover:glow-primary disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Spinner size="sm" className="text-secondary mr-2" data-icon="inline-start" />
                  {isLogin ? 'AUTHORIZING...' : 'INITIALIZING...'}
                </>
              ) : (
                isLogin ? 'AUTHORIZE' : 'INITIALIZE'
              )}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-primary/10" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground/40 font-heading text-[9px]">OR</span>
            </div>
          </div>

          <p className="text-center text-[10px] font-heading font-bold tracking-wider text-muted-foreground/60 uppercase">
            {isLogin ? "Neural link not established?" : "Already part of the network?"}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="ml-2 text-primary hover:underline underline-offset-4"
            >
              {isLogin ? 'ENROLL NOW' : 'ACCESS NOW'}
            </button>
          </p>
        </div>

        {/* Decorative elements */}
        <div className="absolute bottom-0 right-0 w-24 h-24 pointer-events-none opacity-5">
          <svg viewBox="0 0 100 100" fill="currentColor">
            <path d="M0 100 L100 100 L100 0 Z" />
          </svg>
        </div>
      </DialogContent>
    </Dialog>
  );
};
