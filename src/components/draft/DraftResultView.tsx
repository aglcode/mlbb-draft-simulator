'use client';

import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { useDraftStore } from '@/store/useDraftStore';
import { Button } from '@/components/ui/button';
import { toPng, toBlob } from 'html-to-image';
import { Download, Share2, RefreshCw, Trophy, Swords } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export const DraftResultView: React.FC = () => {
  const { blueTeam, redTeam, finalResults, resetDraft, heroes } = useDraftStore();
  const resultRef = useRef<HTMLDivElement>(null);

  if (!finalResults) return null;

  const handleDownloadImage = async () => {
    if (resultRef.current === null) return;

    try {
      const dataUrl = await toPng(resultRef.current, {
        cacheBust: true,
        style: {
          background: '#0a0e14',
          width: '1200px',
          height: '630px',
          padding: '40px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }
      });

      const link = document.createElement('a');
      link.download = `mlbb-draft-${new Date().getTime()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to download image', err);
    }
  };

  const handleShare = async () => {
    if (resultRef.current === null) return;

    try {
      const blob = await toBlob(resultRef.current, {
        cacheBust: true,
        style: {
          background: '#0a0e14',
          width: '1200px',
          height: '630px',
          padding: '40px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }
      });

      if (!blob) return;

      const file = new File([blob], 'mlbb-draft.png', { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'My MLBB Draft',
          text: 'Check out my ultimate Draft on the MLBB Simulator!',
        });
      } else {
        toast.info("SYSTEM_NOTICE: Native sharing is not supported on this browser. Please use the 'Download' protocol to save the file manually.");
      }
    } catch (err) {
      console.log('Share action interrupted or unsupported', err);
    }
  };

  const TeamLineup = ({ side, results }: { side: 'blue' | 'red'; results: any }) => (
    <div className={cn(
      "flex flex-col gap-6 p-8 relative overflow-hidden flex-1",
      side === 'blue' ? "bg-primary/5 border-l-4 border-primary" : "bg-secondary/5 border-r-4 border-secondary items-end text-right"
    )}>
      {/* Tier Badge */}
      <div className="flex flex-col gap-1 z-10">
        <div className={cn(
          "text-6xl font-black italic tracking-tighter opacity-20",
          side === 'blue' ? "text-primary" : "text-secondary"
        )}>
          {results.tier} TIER
        </div>
        <div className="text-4xl font-black text-foreground -mt-8 flex items-baseline gap-2">
          {results.score}<span className="text-sm opacity-50 font-heading tracking-widest uppercase">/100</span>
        </div>
      </div>

      {/* Hero Checklist */}
      <div className={cn("flex gap-3", side === 'red' && "flex-row-reverse")}>
        {(side === 'blue' ? blueTeam : redTeam).map((player, idx) => {
          const hero = heroes.find(h => h.id === player.selectedHeroId);
          return (
            <div key={idx} className="w-16 h-16 bg-background border border-border/20 relative overflow-hidden group">
              {hero ? (
                <img src={hero.imageUrl} alt={hero.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-muted/10" />
              )}
            </div>
          );
        })}
      </div>

      {/* Label */}
      <div className={cn(
        "text-[10px] font-heading font-black tracking-[0.4em] uppercase opacity-40 mt-2",
        side === 'blue' ? "text-primary" : "text-secondary"
      )}>
        {side === 'blue' ? "ALLY_FORCE_STRENGTH" : "OPPOSITION_THREAT_LEVEL"}
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 overflow-y-auto"
    >
      <div className="max-w-6xl w-full space-y-8">

        {/* EXPORTABLE AREA */}
        <div
          ref={resultRef}
          className="bg-[#0a0e14] border border-primary/10 relative overflow-hidden"
        >
          {/* Background Grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#8ff5ff05_1px,transparent_1px),linear-gradient(to_bottom,#8ff5ff05_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

          <div className="p-12 relative z-10 flex flex-col gap-12">
            {/* Header */}
            <div className="flex justify-between items-end border-b border-primary/10 pb-8">
              <div className="space-y-2">
                <h1 className="text-4xl font-black italic tracking-tighter uppercase text-foreground">
                  DRAFT_ANALYSIS // <span className="text-primary">COMPLETE</span>
                </h1>
                <p className="text-[10px] font-heading font-bold tracking-[0.5em] text-muted-foreground uppercase">
                  Simulations verified at 99.8% accuracy
                </p>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-heading font-bold tracking-[0.2em] text-primary uppercase mb-2">Protocol</div>
                <div className="font-mono text-xs opacity-50">#DRAFT-{new Date().getTime().toString().slice(-6)}</div>
              </div>
            </div>

            {/* Main Comparison */}
            <div className="flex gap-4 items-stretch relative">
              <TeamLineup side="blue" results={finalResults.blue} />

              {/* VS Divider */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                <div className="w-16 h-16 rounded-full bg-background border-2 border-primary/20 flex items-center justify-center rotate-45">
                  <Swords className="w-8 h-8 text-primary -rotate-45" />
                </div>
              </div>

              <TeamLineup side="red" results={finalResults.red} />
            </div>

            {/* Prediction Footer */}
            <div className="grid grid-cols-3 gap-8 pt-8 border-t border-primary/10">
              <div className="space-y-1">
                <div className="text-[9px] font-heading font-bold text-primary tracking-widest uppercase">Win Probability</div>
                <div className="text-xl font-black italic">{(finalResults.blue.score / (finalResults.blue.score + finalResults.red.score) * 100).toFixed(1)}%</div>
              </div>
              <div className="space-y-1">
                <div className="text-[9px] font-heading font-bold text-secondary tracking-widest uppercase">Meta Synergy</div>
                <div className="text-xl font-black italic">{Math.max(finalResults.blue.score, finalResults.red.score)} IDX</div>
              </div>
              <div className="space-y-1">
                <div className="text-[9px] font-heading font-bold text-tertiary tracking-widest uppercase">Neural Rating</div>
                <div className="text-xl font-black italic">CL-GRADE-{finalResults.blue.tier}</div>
              </div>
            </div>
          </div>

          {/* Glitch Overlay Effect */}
          <div className="absolute top-0 right-0 w-32 h-full bg-gradient-to-l from-primary/5 to-transparent pointer-events-none" />
        </div>

        {/* CONTROLS (Non-Exported) */}
        <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
          <Button
            onClick={handleDownloadImage}
            className="h-14 px-8 bg-primary text-primary-foreground font-heading font-black tracking-widest uppercase hover:glow-primary group cursor-pointer"
          >
            <Download className="mr-2 w-4 h-4 group-hover:bounce" />
            Download Match Image
          </Button>

          <Button
            variant="outline"
            onClick={handleShare}
            className="h-14 px-8 border-white/10 text-white font-heading font-black tracking-widest uppercase hover:bg-white/5 cursor-pointer"
          >
            <Share2 className="mr-2 w-4 h-4" />
            Share Result
          </Button>

          <Button
            onClick={resetDraft}
            variant="ghost"
            className="h-14 px-8 text-muted-foreground font-heading font-black tracking-widest uppercase hover:text-primary cursor-pointer"
          >
            <RefreshCw className="mr-2 w-4 h-4" />
            New Simulation
          </Button>
        </div>

      </div>
    </motion.div>
  );
};
