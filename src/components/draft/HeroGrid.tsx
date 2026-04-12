'use client';

import React, { useMemo } from 'react';
import { Hero } from '@/types/draft';
import { useDraftStore } from '@/store/useDraftStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Star, Search, XCircle, Shield } from 'lucide-react';
import { RoleIcon } from '@/components/ui/RoleIcon';
import { cn } from '@/lib/utils';

export const HeroGrid: React.FC = () => {
  const { 
    heroes, selectedHeroId, selectHero, lockInHero, searchQuery, searchHeroes, 
    activeRoleFilter, blueTeam, redTeam, blueBans, redBans, isHeroLocked, currentPhase 
  } = useDraftStore();

  const filteredHeroes = useMemo(() => {
    return heroes.filter((hero: Hero) => {
      const matchesSearch = hero.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRole = activeRoleFilter === 'All' || hero.role === activeRoleFilter;
      return matchesSearch && matchesRole;
    });
  }, [heroes, searchQuery, activeRoleFilter]);

  return (
    <div className="flex-1 h-full max-h-full flex flex-col gap-6 pt-16 min-h-0">
      {/* Filters & Search */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="relative group w-64">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-primary/40 group-focus-within:text-primary transition-colors">
              <Search className="w-4 h-4" />
            </div>
            <Input
              className="bg-surface-container-low border-none text-primary font-heading text-xs pl-10 h-10 w-full focus-visible:ring-0 rounded-none border-b-2 border-primary/20 focus-visible:border-primary transition-colors"
              placeholder="SEARCH HEROES..."
              value={searchQuery}
              onChange={(e) => searchHeroes(e.target.value)}
            />
            <div className="absolute bottom-0 left-0 w-full h-[2px] bg-primary glow-primary scale-x-0 group-focus-within:scale-x-100 transition-transform origin-left"></div>
          </div>

          <div className="flex gap-1">
            <div className="h-2 w-2 bg-primary"></div>
            <div className="h-2 w-2 bg-primary opacity-50"></div>
            <div className="h-2 w-2 bg-primary opacity-20"></div>
          </div>
        </div>
      </div>

      {/* Grid - Wrapped in relative for overlay button */}
      <div className="flex-1 relative min-h-0">
        <ScrollArea className="h-full pr-4 custom-scrollbar">
          <div className="grid grid-cols-5 gap-3 pb-32"> {/* Added pb-32 to allow scrolling past the button */}
            <AnimatePresence>
              {filteredHeroes.map((hero: Hero) => {
                const isLocked = isHeroLocked(hero.id);
                const isBanned = blueBans.includes(hero.id) || redBans.includes(hero.id);
                const bluePicked = blueTeam.some(p => p.selectedHeroId === hero.id);
                const redPicked = redTeam.some(p => p.selectedHeroId === hero.id);

                return (
                  <motion.div
                    key={hero.id}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                    onClick={() => !isLocked && selectHero(hero.id)}
                    className={cn(
                      "relative aspect-[3/4] bg-surface-container-high group cursor-pointer border transition-all duration-200 overflow-hidden",
                      selectedHeroId === hero.id
                        ? "border-primary glow-primary"
                        : "border-border/10 hover:border-primary/50",
                      isLocked && "opacity-30 grayscale pointer-events-none border-none shadow-none"
                    )}
                  >
                  <img
                    src={hero.imageUrl}
                    className={cn(
                      "w-full h-full object-cover",
                      selectedHeroId === hero.id ? "grayscale-0" : "grayscale hover:grayscale-0"
                    )}
                    alt={hero.name}
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>

                  <div className="absolute bottom-2 left-2 right-2">
                    <div className="flex items-center gap-1 mb-1">
                      <RoleIcon role={hero.role} className="w-3 h-3 opacity-100" />
                      <div className="text-[8px] font-heading font-black text-primary bg-primary/10 px-1 inline-block uppercase tracking-tighter">
                        {hero.role}
                      </div>
                    </div>
                    <div className="text-xs font-heading font-black text-foreground truncate">
                      {hero.name}
                    </div>
                  </div>

                  {hero.metaTier === 'S+' && (
                    <div className="absolute top-1 right-1 p-1 z-10">
                      <Star className="text-tertiary w-3 h-3 fill-tertiary" />
                    </div>
                  )}

                  {/* Recommendation glow for missing roles */}
                  {activeRoleFilter !== 'All' && hero.role === activeRoleFilter && !isLocked && (
                    <div className="absolute inset-0 border-2 border-primary/20 animate-pulse pointer-events-none" />
                  )}

                  {/* Locking Overlays */}
                  {isBanned && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40">
                      <XCircle className="w-8 h-8 text-destructive animate-in zoom-in duration-300" />
                    </div>
                  )}
                  {bluePicked && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center bg-blue-500/10">
                      <Shield className="w-8 h-8 text-blue-500 opacity-80 animate-in zoom-in duration-300" />
                    </div>
                  )}
                  {redPicked && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center bg-red-500/10">
                      <Shield className="w-8 h-8 text-red-500 opacity-80 animate-in zoom-in duration-300" />
                    </div>
                  )}
                </motion.div>
              );
            })}
            </AnimatePresence>
          </div>
        </ScrollArea>

        {/* Lock Button Overlay Section */}
        <div className="absolute bottom-0 left-0 right-0 py-10 flex justify-center bg-gradient-to-t from-background via-background/80 to-transparent pointer-events-none">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => selectedHeroId && lockInHero(selectedHeroId)}
            className={cn(
              "px-12 py-4 tracking-[0.3em] font-heading font-black transition-all transition-all duration-500 pointer-events-auto",
              selectedHeroId
                ? "bg-primary text-primary-foreground glow-primary"
                : "bg-surface-container-highest text-muted-foreground/30 cursor-not-allowed border border-border/10"
            )}
          >
            {currentPhase === 'BANNING' ? 'BAN HERO' : 'LOCK IN SELECTION'}
          </motion.button>
        </div>
      </div>
    </div>
  );
};
