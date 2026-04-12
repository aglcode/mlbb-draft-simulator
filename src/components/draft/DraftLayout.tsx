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
  BarChart3,
  UserCircle,
  Target,
  FileText as FileIcon
} from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { RoleIcon } from '@/components/ui/RoleIcon';
import { useRouter } from 'next/navigation';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { LogOut } from 'lucide-react';

interface DraftLayoutProps {
  children: React.ReactNode;
}

export const DraftLayout: React.FC<DraftLayoutProps> = ({ children }) => {
  const { activeRoleFilter, setRoleFilter, resetDraft, currentTurnIndex, currentPhase } = useDraftStore();
  const router = useRouter();
  const [showExitDialog, setShowExitDialog] = React.useState(false);

  const isDraftInProgress = currentTurnIndex > 0 && currentPhase !== 'FINISHED';

  const handleQuitRequest = () => {
    setShowExitDialog(true);
  };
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
        <div className="mb-4 flex flex-col items-center text-center px-1 shrink-0">
          <div className="w-10 h-10 border border-primary/30 flex items-center justify-center mb-2 rounded-sm bg-primary/5">
            <UserCircle className="w-6 h-6 text-primary" />
          </div>
          <span className="font-heading font-bold text-[8px] tracking-widest uppercase text-tertiary">STRATEGY</span>
          <span className="font-heading font-bold text-[7px] tracking-widest uppercase text-muted-foreground/60">12ms</span>
        </div>
        
        {/* Main Nav Area with fixed constraint for scrolling */}
        <div className="flex-1 w-full min-h-0 relative">
          <ScrollArea className="h-full w-full">
            <div className="flex flex-col gap-2 w-full px-2 pb-10">
              {[
                { label: 'All' },
                { label: 'Tank' },
                { label: 'Fighter' },
                { label: 'Assassin' },
                { label: 'Mage' },
                { label: 'Marksman' },
                { label: 'Support' }
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => setRoleFilter(item.label as any)}
                  className={cn(
                    "flex flex-col items-center py-3 group transition-all duration-300 w-full",
                    activeRoleFilter === item.label 
                      ? "bg-primary/10 text-primary border-r-4 border-primary"
                      : "text-muted-foreground/60 hover:bg-[#20262f] hover:text-primary"
                  )}
                >
                  <RoleIcon 
                    role={item.label as any} 
                    className={cn(
                      "w-7 h-7 mb-1 transition-all duration-300",
                      activeRoleFilter === item.label 
                        ? "opacity-100 brightness-110 drop-shadow-[0_0_8px_rgba(143,245,255,0.5)] scale-110" 
                        : "opacity-40 group-hover:opacity-100 group-hover:brightness-100 group-hover:scale-105"
                    )} 
                  />
                  <span className={cn(
                    "font-heading font-black text-[9px] tracking-widest uppercase transition-colors duration-300",
                    activeRoleFilter === item.label ? "text-primary" : "text-muted-foreground/60 group-hover:text-primary/80"
                  )}>
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>

        <div className="mt-4 flex flex-col gap-6 mb-6 items-center shrink-0">
          <FileIcon className="w-5 h-5 text-muted-foreground/40 cursor-pointer hover:text-primary transition-colors" />
          <BarChart3 className="w-5 h-5 text-muted-foreground/40 cursor-pointer hover:text-primary transition-colors" />
          
          <AlertDialog open={showExitDialog} onOpenChange={setShowExitDialog}>
            <button 
              onClick={handleQuitRequest}
              className="group relative"
            >
              <LogOut className="w-5 h-5 text-destructive/40 cursor-pointer hover:text-destructive transition-all duration-300 group-hover:scale-110" />
              <div className={cn(
                "absolute -top-1 -right-1 w-1.5 h-1.5 bg-destructive rounded-full transition-opacity animate-pulse",
                isDraftInProgress ? "opacity-100" : "opacity-0"
              )} />
            </button>
            <AlertDialogContent className="bg-card border-primary/20 backdrop-blur-xl">
              <AlertDialogHeader>
                <AlertDialogTitle className="font-heading font-black text-2xl italic tracking-tighter text-foreground">
                  {isDraftInProgress ? (
                    <>ABANDON_DRAFT // <span className="text-destructive uppercase">Warning</span></>
                  ) : (
                    <>EXIT_SESSION // <span className="text-primary uppercase">Confirm</span></>
                  )}
                </AlertDialogTitle>
                <AlertDialogDescription className="text-muted-foreground font-heading font-bold uppercase tracking-widest text-[10px]">
                  {isDraftInProgress 
                    ? "Progress in DRAFT_ROOM #145 will be permanently purged. All strategic allocations and synergy mappings will be lost. Are you sure you want to exit the protocol?"
                    : "Ready to return to mission control? No active draft data will be lost. Proceed to main menu?"}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="mt-6">
                <AlertDialogCancel className="bg-transparent border-primary/10 text-muted-foreground hover:bg-white/5 font-heading font-black tracking-widest uppercase">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction 
                  onClick={() => {
                    resetDraft();
                    router.push('/');
                  }}
                  className={cn(
                    "font-heading font-black tracking-widest uppercase transition-all duration-300",
                    isDraftInProgress 
                      ? "bg-destructive text-destructive-foreground hover:bg-destructive/90 glow-destructive" 
                      : "bg-primary text-primary-foreground hover:bg-primary/90 glow-primary"
                  )}
                >
                  {isDraftInProgress ? "Confirm Abandonment" : "Confirm Exit"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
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
