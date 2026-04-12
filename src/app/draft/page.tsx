'use client';

import React, { useEffect } from 'react';
import { DraftLayout } from '@/components/draft/DraftLayout';
import { TopGauges } from '@/components/draft/TopGauges';
import { TeamPanel } from '@/components/draft/TeamPanel';
import { HeroGrid } from '@/components/draft/HeroGrid';
import { HeroInfoSidebar } from '@/components/draft/HeroInfoSidebar';
import { DraftResultView } from '@/components/draft/DraftResultView';
import { useDraftStore } from '@/store/useDraftStore';

export default function DraftPage() {
  const { blueTeam, redTeam, blueBans, redBans, currentPhase } = useDraftStore();
  const [mounted, setMounted] = React.useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="min-h-screen bg-[#0a0e14]" />;
  }

  return (
    <DraftLayout>
      <div className="flex-1 flex p-6 gap-6 relative z-10 min-h-0 overflow-hidden">
        {/* Top Gauges & Timer */}
        <TopGauges />

        {/* BLUE TEAM (Left) */}
        <TeamPanel 
          side="blue" 
          players={blueTeam} 
          bannedHeroes={blueBans} 
        />

        {/* CENTER CONTENT: Hero Grid */}
        <HeroGrid />

        {/* INFO PANEL (Right Sidebar) */}
        <HeroInfoSidebar />

        <TeamPanel 
          side="red" 
          players={redTeam} 
          bannedHeroes={redBans} 
        />
      </div>

      {/* Draft Results Overlay */}
      {currentPhase === 'FINISHED' && <DraftResultView />}
    </DraftLayout>
  );
}
