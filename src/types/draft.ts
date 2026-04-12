export type HeroRole = 'Tank' | 'Fighter' | 'Assassin' | 'Mage' | 'Marksman' | 'Support';

export interface PowerSpikes {
  early: number; // 0-100
  mid: number;
  late: number;
}

export interface Hero {
  id: string;
  name: string;
  role: HeroRole;
  imageUrl: string;
  metaTier: 'S+' | 'S' | 'A+' | 'A' | 'B';
  winRate: number;
  powerSpikes: PowerSpikes;
  strengths: string[];
  weaknesses: string[];
  counters: string[]; // Hero IDs that counter this hero
  coachNote?: string;
}

export interface Player {
  id: string;
  name: string;
  slotNumber: number;
  selectedHeroId: string | null;
  isPicking: boolean;
}

export type DraftAction = 'BAN' | 'PICK';
export type TeamSide = 'BLUE' | 'RED';

export interface DraftTurn {
  team: TeamSide;
  action: DraftAction;
  playerIndex?: number; // Null for bans
}

export interface TeamAnalysis {
  rankTier: string;
  synergyScore: number;
  missingRoles: HeroRole[];
  counterScore: number;
}

export type DraftPhase = 'BANNING' | 'SELECTING' | 'FINISHED';

export interface TeamResult {
  score: number;
  tier: string;
}

export interface DraftState {
  currentPhase: DraftPhase;
  currentTurnIndex: number;
  timeLeft: number;
  blueTeam: Player[];
  redTeam: Player[];
  blueBans: string[];
  redBans: string[];
  selectedHeroId: string | null;
  searchQuery: string;
  activeRoleFilter: HeroRole | 'All';
  blueAnalysis: TeamAnalysis;
  redAnalysis: TeamAnalysis;
  finalResults: { blue: TeamResult; red: TeamResult } | null;
}
