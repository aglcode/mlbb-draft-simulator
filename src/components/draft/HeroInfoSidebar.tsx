'use client';

import React from 'react';
import { Hero } from '@/types/draft';
import { useDraftStore } from '@/store/useDraftStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, HeartOff } from 'lucide-react';
import { RoleIcon } from '@/components/ui/RoleIcon';
import { cn } from '@/lib/utils';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

// Custom Tooltip for Recharts
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface-container-high border border-primary/20 p-2 shadow-2xl backdrop-blur-md">
        <p className="text-[10px] font-heading font-black text-primary uppercase">
          {payload[0].payload.name} POWER
        </p>
        <p className="text-lg font-heading font-black text-foreground">
          {payload[0].value}%
        </p>
      </div>
    );
  }
  return null;
};

export const HeroInfoSidebar: React.FC = () => {
  const { heroes, selectedHeroId, isLoadingStats } = useDraftStore();
  const hero = heroes.find((h: Hero) => h.id === selectedHeroId);

  const powerData = React.useMemo(() => {
    if (!hero) return [];
    return [
      { name: 'Early', value: hero.powerSpikes.early },
      { name: 'Mid', value: hero.powerSpikes.mid },
      { name: 'Late', value: hero.powerSpikes.late },
    ];
  }, [hero?.id, hero?.powerSpikes]);

  return (
    <div className="w-80 flex flex-col gap-6 glass-panel border border-primary/5 p-5 min-h-0">
      <AnimatePresence mode="wait">
        {hero ? (
          <motion.div
            key={hero.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col gap-6"
          >
            {/* Header info */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-start">
                <h2 className="text-2xl font-heading font-black text-foreground tracking-tight">
                  {hero.name}
                </h2>
                <RoleIcon role={hero.role} className="w-8 h-8 opacity-90" />
              </div>
              <div className="text-[10px] font-heading text-primary/60 tracking-widest uppercase font-bold flex items-center gap-2">
                META TIER: {hero.metaTier} •
                {isLoadingStats ? (
                  <motion.div
                    animate={{ opacity: [0.3, 0.6, 0.3] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="h-3 w-16 bg-primary/20 rounded-sm"
                  />
                ) : (
                  <span>WINRATE: {hero.winRate}%</span>
                )}
              </div>
            </div>

            {/* Power Spikes - Recharts Implementation */}
            <div className="space-y-1">
              <div className="text-[10px] font-heading font-bold text-muted-foreground uppercase tracking-[0.2em]">Power Spikes</div>
              <div className="h-32 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={powerData}
                    margin={{ top: 10, right: 25, left: 25, bottom: 20 }}
                  >
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: 'rgba(156, 163, 175, 0.5)',
                        fontSize: 8,
                        fontWeight: 900,
                        fontFamily: 'var(--font-heading)'
                      }}
                      dy={10}
                    />
                    <YAxis hide domain={[0, 100]} />
                    <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#00f2ff', strokeWidth: 1, strokeDasharray: '4 4' }} />
                    {/* Shadow line for glow (rendered beneath) */}
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#00f2ff"
                      strokeWidth={8}
                      strokeOpacity={0.1}
                      dot={false}
                      activeDot={false}
                      isAnimationActive={true}
                      animationDuration={1000}
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#00f2ff"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#00f2ff', strokeWidth: 2, stroke: '#0a0e14' }}
                      activeDot={{ r: 6, fill: '#00f2ff', strokeWidth: 0 }}
                      isAnimationActive={true}
                      animationDuration={1000}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Strengths / Weaknesses */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-[10px] font-heading font-bold text-primary tracking-widest uppercase">Strengths</div>
                {hero.strengths.map((s: string, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground">
                    <Zap className="w-3 h-3 text-primary" /> {s}
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <div className="text-[10px] font-heading font-bold text-secondary tracking-widest uppercase">Weaknesses</div>
                {hero.weaknesses.map((w: string, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground">
                    <HeartOff className="w-3 h-3 text-secondary" /> {w}
                  </div>
                ))}
              </div>
            </div>

            {/* Counter Picks */}
            <div className="space-y-3">
              <div className="text-[10px] font-heading font-bold text-tertiary tracking-widest uppercase">Target Execution / Counters</div>
              <div className="flex gap-2 overflow-hidden pb-1">
                {isLoadingStats ? (
                  /* Counter Skeletons */
                  [1, 2, 3].map((i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <motion.div
                        animate={{ opacity: [0.2, 0.4, 0.2] }}
                        transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.2 }}
                        className="w-full aspect-square bg-surface-container-highest border border-secondary/10"
                      />
                      <div className="h-2 w-full bg-surface-container-highest rounded-sm" />
                    </div>
                  ))
                ) : (
                  hero.counters.map((counterId: string, idx: number) => {
                    const counterHero = heroes.find(h => h.id === counterId);
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1 min-w-0">
                        <div className="w-full aspect-square bg-surface-container-highest border border-secondary/30 relative overflow-hidden group">
                          {counterHero ? (
                            <img
                              src={counterHero.imageUrl}
                              className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all"
                              alt={counterHero.name}
                            />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-[8px] text-secondary font-black">{counterId.substring(0, 2).toUpperCase()}</span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-secondary/10" />
                        </div>
                        <span className="text-[8px] font-heading font-bold uppercase truncate w-full text-center">
                          {counterHero?.name || counterId}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Coach Note */}
            {hero.coachNote && (
              <div className="mt-auto border-t border-border/20 pt-4">
                <div className="bg-surface-container-highest/50 p-3 border-r-2 border-tertiary">
                  <div className="text-[9px] font-heading text-tertiary uppercase font-bold mb-1">Coach Note</div>
                  <p className="text-[10px] leading-relaxed text-muted-foreground">{hero.coachNote}</p>
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground/30 font-heading font-bold tracking-[0.2em] text-sm animate-pulse">
            SELECT A HERO
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
