import { create } from 'zustand';
import { Hero, Player, DraftPhase, DraftState, DraftTurn, TeamAnalysis, HeroRole, TeamResult } from '../types/draft';
import heroesData from '../data/heroes.json';
import { fetchHeroTrends, fetchHeroCounters } from '@/utils/mlbbApi';

const ALL_HEROES: Hero[] = heroesData as Hero[];
const INITIAL_HERO = ALL_HEROES[0]?.id || 'miya';

interface DraftStore extends DraftState {
  heroes: Hero[];
  isLoadingStats: boolean;
  selectHero: (heroId: string | null) => Promise<void>;
  lockInHero: (heroId: string) => void;
  searchHeroes: (query: string) => void;
  setRoleFilter: (role: HeroRole | 'All') => void;
  tickTimer: () => void;
  resetDraft: () => void;
  finishDraft: () => void;
  isHeroLocked: (heroId: string) => boolean;
}

const DRAFT_SEQUENCE: DraftTurn[] = [
  // Phase 1: Initial Bans
  { team: 'BLUE', action: 'BAN' }, { team: 'RED', action: 'BAN' },
  { team: 'BLUE', action: 'BAN' }, { team: 'RED', action: 'BAN' },
  { team: 'BLUE', action: 'BAN' }, { team: 'RED', action: 'BAN' },
  // Phase 2: First Picks
  { team: 'BLUE', action: 'PICK', playerIndex: 0 },
  { team: 'RED', action: 'PICK', playerIndex: 0 }, { team: 'RED', action: 'PICK', playerIndex: 1 },
  { team: 'BLUE', action: 'PICK', playerIndex: 1 }, { team: 'BLUE', action: 'PICK', playerIndex: 2 },
  { team: 'RED', action: 'PICK', playerIndex: 2 },
  // Phase 3: Second Bans
  { team: 'RED', action: 'BAN' }, { team: 'BLUE', action: 'BAN' },
  { team: 'RED', action: 'BAN' }, { team: 'BLUE', action: 'BAN' },
  // Phase 4: Final Picks
  { team: 'RED', action: 'PICK', playerIndex: 3 },
  { team: 'BLUE', action: 'PICK', playerIndex: 3 }, { team: 'BLUE', action: 'PICK', playerIndex: 4 },
  { team: 'RED', action: 'PICK', playerIndex: 4 },
];

const INITIAL_ANALYSIS: TeamAnalysis = { rankTier: 'C', synergyScore: 0, missingRoles: ['Tank', 'Mage', 'Fighter', 'Marksman', 'Support'], counterScore: 0 };

const calculateAnalysis = (team: Player[], enemyTeam: Player[], heroes: Hero[]): TeamAnalysis => {
  const lockedHeroIds = team.map(p => p.selectedHeroId).filter(id => id !== null) as string[];
  const lockedHeroes = lockedHeroIds.map(id => heroes.find(h => h.id === id)).filter(h => h !== undefined) as Hero[];
  
  if (lockedHeroes.length === 0) return INITIAL_ANALYSIS;

  // Role coverage
  const rolesFound = new Set(lockedHeroes.map(h => h.role));
  const missingRoles = (['Tank', 'Fighter', 'Assassin', 'Mage', 'Marksman', 'Support'] as HeroRole[]).filter(r => !rolesFound.has(r));
  
  // Rank Tier Calculation
  let score = lockedHeroes.reduce((acc, h) => {
    const tierScores = { 'S+': 10, 'S': 8, 'A+': 6, 'A': 5, 'B': 4 };
    return acc + tierScores[h.metaTier];
  }, 0);

  // Synergy bonus: Role balance
  if (rolesFound.size >= 4) score += 10;
  if (!missingRoles.includes('Tank')) score += 5;

  const averageScore = score / lockedHeroes.length;
  let rankTier = 'C';
  if (score > 45) rankTier = 'SSS+';
  else if (score > 35) rankTier = 'SS';
  else if (score > 25) rankTier = 'S';
  else if (score > 15) rankTier = 'A+';
  else if (score > 5) rankTier = 'A';

  return { rankTier, synergyScore: Math.min(100, score * 2), missingRoles, counterScore: 50 };
};

export const useDraftStore = create<DraftStore>((set, get) => ({
  heroes: ALL_HEROES,
  currentPhase: 'BANNING' as DraftPhase,
  currentTurnIndex: 0,
  timeLeft: 30,
  blueTeam: Array.from({ length: 5 }, (_, i) => ({ id: `blue-${i}`, name: `BLUE_PLAYER_${i + 1}`, slotNumber: i + 1, selectedHeroId: null, isPicking: false })),
  redTeam: Array.from({ length: 5 }, (_, i) => ({ id: `red-${i}`, name: `RED_PLAYER_${i + 1}`, slotNumber: i + 1, selectedHeroId: null, isPicking: false })),
  blueBans: [],
  redBans: [],
  selectedHeroId: INITIAL_HERO,
  searchQuery: '',
  activeRoleFilter: 'All',
  blueAnalysis: INITIAL_ANALYSIS,
  redAnalysis: INITIAL_ANALYSIS,
  isLoadingStats: false,
  finalResults: null,

  selectHero: async (heroId) => {
    if (!heroId) {
      set({ selectedHeroId: null });
      return;
    }
    
    if (get().isHeroLocked(heroId)) return;
    set({ selectedHeroId: heroId });
  },

  lockInHero: (heroId) => set((state) => {
    if (state.isHeroLocked(heroId)) return state;

    const turn = DRAFT_SEQUENCE[state.currentTurnIndex];
    const blueTeam = [...state.blueTeam];
    const redTeam = [...state.redTeam];
    const blueBans = [...state.blueBans];
    const redBans = [...state.redBans];

    if (turn.action === 'BAN') {
      if (turn.team === 'BLUE') blueBans.push(heroId);
      else redBans.push(heroId);
    } else {
      if (turn.team === 'BLUE') blueTeam[turn.playerIndex!].selectedHeroId = heroId;
      else redTeam[turn.playerIndex!].selectedHeroId = heroId;
    }

    const nextIndex = state.currentTurnIndex + 1;
    const isFinished = nextIndex >= DRAFT_SEQUENCE.length;
    const nextTurn = !isFinished ? DRAFT_SEQUENCE[nextIndex] : null;

    // Update isPicking status
    blueTeam.forEach((p, i) => p.isPicking = nextTurn?.team === 'BLUE' && nextTurn?.playerIndex === i);
    redTeam.forEach((p, i) => p.isPicking = nextTurn?.team === 'RED' && nextTurn?.playerIndex === i);

    const blueAnalysis = calculateAnalysis(blueTeam, redTeam, state.heroes);
    const redAnalysis = calculateAnalysis(redTeam, blueTeam, state.heroes);

    let finalResults = null;
    if (isFinished) {
      const calculateFinal = (analysis: TeamAnalysis): TeamResult => {
        const score = Math.round(analysis.synergyScore);
        let tier = 'B';
        if (score >= 90) tier = 'SS';
        else if (score >= 75) tier = 'S';
        else if (score >= 60) tier = 'A';
        return { score, tier };
      };
      finalResults = {
        blue: calculateFinal(blueAnalysis),
        red: calculateFinal(redAnalysis)
      };
    }

    return {
      blueTeam, redTeam, blueBans, redBans, blueAnalysis, redAnalysis,
      currentTurnIndex: nextIndex,
      currentPhase: isFinished ? 'FINISHED' : (nextTurn?.action === 'BAN' ? 'BANNING' : 'SELECTING'),
      timeLeft: 30,
      selectedHeroId: null,
      finalResults
    };
  }),

  searchHeroes: (query) => set({ searchQuery: query }),
  setRoleFilter: (role) => set({ activeRoleFilter: role }),
  tickTimer: () => set((state) => ({ timeLeft: Math.max(0, state.timeLeft - 1) })),
  
  finishDraft: () => set((state) => {
    const calculateFinal = (analysis: TeamAnalysis): TeamResult => {
      // Convert synergy score (0-100) to a more balanced final score
      // Synergy score in calculateAnalysis is Math.min(100, score * 2)
      const score = Math.round(analysis.synergyScore);
      let tier = 'B';
      if (score >= 90) tier = 'SS';
      else if (score >= 75) tier = 'S';
      else if (score >= 60) tier = 'A';
      return { score, tier };
    };

    return {
      currentPhase: 'FINISHED',
      finalResults: {
        blue: calculateFinal(state.blueAnalysis),
        red: calculateFinal(state.redAnalysis)
      }
    };
  }),

  resetDraft: () => set({
    currentPhase: 'BANNING', currentTurnIndex: 0, timeLeft: 30,
    blueTeam: Array.from({ length: 5 }, (_, i) => ({ id: `blue-${i}`, name: `BLUE_PLAYER_${i + 1}`, slotNumber: i + 1, selectedHeroId: null, isPicking: i === 0 && DRAFT_SEQUENCE[0].playerIndex === i })),
    redTeam: Array.from({ length: 5 }, (_, i) => ({ id: `red-${i}`, name: `RED_PLAYER_${i + 1}`, slotNumber: i + 1, selectedHeroId: null, isPicking: false })),
    blueBans: [], redBans: [], selectedHeroId: INITIAL_HERO, searchQuery: '', activeRoleFilter: 'All',
    blueAnalysis: INITIAL_ANALYSIS, redAnalysis: INITIAL_ANALYSIS,
    finalResults: null
  }),

  isHeroLocked: (heroId) => {
    const state = get();
    const isBanned = state.blueBans.includes(heroId) || state.redBans.includes(heroId);
    const isPicked = state.blueTeam.some(p => p.selectedHeroId === heroId) || 
                     state.redTeam.some(p => p.selectedHeroId === heroId);
    return isBanned || isPicked;
  },
}));
