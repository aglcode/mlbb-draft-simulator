'use client';

import React from 'react';
import { useDraftStore } from '@/store/useDraftStore';
import { 
  Settings, 
  Maximize2, 
  Wifi, 
  LayoutGrid, 
  Shield, 
  Swords, 
  Zap, 
  FlaskConical, 
  HeartPulse,
  FileText,
  BarChart3,
  UserCircle,
  Target
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DraftLayoutProps {
  children: React.ReactNode;
}

export const DraftLayout: React.FC<DraftLayoutProps> = ({ children }) => {
  const { activeRoleFilter, setRoleFilter } = useDraftStore();
  return (
    <div className="bg-background text-foreground font-sans overflow-hidden h-screen flex flex-col relative antialiased select-none">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 flex justify-between items-center px-6 h-16 bg-[#0a0e14]/80 backdrop-blur-xl border-b border-primary/10 shadow-[0_4px_20px_rgba(143,245,255,0.15)]">
        <div className="flex items-center gap-4">
          <span className="text-2xl font-black text-primary italic tracking-tighter">
            MLBB: HERO DRAFT SIMULATOR
          </span>
          <div className="h-4 w-[1px] bg-border/20"></div>
          <span className="font-heading uppercase tracking-wider text-sm text-primary/80">
            DRAFT ROOM #145 - BO5 SERIES
          </span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex gap-4">
            <Settings className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors cursor-pointer" />
            <Maximize2 className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors cursor-pointer" />
            <Wifi className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors cursor-pointer" />
          </div>
        </div>
      </header>

      {/* Side Navigation */}
      <nav className="fixed left-0 top-16 h-[calc(100vh-64px)] flex flex-col items-center py-4 z-40 bg-card w-20 border-r border-primary/10">
        <div className="mb-8 flex flex-col items-center text-center px-1">
          <div className="w-10 h-10 border border-primary/30 flex items-center justify-center mb-2 rounded-sm bg-primary/5">
            <UserCircle className="w-6 h-6 text-primary" />
          </div>
          <span className="font-heading font-bold text-[8px] tracking-widest uppercase text-tertiary">STRATEGY</span>
          <span className="font-heading font-bold text-[7px] tracking-widest uppercase text-muted-foreground/60">12ms</span>
        </div>

        <div className="flex flex-col gap-2 w-full px-2">
          {[
            { icon: LayoutGrid, label: 'All' },
            { icon: Shield, label: 'Tank' },
            { icon: Swords, label: 'Fighter' },
            { icon: Zap, label: 'Assassin' },
            { icon: FlaskConical, label: 'Mage' },
            { icon: Target, label: 'Marksman' },
            { icon: HeartPulse, label: 'Support' }
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => setRoleFilter(item.label as any)}
              className={cn(
                "flex flex-col items-center py-3 group transition-all duration-300",
                activeRoleFilter === item.label 
                  ? "bg-primary/10 text-primary border-r-4 border-primary"
                  : "text-muted-foreground/60 hover:bg-[#20262f] hover:text-primary"
              )}
            >
              <item.icon className="w-5 h-5 mb-1" />
              <span className="font-heading font-bold text-[9px] tracking-widest uppercase">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="mt-auto flex flex-col gap-6 mb-6">
          <FileText className="w-5 h-5 text-muted-foreground/40 cursor-pointer hover:text-primary transition-colors" />
          <BarChart3 className="w-5 h-5 text-muted-foreground/40 cursor-pointer hover:text-primary transition-colors" />
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="ml-20 pt-16 flex-1 flex flex-col relative overflow-hidden bg-background">
        {children}
        
        {/* Decorative System Status */}
        <div className="absolute bottom-4 left-4 flex items-center gap-4 z-0 opacity-20 pointer-events-none">
          <div className="text-[10px] font-heading font-bold text-primary tracking-[0.5em]">SYSTEM_STABLE: 99.8%</div>
          <div className="h-[1px] w-32 bg-primary"></div>
          <div className="text-[10px] font-heading font-bold text-primary tracking-[0.5em]">LATENCY_OPTIMIZED</div>
        </div>
      </main>

      {/* Scanning Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-[100] opacity-[0.03] scanning-line-pattern"></div>
      <div className="scanning-line z-[101] pointer-events-none opacity-20"></div>
    </div>
  );
};
