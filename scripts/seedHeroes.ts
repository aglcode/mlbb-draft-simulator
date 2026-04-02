import fs from 'fs';
import path from 'path';

// Load manual meta overrides
const metaSpikesPath = path.join(process.cwd(), 'src', 'data', 'metaSpikes.json');
const metaSpikes = fs.existsSync(metaSpikesPath) ? JSON.parse(fs.readFileSync(metaSpikesPath, 'utf8')) : {};

const BASE_URL = 'https://mlbb-stats.rone.dev/api';
const DELAY_MS = 400; // Be polite to the free API - avoid rate limiting

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const formatHeroName = (name: string): string =>
  name.toLowerCase().replace(/ /g, '-').replace(/\./g, '-').replace(/'/g, '');

/** Fetch with timeout + simple retry on failure */
async function fetchWithRetry(url: string, retries = 2): Promise<any | null> {
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      if (i < retries) await sleep(1000 * (i + 1));
    }
  }
  return null;
}

async function fetchHeroStats(heroName: string): Promise<{ winRate: number; counters: string[] }> {
  const name = formatHeroName(heroName);

  const [trendsJson, countersJson] = await Promise.all([
    fetchWithRetry(`${BASE_URL}/heroes/${name}/trends`),
    fetchWithRetry(`${BASE_URL}/heroes/${name}/counters`),
  ]);

  // Win rate: records[0].data.main_hero_win_rate is a decimal like 0.501
  const rawWinRate = trendsJson?.data?.records?.[0]?.data?.main_hero_win_rate;
  const winRate = rawWinRate ? parseFloat((rawWinRate * 100).toFixed(1)) : 50.0;

  // Counters: records[0].data.sub_hero[].heroid (numeric)
  const subHeroes: Array<{ heroid: number; increase_win_rate: number }> =
    countersJson?.data?.records?.[0]?.data?.sub_hero || [];

  const counters = subHeroes
    .filter(h => h.heroid && h.heroid !== 0)
    .sort((a, b) => b.increase_win_rate - a.increase_win_rate)
    .slice(0, 3)
    .map(h => `he${String(h.heroid).padStart(3, '0')}`);

  return { winRate, counters };
}

function calculatePowerSpikes(heroName: string, role: string) {
  // 1. Try manual override (1-10 scale)
  const manual = metaSpikes[heroName.toUpperCase()] || 
                 metaSpikes[heroName.charAt(0).toUpperCase() + heroName.slice(1).toLowerCase()];
  
  if (manual) {
    return {
      early: manual.early * 10,
      mid: manual.mid * 10,
      late: manual.late * 10
    };
  }

  // 2. Role-based fallback (accurate for majority of meta)
  switch (role) {
    case 'Marksman':
      return { early: 30, mid: 60, late: 100 };
    case 'Assassin':
    case 'Mage':
      return { early: 85, mid: 100, late: 45 };
    case 'Tank':
    case 'Support':
      return { early: 70, mid: 80, late: 80 };
    case 'Fighter':
      return { early: 55, mid: 95, late: 65 };
    default:
      return { early: 50, mid: 50, late: 50 };
  }
}

async function seedHeroes() {
  console.log('🚀 Seeding MLBB Hero Data with live stats...\n');

  const cachedData = [
    {"id":"HE001","icon":"https://static.wikia.nocookie.net/mobile-legends/images/8/8c/Hero011-icon.png","hero_name":"Miya","role":"Marksman","specialty":"Finisher/Damage"},
    {"id":"HE002","icon":"https://static.wikia.nocookie.net/mobile-legends/images/9/93/Hero021-icon.png","hero_name":"Balmond","role":"Fighter","specialty":"Damage/Regen"},
    {"id":"HE003","icon":"https://static.wikia.nocookie.net/mobile-legends/images/8/87/Hero031-icon.png","hero_name":"Saber","role":"Assassin","specialty":"Charge/Finisher"},
    {"id":"HE004","icon":"https://static.wikia.nocookie.net/mobile-legends/images/f/fd/Hero041-icon.png","hero_name":"Alice","role":"Mage","specialty":"Charge/Regen"},
    {"id":"HE005","icon":"https://static.wikia.nocookie.net/mobile-legends/images/c/c3/Hero051-icon.png","hero_name":"Nana","role":"Mage","specialty":"Poke/Burst"},
    {"id":"HE006","icon":"https://static.wikia.nocookie.net/mobile-legends/images/f/f2/Hero061-icon.png","hero_name":"Tigreal","role":"Tank","specialty":"Crowd Control"},
    {"id":"HE007","icon":"https://static.wikia.nocookie.net/mobile-legends/images/c/c7/Hero071-icon.png","hero_name":"Alucard","role":"Fighter","specialty":"Chase/Damage"},
    {"id":"HE008","icon":"https://static.wikia.nocookie.net/mobile-legends/images/8/8a/Hero081-icon.png","hero_name":"Karina","role":"Assassin","specialty":"Finisher/Magic Damage"},
    {"id":"HE009","icon":"https://static.wikia.nocookie.net/mobile-legends/images/b/be/Hero091-icon.png","hero_name":"Akai","role":"Tank","specialty":"Guard/Crowd Control"},
    {"id":"HE010","icon":"https://static.wikia.nocookie.net/mobile-legends/images/2/25/Hero101-icon.png","hero_name":"Franco","role":"Tank","specialty":"Initiator/Control"},
    {"id":"HE011","icon":"https://static.wikia.nocookie.net/mobile-legends/images/e/e7/Hero111-icon.png","hero_name":"Bane","role":"Fighter","specialty":"Push/Burst"},
    {"id":"HE012","icon":"https://static.wikia.nocookie.net/mobile-legends/images/f/f9/Hero121-icon.png","hero_name":"Bruno","role":"Marksman","specialty":"Finisher/Burst"},
    {"id":"HE013","icon":"https://static.wikia.nocookie.net/mobile-legends/images/7/73/Hero131-icon.png","hero_name":"Clint","role":"Marksman","specialty":"Finisher/Burst"},
    {"id":"HE014","icon":"https://static.wikia.nocookie.net/mobile-legends/images/5/5e/Hero141-icon.png","hero_name":"Rafaela","role":"Support","specialty":"Regen/Guard"},
    {"id":"HE015","icon":"https://static.wikia.nocookie.net/mobile-legends/images/2/2a/Hero151-icon.png","hero_name":"Eudora","role":"Mage","specialty":"Control/Burst"},
    {"id":"HE016","icon":"https://static.wikia.nocookie.net/mobile-legends/images/5/5f/Hero161-icon.png","hero_name":"Zilong","role":"Fighter","specialty":"Chase/Damage"},
    {"id":"HE017","icon":"https://static.wikia.nocookie.net/mobile-legends/images/7/78/Hero171-icon.png","hero_name":"Fanny","role":"Assassin","specialty":"Chase/Finisher"},
    {"id":"HE018","icon":"https://static.wikia.nocookie.net/mobile-legends/images/0/02/Hero181-icon.png","hero_name":"Layla","role":"Marksman","specialty":"Finisher/Damage"},
    {"id":"HE019","icon":"https://static.wikia.nocookie.net/mobile-legends/images/0/08/Hero191-icon.png","hero_name":"Minotaur","role":"Tank","specialty":"Crowd Control"},
    {"id":"HE020","icon":"https://static.wikia.nocookie.net/mobile-legends/images/1/17/Hero201-icon.png","hero_name":"Lolita","role":"Support","specialty":"Guard/Crowd Control"},
    {"id":"HE021","icon":"https://static.wikia.nocookie.net/mobile-legends/images/c/cb/Hero211-icon.png","hero_name":"Hayabusa","role":"Assassin","specialty":"Chase/Burst"},
    {"id":"HE022","icon":"https://static.wikia.nocookie.net/mobile-legends/images/4/4e/Hero221-icon.png","hero_name":"Freya","role":"Fighter","specialty":"Chase/Damage"},
    {"id":"HE023","icon":"https://static.wikia.nocookie.net/mobile-legends/images/2/27/Hero231-icon.png","hero_name":"Gord","role":"Mage","specialty":"Poke/Burst"},
    {"id":"HE024","icon":"https://static.wikia.nocookie.net/mobile-legends/images/6/6a/Hero241-icon.png","hero_name":"Natalia","role":"Assassin","specialty":"Chase/Finisher"},
    {"id":"HE025","icon":"https://static.wikia.nocookie.net/mobile-legends/images/e/ef/Hero251-icon.png","hero_name":"Kagura","role":"Mage","specialty":"Poke/Finisher"},
    {"id":"HE026","icon":"https://static.wikia.nocookie.net/mobile-legends/images/a/a9/Hero261-icon.png","hero_name":"Chou","role":"Fighter","specialty":"Chase/Control"},
    {"id":"HE027","icon":"https://static.wikia.nocookie.net/mobile-legends/images/f/fe/Hero271-icon.png","hero_name":"Sun","role":"Fighter","specialty":"Push/Damage"},
    {"id":"HE028","icon":"https://static.wikia.nocookie.net/mobile-legends/images/3/38/Hero281-icon.png","hero_name":"Alpha","role":"Fighter","specialty":"Charge/Damage"},
    {"id":"HE029","icon":"https://static.wikia.nocookie.net/mobile-legends/images/1/1d/Hero291-icon.png","hero_name":"Ruby","role":"Fighter","specialty":"Crowd Control/Regen"},
    {"id":"HE030","icon":"https://static.wikia.nocookie.net/mobile-legends/images/e/ed/Hero301-icon.png","hero_name":"Yi Sun-shin","role":"Assassin","specialty":"Finisher/Chase"},
    {"id":"HE031","icon":"https://static.wikia.nocookie.net/mobile-legends/images/2/2e/Hero311-icon.png","hero_name":"Moskov","role":"Marksman","specialty":"Finisher/Chase"},
    {"id":"HE032","icon":"https://static.wikia.nocookie.net/mobile-legends/images/7/73/Hero321-icon.png","hero_name":"Johnson","role":"Tank","specialty":"Support/Crowd Control"},
    {"id":"HE033","icon":"https://static.wikia.nocookie.net/mobile-legends/images/9/96/Hero331-icon.png","hero_name":"Cyclops","role":"Mage","specialty":"Poke/Control"},
    {"id":"HE034","icon":"https://static.wikia.nocookie.net/mobile-legends/images/9/92/Hero341-icon.png","hero_name":"Estes","role":"Support","specialty":"Regen/Guard"},
    {"id":"HE035","icon":"https://static.wikia.nocookie.net/mobile-legends/images/1/11/Hero351-icon.png","hero_name":"Hilda","role":"Fighter","specialty":"Damage/Regen"},
    {"id":"HE036","icon":"https://static.wikia.nocookie.net/mobile-legends/images/2/2c/Hero361-icon.png","hero_name":"Aurora","role":"Mage","specialty":"Crowd Control/Poke"},
    {"id":"HE037","icon":"https://static.wikia.nocookie.net/mobile-legends/images/e/ee/Hero371-icon.png","hero_name":"Lapu-Lapu","role":"Fighter","specialty":"Chase/Burst"},
    {"id":"HE038","icon":"https://static.wikia.nocookie.net/mobile-legends/images/6/6d/Hero381-icon.png","hero_name":"Vexana","role":"Mage","specialty":"Poke/Control"},
    {"id":"HE039","icon":"https://static.wikia.nocookie.net/mobile-legends/images/9/97/Hero391-icon.png","hero_name":"Roger","role":"Fighter","specialty":"Finisher/Burst"},
    {"id":"HE040","icon":"https://static.wikia.nocookie.net/mobile-legends/images/d/de/Hero401-icon.png","hero_name":"Karrie","role":"Marksman","specialty":"Finisher/Damage"},
    {"id":"HE041","icon":"https://static.wikia.nocookie.net/mobile-legends/images/c/cb/Hero411-icon.png","hero_name":"Gatotkaca","role":"Tank","specialty":"Crowd Control/Burst"},
    {"id":"HE042","icon":"https://static.wikia.nocookie.net/mobile-legends/images/9/92/Hero421-icon.png","hero_name":"Harley","role":"Assassin","specialty":"Burst/Poke"},
    {"id":"HE043","icon":"https://static.wikia.nocookie.net/mobile-legends/images/5/58/Hero431-icon.png","hero_name":"Irithel","role":"Marksman","specialty":"Finisher/Burst"},
    {"id":"HE044","icon":"https://static.wikia.nocookie.net/mobile-legends/images/d/dd/Hero441-icon.png","hero_name":"Grock","role":"Tank","specialty":"Crowd Control/Initiator"},
    {"id":"HE045","icon":"https://static.wikia.nocookie.net/mobile-legends/images/c/c7/Hero451-icon.png","hero_name":"Argus","role":"Fighter","specialty":"Charge/Burst"},
    {"id":"HE046","icon":"https://static.wikia.nocookie.net/mobile-legends/images/a/a9/Hero461-icon.png","hero_name":"Odette","role":"Mage","specialty":"Burst/Poke"},
    {"id":"HE047","icon":"https://static.wikia.nocookie.net/mobile-legends/images/2/29/Hero471-icon.png","hero_name":"Lancelot","role":"Assassin","specialty":"Chase/Burst"},
    {"id":"HE048","icon":"https://static.wikia.nocookie.net/mobile-legends/images/e/e3/Hero481-icon.png","hero_name":"Diggie","role":"Support","specialty":"Guard/Poke"},
    {"id":"HE049","icon":"https://static.wikia.nocookie.net/mobile-legends/images/0/0c/Hero491-icon.png","hero_name":"Hylos","role":"Tank","specialty":"Guard/Initiator"},
    {"id":"HE050","icon":"https://static.wikia.nocookie.net/mobile-legends/images/5/54/Hero501-icon.png","hero_name":"Zhask","role":"Mage","specialty":"Chase/Damage"},
    {"id":"HE051","icon":"https://static.wikia.nocookie.net/mobile-legends/images/e/eb/Hero511-icon.png","hero_name":"Helcurt","role":"Assassin","specialty":"Push/Burst"},
    {"id":"HE052","icon":"https://static.wikia.nocookie.net/mobile-legends/images/e/ef/Hero521-icon.png","hero_name":"Pharsa","role":"Mage","specialty":"Burst/Poke"},
    {"id":"HE053","icon":"https://static.wikia.nocookie.net/mobile-legends/images/8/82/Hero531-icon.png","hero_name":"Lesley","role":"Marksman","specialty":"Finisher/Burst"},
    {"id":"HE054","icon":"https://static.wikia.nocookie.net/mobile-legends/images/1/1c/Hero541-icon.png","hero_name":"Jawhead","role":"Fighter","specialty":"Charge/Burst"},
    {"id":"HE055","icon":"https://static.wikia.nocookie.net/mobile-legends/images/1/13/Hero551-icon.png","hero_name":"Angela","role":"Support","specialty":"Guard/Support"},
    {"id":"HE056","icon":"https://static.wikia.nocookie.net/mobile-legends/images/9/94/Hero561-icon.png","hero_name":"Gusion","role":"Assassin","specialty":"Burst/Magic Damage"},
    {"id":"HE057","icon":"https://static.wikia.nocookie.net/mobile-legends/images/6/60/Hero571-icon.png","hero_name":"Valir","role":"Mage","specialty":"Damage/Guard"},
    {"id":"HE058","icon":"https://static.wikia.nocookie.net/mobile-legends/images/a/ac/Hero581-icon.png","hero_name":"Martis","role":"Fighter","specialty":"Finisher/Charge"},
    {"id":"HE059","icon":"https://static.wikia.nocookie.net/mobile-legends/images/b/ba/Hero591-icon.png","hero_name":"Uranus","role":"Tank","specialty":"Regen"},
    {"id":"HE060","icon":"https://static.wikia.nocookie.net/mobile-legends/images/f/ff/Hero601-icon.png","hero_name":"Hanabi","role":"Marksman","specialty":"Finisher/Damage"},
    {"id":"HE061","icon":"https://static.wikia.nocookie.net/mobile-legends/images/5/5c/Hero611-icon.png","hero_name":"Chang'e","role":"Mage","specialty":"Poke/Burst"},
    {"id":"HE062","icon":"https://static.wikia.nocookie.net/mobile-legends/images/2/28/Hero621-icon.png","hero_name":"Kaja","role":"Support","specialty":"Control/Charge"},
    {"id":"HE063","icon":"https://static.wikia.nocookie.net/mobile-legends/images/d/d4/Hero631-icon.png","hero_name":"Selena","role":"Assassin","specialty":"Initiator/Finisher"},
    {"id":"HE064","icon":"https://static.wikia.nocookie.net/mobile-legends/images/9/95/Hero641-icon.png","hero_name":"Aldous","role":"Fighter","specialty":"Burst/Support"},
    {"id":"HE065","icon":"https://static.wikia.nocookie.net/mobile-legends/images/2/29/Hero651-icon.png","hero_name":"Claude","role":"Marksman","specialty":"Burst/Chase"},
    {"id":"HE066","icon":"https://static.wikia.nocookie.net/mobile-legends/images/f/fb/Hero661-icon.png","hero_name":"Vale","role":"Mage","specialty":"Burst/Crowd Control"},
    {"id":"HE067","icon":"https://static.wikia.nocookie.net/mobile-legends/images/8/88/Hero671-icon.png","hero_name":"Leomord","role":"Fighter","specialty":"Chase/Burst"},
    {"id":"HE068","icon":"https://static.wikia.nocookie.net/mobile-legends/images/f/f6/Hero681-icon.png","hero_name":"Lunox","role":"Mage","specialty":"Burst/Damage"},
    {"id":"HE069","icon":"https://static.wikia.nocookie.net/mobile-legends/images/f/f4/Hero691-icon.png","hero_name":"Hanzo","role":"Assassin","specialty":"Burst/Poke"},
    {"id":"HE070","icon":"https://static.wikia.nocookie.net/mobile-legends/images/d/d7/Hero701-icon.png","hero_name":"Belerick","role":"Tank","specialty":"Crowd Control/Regen"},
    {"id":"HE071","icon":"https://static.wikia.nocookie.net/mobile-legends/images/1/15/Hero711-icon.png","hero_name":"Kimmy","role":"Marksman","specialty":"Damage/Magic Damage"},
    {"id":"HE072","icon":"https://static.wikia.nocookie.net/mobile-legends/images/1/17/Hero721-icon.png","hero_name":"Thamuz","role":"Fighter","specialty":"Chase/Damage"},
    {"id":"HE073","icon":"https://static.wikia.nocookie.net/mobile-legends/images/5/5a/Hero731-icon.png","hero_name":"Harith","role":"Mage","specialty":"Chase/Damage"},
    {"id":"HE074","icon":"https://static.wikia.nocookie.net/mobile-legends/images/1/1e/Hero741-icon.png","hero_name":"Minsitthar","role":"Fighter","specialty":"Initiator/Crowd Control"},
    {"id":"HE075","icon":"https://static.wikia.nocookie.net/mobile-legends/images/4/46/Hero751-icon.png","hero_name":"Kadita","role":"Mage","specialty":"Burst/Charge"},
    {"id":"HE076","icon":"https://static.wikia.nocookie.net/mobile-legends/images/3/34/Hero761-icon.png","hero_name":"Faramis","role":"Support","specialty":"Guard/Charge"},
    {"id":"HE077","icon":"https://static.wikia.nocookie.net/mobile-legends/images/a/a4/Hero771-icon.png","hero_name":"Badang","role":"Fighter","specialty":"Charge/Burst"},
    {"id":"HE078","icon":"https://static.wikia.nocookie.net/mobile-legends/images/c/cd/Hero781-icon.png","hero_name":"Khufra","role":"Tank","specialty":"Initiator/Crowd Control"},
    {"id":"HE079","icon":"https://static.wikia.nocookie.net/mobile-legends/images/7/7c/Hero791-icon.png","hero_name":"Granger","role":"Marksman","specialty":"Burst/Finisher"},
    {"id":"HE080","icon":"https://static.wikia.nocookie.net/mobile-legends/images/f/f1/Hero801-icon.png","hero_name":"Guinevere","role":"Fighter","specialty":"Burst/Magic Damage"},
    {"id":"HE081","icon":"https://static.wikia.nocookie.net/mobile-legends/images/8/88/Hero811-icon.png","hero_name":"Esmeralda","role":"Tank","specialty":"Regen/Mixed Damage"},
    {"id":"HE082","icon":"https://static.wikia.nocookie.net/mobile-legends/images/a/ab/Hero821-icon.png","hero_name":"Terizla","role":"Fighter","specialty":"Burst/Crowd Control"},
    {"id":"HE083","icon":"https://static.wikia.nocookie.net/mobile-legends/images/7/7a/Hero831-icon.png","hero_name":"X.Borg","role":"Fighter","specialty":"Regen/Burst"},
    {"id":"HE084","icon":"https://static.wikia.nocookie.net/mobile-legends/images/c/ca/Hero841-icon.png","hero_name":"Ling","role":"Assassin","specialty":"Chase/Burst"},
    {"id":"HE085","icon":"https://static.wikia.nocookie.net/mobile-legends/images/6/62/Hero851-icon.png","hero_name":"Dyrroth","role":"Fighter","specialty":"Charge/Burst"},
    {"id":"HE086","icon":"https://static.wikia.nocookie.net/mobile-legends/images/a/a4/Hero861-icon.png","hero_name":"Lylia","role":"Mage","specialty":"Push/Damage"},
    {"id":"HE087","icon":"https://static.wikia.nocookie.net/mobile-legends/images/0/09/Hero871-icon.png","hero_name":"Baxia","role":"Tank","specialty":"Support/Damage"},
    {"id":"HE088","icon":"https://static.wikia.nocookie.net/mobile-legends/images/c/c5/Hero881-icon.png","hero_name":"Masha","role":"Fighter","specialty":"Push/Damage"},
    {"id":"HE089","icon":"https://static.wikia.nocookie.net/mobile-legends/images/2/24/Hero891-icon.png","hero_name":"Wanwan","role":"Marksman","specialty":"Finisher/Burst"},
    {"id":"HE090","icon":"https://static.wikia.nocookie.net/mobile-legends/images/4/40/Hero901-icon.png","hero_name":"Silvanna","role":"Fighter","specialty":"Initiator/Magic Damage"},
    {"id":"HE091","icon":"https://static.wikia.nocookie.net/mobile-legends/images/8/85/Hero911-icon.png","hero_name":"Cecilion","role":"Mage","specialty":"Poke/Burst"},
    {"id":"HE092","icon":"https://static.wikia.nocookie.net/mobile-legends/images/2/23/Hero921-icon.png","hero_name":"Carmilla","role":"Support","specialty":"Crowd Control/Damage"},
    {"id":"HE093","icon":"https://static.wikia.nocookie.net/mobile-legends/images/6/6e/Hero931-icon.png","hero_name":"Atlas","role":"Tank","specialty":"Crowd Control/Initiator"},
    {"id":"HE094","icon":"https://static.wikia.nocookie.net/mobile-legends/images/a/ab/Hero941-icon.png","hero_name":"Popol and Kupa","role":"Marksman","specialty":"Push/Burst"},
    {"id":"HE095","icon":"https://static.wikia.nocookie.net/mobile-legends/images/5/53/Hero951-icon.png","hero_name":"Yu Zhong","role":"Fighter","specialty":"Regen/Damage"},
    {"id":"HE096","icon":"https://static.wikia.nocookie.net/mobile-legends/images/f/f0/Hero961-icon.png","hero_name":"Luo Yi","role":"Mage","specialty":"Support/Crowd Control"},
    {"id":"HE097","icon":"https://static.wikia.nocookie.net/mobile-legends/images/4/47/Hero971-icon.png","hero_name":"Benedetta","role":"Assassin","specialty":"Chase/Burst"},
    {"id":"HE098","icon":"https://static.wikia.nocookie.net/mobile-legends/images/d/d2/Hero981-icon.png","hero_name":"Khaleed","role":"Fighter","specialty":"Damage/Regen"},
    {"id":"HE099","icon":"https://static.wikia.nocookie.net/mobile-legends/images/1/1a/Hero991-icon.png","hero_name":"Barats","role":"Tank","specialty":"Damage/Crowd Control"},
    {"id":"HE100","icon":"https://static.wikia.nocookie.net/mobile-legends/images/1/12/Hero1001-icon.png","hero_name":"Brody","role":"Marksman","specialty":"Burst/Finisher"},
    {"id":"HE101","icon":"https://static.wikia.nocookie.net/mobile-legends/images/c/cd/Hero1011-icon.png","hero_name":"Yve","role":"Mage","specialty":"Burst/Poke"},
    {"id":"HE102","icon":"https://static.wikia.nocookie.net/mobile-legends/images/c/cf/Hero1021-icon.png","hero_name":"Mathilda","role":"Support","specialty":"Initiator/Guard"},
    {"id":"HE103","icon":"https://static.wikia.nocookie.net/mobile-legends/images/3/35/Hero1031-icon.png","hero_name":"Paquito","role":"Fighter","specialty":"Chase/Damage"},
    {"id":"HE104","icon":"https://static.wikia.nocookie.net/mobile-legends/images/4/45/Hero1041-icon.png","hero_name":"Gloo","role":"Tank","specialty":"Regen/Control"},
    {"id":"HE105","icon":"https://static.wikia.nocookie.net/mobile-legends/images/a/a9/Hero1051-icon.png","hero_name":"Beatrix","role":"Marksman","specialty":"Finisher/Damage"},
    {"id":"HE106","icon":"https://static.wikia.nocookie.net/mobile-legends/images/8/88/Hero1061-icon.png","hero_name":"Phoveus","role":"Fighter","specialty":"Regen/Damage"},
    {"id":"HE107","icon":"https://static.wikia.nocookie.net/mobile-legends/images/2/25/Hero1071-icon.png","hero_name":"Natan","role":"Marksman","specialty":"Burst/Magic Damage"},
    {"id":"HE108","icon":"https://static.wikia.nocookie.net/mobile-legends/images/b/bf/Hero1081-icon.png","hero_name":"Aulus","role":"Fighter","specialty":"Damage/Crowd Control"},
    {"id":"HE109","icon":"https://static.wikia.nocookie.net/mobile-legends/images/b/bc/Hero1091-icon.png","hero_name":"Aamon","role":"Assassin","specialty":"Chase/Magic Damage"},
    {"id":"HE110","icon":"https://static.wikia.nocookie.net/mobile-legends/images/6/62/Hero1101-icon.png","hero_name":"Valentina","role":"Mage","specialty":"Burst/Finisher"},
    {"id":"HE111","icon":"https://static.wikia.nocookie.net/mobile-legends/images/3/36/Hero1111-icon.png","hero_name":"Edith","role":"Tank","specialty":"Control/Burst"},
    {"id":"HE112","icon":"https://static.wikia.nocookie.net/mobile-legends/images/2/20/Hero1121-icon.png","hero_name":"Floryn","role":"Support","specialty":"Poke/Guard"},
    {"id":"HE113","icon":"https://static.wikia.nocookie.net/mobile-legends/images/b/b5/Hero1131-icon.png","hero_name":"Yin","role":"Fighter","specialty":"Burst/Control"},
    {"id":"HE114","icon":"https://static.wikia.nocookie.net/mobile-legends/images/0/09/Hero1141-icon.png","hero_name":"Melissa","role":"Marksman","specialty":"Finisher/Damage"},
    {"id":"HE115","icon":"https://static.wikia.nocookie.net/mobile-legends/images/8/80/Hero1151-icon.png","hero_name":"Xavier","role":"Mage","specialty":"Damage/Guard"},
    {"id":"HE116","icon":"https://static.wikia.nocookie.net/mobile-legends/images/c/c2/Hero1161-icon.png","hero_name":"Julian","role":"Fighter","specialty":"Chase/Magic Damage"},
    {"id":"HE117","icon":"https://static.wikia.nocookie.net/mobile-legends/images/f/f4/Hero1171-icon.png","hero_name":"Fredrinn","role":"Fighter","specialty":"Damage/Chase"},
    {"id":"HE118","icon":"https://static.wikia.nocookie.net/mobile-legends/images/c/c1/Hero1181-icon.png","hero_name":"Joy","role":"Assassin","specialty":"Chase/Damage"},
    {"id":"HE119","icon":"https://static.wikia.nocookie.net/mobile-legends/images/a/a1/Hero1191-icon.png","hero_name":"Novaria","role":"Mage","specialty":"Burst/Poke"},
    {"id":"HE120","icon":"https://static.wikia.nocookie.net/mobile-legends/images/2/22/Hero1201-icon.png","hero_name":"Arlott","role":"Fighter","specialty":"Charge/Burst"},
    {"id":"HE121","icon":"https://static.wikia.nocookie.net/mobile-legends/images/a/a2/Hero1211-icon.png","hero_name":"Ixia","role":"Marksman","specialty":"Finisher/Damage"},
    {"id":"HE122","icon":"https://static.wikia.nocookie.net/mobile-legends/images/e/e1/Hero1221-icon.png","hero_name":"Nolan","role":"Assassin","specialty":"Chase/Burst"},
    {"id":"HE123","icon":"https://static.wikia.nocookie.net/mobile-legends/images/6/65/Hero1231-icon.png","hero_name":"Cici","role":"Fighter","specialty":"Damage/Regen"},
    {"id":"HE124","icon":"https://static.wikia.nocookie.net/mobile-legends/images/9/94/Hero1241-icon.png","hero_name":"Chip","role":"Support","specialty":"Support/Crowd Control"},
    {"id":"HE125","icon":"https://static.wikia.nocookie.net/mobile-legends/images/0/05/Hero1251-icon.png","hero_name":"Zhuxin","role":"Mage","specialty":"Damage/Crowd Control"},
    {"id":"HE126","icon":"https://static.wikia.nocookie.net/mobile-legends/images/c/c4/Hero1261-icon.png","hero_name":"Suyou","role":"Assassin","specialty":"Chase/Burst"}
  ];

  // Build the base hero list
  const heroes = cachedData.map((hero: any) => {
    const rawRole = hero.role.split('/')[0].trim();
    const role = ['Tank', 'Fighter', 'Assassin', 'Mage', 'Marksman', 'Support'].includes(rawRole)
      ? rawRole : 'Fighter';
    return {
      id: hero.id.toLowerCase(),
      name: hero.hero_name.toUpperCase(),
      role,
      imageUrl: hero.icon,
      metaTier: 'A' as const,
      winRate: 50.0,
      powerSpikes: calculatePowerSpikes(hero.hero_name, role),
      strengths: [hero.specialty || 'Versatile'],
      weaknesses: ['Unknown'],
      counters: [] as string[],
    };
  });

  // Enrich each hero with live stats from the API
  console.log(`📡 Fetching live stats for ${heroes.length} heroes (this takes ~1 min)...\n`);
  let enriched = 0, failed = 0;

  for (const hero of heroes) {
    process.stdout.write(`  [${String(enriched + failed + 1).padStart(3, '0')}/${heroes.length}] ${hero.name.padEnd(22, '.')} `);
    try {
      const stats = await fetchHeroStats(hero.name);
      hero.winRate = stats.winRate;
      hero.counters = stats.counters;
      console.log(`✅  WR: ${String(stats.winRate).padStart(5, ' ')}%  Counters: [${stats.counters.join(', ')}]`);
      enriched++;
    } catch {
      console.log('⚠️  failed (using defaults)');
      failed++;
    }
    await sleep(DELAY_MS);
  }

  // Write the enriched JSON
  const dataDir = path.join(process.cwd(), 'src', 'data');
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(path.join(dataDir, 'heroes.json'), JSON.stringify(heroes, null, 2));

  console.log(`\n✅ Seeding complete! ${enriched} enriched, ${failed} used defaults.`);
  console.log(`📁 Saved to src/data/heroes.json`);
  console.log(`\n🔥 All stats are now baked into the static file — no runtime API calls needed!`);
}

seedHeroes();
