'use client';

import React from 'react';
import { Player, Hero } from '@/types/draft';
import { useDraftStore } from '@/store/useDraftStore';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Ban, Plus } from 'lucide-react';

interface TeamPanelProps {
  side: 'blue' | 'red';
  players: Player[];
  bannedHeroes: string[];
}

export const TeamPanel: React.FC<TeamPanelProps> = ({ side, players, bannedHeroes }) => {
  const { heroes } = useDraftStore();
  const isBlue = side === 'blue';

  return (
    <div className={cn("w-72 flex flex-col gap-3", isBlue ? "mr-auto" : "ml-auto")}>
      <div className={cn(
        "text-xs font-heading font-black tracking-widest flex items-center gap-2 mb-2",
        isBlue ? "text-primary flex-row" : "text-secondary flex-row-reverse"
      )}>
        <div className={cn("w-2 h-2", isBlue ? "bg-primary" : "bg-secondary")}></div>
        {isBlue ? 'BLUE SQUAD' : 'RED SQUAD'}
      </div>

      {/* Bans */}
      <div className={cn("flex gap-2 mb-4", !isBlue && "justify-end")}>
        {Array.from({ length: 5 }).map((_, i) => {
          const bannedHeroId = bannedHeroes[i];
          const bannedHero = bannedHeroId ? heroes.find(h => h.id === bannedHeroId) : null;
          
          return (
            <div 
              key={i} 
              className={cn(
                "w-10 h-10 border flex items-center justify-center bg-surface-container-low transition-all duration-300 relative overflow-hidden",
                isBlue ? "border-primary/20" : "border-secondary/20",
                bannedHero ? "border-destructive/60 scale-105" : ""
              )}
            >
              {bannedHero ? (
                <>
                  <img src={bannedHero.imageUrl} className="w-full h-full object-cover grayscale opacity-50" alt={bannedHero.name} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Ban className="w-6 h-6 text-destructive/80 rotate-45" />
                  </div>
                </>
              ) : (
                <Ban className={cn("w-4 h-4", isBlue ? "text-primary/40" : "text-secondary/40")} />
              )}
            </div>
          );
        })}
      </div>

      {/* Players */}
      <div className="space-y-3">
        {players.map((player: Player) => {
          const selectedHero = heroes.find((h: Hero) => h.id === player.selectedHeroId);
          
          return (
            <motion.div
              layout
              key={player.id}
              className={cn(
                "flex gap-3 bg-card p-3 relative overflow-hidden transition-all duration-300 group",
                isBlue ? "border-l-4" : "border-r-4 flex-row-reverse text-right",
                player.isPicking 
                  ? (isBlue ? "border-primary bg-primary/5 glow-primary" : "border-secondary bg-secondary/5 glow-secondary")
                  : "border-border/30 opacity-60",
                selectedHero && (isBlue ? "border-primary opacity-100" : "border-secondary opacity-100")
              )}
            >
              <AnimatePresence mode="wait">
                {selectedHero ? (
                  <motion.img
                    initial={{ opacity: 0, x: isBlue ? -20 : 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    src={selectedHero.imageUrl}
                    className={cn(
                      "w-12 h-12 object-cover transition-all",
                      !player.isPicking && "grayscale"
                    )}
                    alt={selectedHero.name}
                  />
                ) : (
                  <div className="w-12 h-12 bg-surface-container-highest border border-dashed border-border/20 flex items-center justify-center">
                    {player.isPicking ? (
                      <motion.div
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        <Plus className="text-muted-foreground w-4 h-4" />
                      </motion.div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-border/5" />
                    )}
                  </div>
                )}
              </AnimatePresence>

              <div className="flex flex-col justify-center min-w-0">
                <div className={cn(
                  "text-[10px] font-heading font-bold uppercase tracking-tight",
                  player.isPicking 
                    ? (isBlue ? "text-primary" : "text-secondary") 
                    : "text-muted-foreground"
                )}>
                  S{player.slotNumber}: {player.name}
                </div>
                <div className={cn(
                  "text-sm font-heading font-black truncate",
                  selectedHero ? "text-foreground" : "text-muted-foreground opacity-30 italic"
                )}>
                  {selectedHero ? selectedHero.name : (player.isPicking ? 'PICKING...' : 'WAITING...')}
                </div>
              </div>

              {/* Picking indicator pulse background */}
              {player.isPicking && (
                <motion.div 
                  className={cn(
                    "absolute top-0 w-full h-full left-0 opacity-10 pointer-events-none",
                    isBlue ? "bg-primary" : "bg-secondary"
                  )}
                  animate={{ opacity: [0.05, 0.15, 0.05] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
