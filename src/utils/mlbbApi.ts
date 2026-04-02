/**
 * Utility for fetching live MLBB hero statistics from the community API.
 * API Source: https://mlbb-stats.rone.dev/api
 */

const BASE_URL = 'https://mlbb-stats.rone.dev/api';

/**
 * Formats a hero name to match the API's expected URL format.
 * Example: "X.Borg" -> "x-borg", "Miya" -> "miya", "Luo Yi" -> "luo-yi"
 */
const formatHeroName = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/ /g, '-')
    .replace(/\./g, '-')
    .replace(/'/g, '');
};

export interface HeroTrend {
  win_rate: number;
  pick_rate: number;
  ban_rate: number;
}

export interface HeroCounter {
  heroid: number;      // numeric hero ID from the API (e.g. 88)
  hero_win_rate: number;
  increase_win_rate: number;
}

/**
 * Fetches win rate and other trend data for a specific hero through our local proxy.
 */
export const fetchHeroTrends = async (heroName: string): Promise<HeroTrend | null> => {
  try {
    const hero = formatHeroName(heroName);
    const response = await fetch(`/api/stats?hero=${hero}&type=trends`);
    if (!response.ok) return null;
    const json = await response.json();
    // trends endpoint: data.records[0].data.main_hero_win_rate
    const record = json.data?.records?.[0]?.data;
    if (!record) return null;
    return {
      win_rate: record.main_hero_win_rate * 100, // convert from 0.50 to 50.0
      pick_rate: record.main_hero_appearance_rate * 100,
      ban_rate: record.main_hero_ban_rate * 100,
    };
  } catch (error) {
    return null;
  }
};

/**
 * Fetches counter data for a specific hero through our local proxy.
 * Returns the sub_hero array from the first record, sorted by increase_win_rate desc.
 */
export const fetchHeroCounters = async (heroName: string): Promise<HeroCounter[]> => {
  try {
    const hero = formatHeroName(heroName);
    const response = await fetch(`/api/stats?hero=${hero}&type=counters`);
    if (!response.ok) return [];
    const json = await response.json();
    // counters endpoint: data.records[0].data.sub_hero[]
    const subHeroes: HeroCounter[] = json.data?.records?.[0]?.data?.sub_hero || [];
    // Sort by highest win rate increase against this hero
    return subHeroes
      .filter(h => h.heroid && h.heroid !== 0)
      .sort((a, b) => b.increase_win_rate - a.increase_win_rate);
  } catch (error) {
    return [];
  }
};
