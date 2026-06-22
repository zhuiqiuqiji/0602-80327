import type { GameMode, ShotPosition, ShotRecord } from '@/stores/gameStore';

export interface GameSession {
  id: string;
  timestamp: number;
  mode: GameMode;
  totalShots: number;
  totalMade: number;
  totalScore: number;
  playTime: number;
  positionStats: Record<ShotPosition, {
    made: number;
    total: number;
    points: number;
    avgAngle: number;
    avgPower: number;
  }>;
  shotHistory: ShotRecord[];
}

export interface CareerStats {
  totalShots: number;
  totalMade: number;
  totalScore: number;
  totalPlayTime: number;

  positionStats: Record<ShotPosition, {
    made: number;
    total: number;
    points: number;
    avgAngle: number;
    avgPower: number;
  }>;

  recentSessions: GameSession[];

  skillRatings: {
    angleControl: number;
    powerControl: number;
    consistency: number;
    threePoint: number;
    midRange: number;
    freeThrow: number;
  };

  achievements: string[];
}

const STORAGE_KEY = 'basketball_career_stats';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function getDefaultCareerStats(): CareerStats {
  return {
    totalShots: 0,
    totalMade: 0,
    totalScore: 0,
    totalPlayTime: 0,

    positionStats: {
      freeThrow: { made: 0, total: 0, points: 0, avgAngle: 45, avgPower: 50 },
      midRange: { made: 0, total: 0, points: 0, avgAngle: 45, avgPower: 50 },
      threePoint: { made: 0, total: 0, points: 0, avgAngle: 45, avgPower: 50 },
    },

    recentSessions: [],

    skillRatings: {
      angleControl: 50,
      powerControl: 50,
      consistency: 50,
      threePoint: 50,
      midRange: 50,
      freeThrow: 50,
    },

    achievements: [],
  };
}

export function loadCareerStats(): CareerStats {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to load career stats:', e);
  }
  return getDefaultCareerStats();
}

export function getCareerStats(): CareerStats {
  return loadCareerStats();
}

export function saveCareerStats(stats: CareerStats): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch (e) {
    console.error('Failed to save career stats:', e);
  }
}

export function saveGameSession(session: GameSession): void {
  const stats = loadCareerStats();
  stats.recentSessions.unshift(session);
  if (stats.recentSessions.length > 20) {
    stats.recentSessions.pop();
  }
  saveCareerStats(stats);
}

export function updateCareerStats(session: GameSession): CareerStats {
  const stats = loadCareerStats();

  stats.totalShots += session.totalShots;
  stats.totalMade += session.totalMade;
  stats.totalScore += session.totalScore;
  stats.totalPlayTime += session.playTime;

  (Object.keys(session.positionStats) as ShotPosition[]).forEach((pos) => {
    const sessionPos = session.positionStats[pos];
    const careerPos = stats.positionStats[pos];
    
    careerPos.total += sessionPos.total;
    careerPos.made += sessionPos.made;
    careerPos.points += sessionPos.points;
    
    if (careerPos.total > 0) {
      const totalAngle = careerPos.avgAngle * (careerPos.total - sessionPos.total) + sessionPos.avgAngle * sessionPos.total;
      const totalPower = careerPos.avgPower * (careerPos.total - sessionPos.total) + sessionPos.avgPower * sessionPos.total;
      careerPos.avgAngle = Math.round((totalAngle / careerPos.total) * 10) / 10;
      careerPos.avgPower = Math.round((totalPower / careerPos.total) * 10) / 10;
    }
  });

  updateSkillRatings(stats);
  checkAchievements(stats, session);
  saveCareerStats(stats);

  return stats;
}

export function updateSkillRatings(stats: CareerStats): void {
  const recent = stats.recentSessions.slice(0, 5);

  if (recent.length > 0) {
    const allAngles = recent.flatMap(s => s.shotHistory.map(sh => sh.angle));
    const allPowers = recent.flatMap(s => s.shotHistory.map(sh => sh.power));
    
    if (allAngles.length > 0) {
      const angleVariance = calculateVariance(allAngles);
      stats.skillRatings.angleControl = Math.max(30, Math.min(100, 100 - angleVariance * 2));
    }
    
    if (allPowers.length > 0) {
      const powerVariance = calculateVariance(allPowers);
      stats.skillRatings.powerControl = Math.max(30, Math.min(100, 100 - powerVariance * 1.5));
    }

    const hitRates = recent.map(s => s.totalShots > 0 ? (s.totalMade / s.totalShots) * 100 : 0);
    const hitRateVariance = calculateVariance(hitRates);
    stats.skillRatings.consistency = Math.max(30, Math.min(100, 100 - hitRateVariance));
  }

  stats.skillRatings.threePoint = stats.positionStats.threePoint.total > 10
    ? Math.round((stats.positionStats.threePoint.made / stats.positionStats.threePoint.total) * 100)
    : 50;
  stats.skillRatings.midRange = stats.positionStats.midRange.total > 10
    ? Math.round((stats.positionStats.midRange.made / stats.positionStats.midRange.total) * 100)
    : 50;
  stats.skillRatings.freeThrow = stats.positionStats.freeThrow.total > 10
    ? Math.round((stats.positionStats.freeThrow.made / stats.positionStats.freeThrow.total) * 100)
    : 50;
}

function calculateVariance(values: number[]): number {
  if (values.length < 2) return 20;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
  return Math.sqrt(squaredDiffs.reduce((a, b) => a + b, 0) / values.length);
}

export function checkAchievements(stats: CareerStats, session: GameSession): void {
  const newAchievements: string[] = [];

  if (stats.totalShots >= 1 && !stats.achievements.includes('first_shot')) {
    newAchievements.push('first_shot');
  }

  const maxCombo = Math.max(...session.shotHistory.map(s => s.comboCount), 0);
  if (maxCombo >= 5 && !stats.achievements.includes('combo_5')) {
    newAchievements.push('combo_5');
  }
  if (maxCombo >= 10 && !stats.achievements.includes('combo_10')) {
    newAchievements.push('combo_10');
  }

  const swishCount = stats.recentSessions.reduce((acc, s) => 
    acc + s.shotHistory.filter(sh => sh.isSwish).length, 0
  );
  if (swishCount >= 10 && !stats.achievements.includes('swish_master')) {
    newAchievements.push('swish_master');
  }

  if (stats.positionStats.threePoint.made >= 100 && !stats.achievements.includes('three_point_king')) {
    newAchievements.push('three_point_king');
  }

  if (stats.positionStats.freeThrow.total >= 50 && 
      (stats.positionStats.freeThrow.made / stats.positionStats.freeThrow.total) >= 0.9 && 
      !stats.achievements.includes('perfect_free_throw')) {
    newAchievements.push('perfect_free_throw');
  }

  if (stats.totalPlayTime >= 3600 && !stats.achievements.includes('marathon')) {
    newAchievements.push('marathon');
  }

  if (session.mode === 'threePoint' && session.totalScore >= 20 && !stats.achievements.includes('champion')) {
    newAchievements.push('champion');
  }

  if (newAchievements.length > 0) {
    stats.achievements.push(...newAchievements);
  }
}

export function clearCareerStats(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function clearAllData(): void {
  clearCareerStats();
}
