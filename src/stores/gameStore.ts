import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export type GameStatus = 'idle' | 'playing' | 'paused' | 'finished';
export type ShotPosition = 'freeThrow' | 'midRange' | 'threePoint';
export type GameMode = 'quick' | 'fixed' | 'moving' | 'pressure' | 'threePoint';

export interface ShotRecord {
  id: string;
  timestamp: number;
  position: ShotPosition;
  made: boolean;
  points: number;
  angle: number;
  power: number;
  spin: number;
  comboCount: number;
  isSwish: boolean;
  isBankShot: boolean;
  hitRim: boolean;
  shotRating: number;
  aiFeedback: string;
}

export interface PositionConfig {
  name: string;
  distance: number;
  points: number;
  x: number;
  icon: string;
}

export interface IdealParams {
  minAngle: number;
  maxAngle: number;
  idealAngle: number;
  minPower: number;
  maxPower: number;
  idealPower: number;
  idealSpin: number;
}

export interface ThreePointSpot {
  x: number;
  name: string;
  isMoneyBall: boolean;
}

export const THREE_POINT_SPOTS: ThreePointSpot[] = [
  { x: 80, name: '左侧底角', isMoneyBall: false },
  { x: 110, name: '左侧45度', isMoneyBall: false },
  { x: 160, name: '弧顶', isMoneyBall: true },
  { x: 210, name: '右侧45度', isMoneyBall: false },
  { x: 240, name: '右侧底角', isMoneyBall: false },
];

export const IDEAL_PARAMS: Record<ShotPosition, IdealParams> = {
  freeThrow: {
    minAngle: 40,
    maxAngle: 55,
    idealAngle: 48,
    minPower: 40,
    maxPower: 55,
    idealPower: 48,
    idealSpin: 8,
  },
  midRange: {
    minAngle: 42,
    maxAngle: 58,
    idealAngle: 50,
    minPower: 55,
    maxPower: 70,
    idealPower: 62,
    idealSpin: 9,
  },
  threePoint: {
    minAngle: 45,
    maxAngle: 60,
    idealAngle: 52,
    minPower: 70,
    maxPower: 85,
    idealPower: 78,
    idealSpin: 10,
  },
};

export const MODE_CONFIG: Record<GameMode, {
  name: string;
  description: string;
  icon: string;
  totalShots: number;
  hasTimer: boolean;
  timeLimit?: number;
  timePerShot?: number;
  tags: string[];
  color: string;
}> = {
  quick: {
    name: '快速训练',
    description: '自由选择投篮位置，适合热身和基础练习',
    icon: '⚡',
    totalShots: 15,
    hasTimer: false,
    tags: ['热身', '基础'],
    color: 'from-yellow-500 to-orange-500',
  },
  fixed: {
    name: '定点投篮',
    description: '固定位置完成规定次数，训练肌肉记忆',
    icon: '🎯',
    totalShots: 30,
    hasTimer: false,
    tags: ['稳定性', '肌肉记忆'],
    color: 'from-blue-500 to-cyan-500',
  },
  moving: {
    name: '移动投篮',
    description: '每次进球后切换位置，模拟比赛场景',
    icon: '🏃',
    totalShots: 15,
    hasTimer: false,
    tags: ['节奏', '适应力'],
    color: 'from-green-500 to-emerald-500',
  },
  pressure: {
    name: '压力投篮',
    description: '60秒内尽可能多进球，训练心理素质',
    icon: '⏰',
    totalShots: 999,
    hasTimer: true,
    timeLimit: 60,
    tags: ['心理素质', '速度'],
    color: 'from-red-500 to-rose-500',
  },
  threePoint: {
    name: 'NBA三分大赛',
    description: '5个投篮点，每点5球，花球2分，60秒',
    icon: '🏆',
    totalShots: 25,
    hasTimer: true,
    timeLimit: 60,
    tags: ['挑战', '全明星'],
    color: 'from-purple-500 to-indigo-500',
  },
};

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export const useGameStore = defineStore('game', () => {
  const gameStatus = ref<GameStatus>('idle');
  const currentMode = ref<GameMode>('quick');
  const currentRound = ref(1);
  const shotsRemaining = ref(10);
  const totalShots = ref(10);
  const gameStartTime = ref(0);

  const currentPosition = ref<ShotPosition>('freeThrow');
  const angle = ref(45);
  const power = ref(0);
  const isCharging = ref(false);

  const score = ref(0);
  const combo = ref(0);
  const maxCombo = ref(0);
  const madeShots = ref(0);
  const consecutiveMisses = ref(0);

  const shotHistory = ref<ShotRecord[]>([]);

  const showFlash = ref(false);
  const lastShotMade = ref<boolean | null>(null);
  const lastShotAnalysis = ref<{
    angleScore: number;
    powerScore: number;
    spinScore: number;
    overallScore: number;
  } | null>(null);

  const timeRemaining = ref(0);
  const timerInterval = ref<number | null>(null);

  const currentThreePointSpot = ref(0);
  const shotsAtCurrentSpot = ref(0);

  const positions: Record<ShotPosition, PositionConfig> = {
    freeThrow: { name: '罚球', distance: 4.6, points: 1, x: 220, icon: '🎯' },
    midRange: { name: '中投', distance: 6.5, points: 2, x: 160, icon: '🏀' },
    threePoint: { name: '三分', distance: 8.0, points: 3, x: 100, icon: '🌟' },
  };

  const timeLeft = computed(() => timeRemaining.value);
  const currentShots = computed(() => shotHistory.value.length);

  const hitRate = computed(() => {
    const total = shotHistory.value.length;
    if (total === 0) return 0;
    return Math.round((madeShots.value / total) * 100);
  });

  const positionStats = computed(() => {
    const stats: Record<ShotPosition, { made: number; total: number; points: number }> = {
      freeThrow: { made: 0, total: 0, points: 0 },
      midRange: { made: 0, total: 0, points: 0 },
      threePoint: { made: 0, total: 0, points: 0 },
    };

    shotHistory.value.forEach(shot => {
      stats[shot.position].total++;
      stats[shot.position].points += shot.points;
      if (shot.made) {
        stats[shot.position].made++;
      }
    });

    return stats;
  });

  const isMoneyBallCurrent = computed(() => {
    if (currentMode.value !== 'threePoint') return false;
    const spot = THREE_POINT_SPOTS[currentThreePointSpot.value];
    return spot.isMoneyBall && shotsAtCurrentSpot.value === 4;
  });

  const idealParams = computed(() => IDEAL_PARAMS[currentPosition.value]);

  function startGame(mode: GameMode = 'quick') {
    const config = MODE_CONFIG[mode];

    gameStatus.value = 'playing';
    currentMode.value = mode;
    currentRound.value = 1;
    shotsRemaining.value = config.totalShots;
    totalShots.value = config.totalShots;
    score.value = 0;
    combo.value = 0;
    maxCombo.value = 0;
    madeShots.value = 0;
    consecutiveMisses.value = 0;
    shotHistory.value = [];
    angle.value = 45;
    power.value = 0;
    isCharging.value = false;
    lastShotMade.value = null;
    lastShotAnalysis.value = null;
    gameStartTime.value = Date.now();

    currentThreePointSpot.value = 0;
    shotsAtCurrentSpot.value = 0;

    if (config.hasTimer) {
      if (mode === 'threePoint' && config.timeLimit) {
        timeRemaining.value = config.timeLimit;
        startTotalTimer();
      } else if (config.timePerShot) {
        timeRemaining.value = config.timePerShot;
        startPerShotTimer();
      }
    } else {
      timeRemaining.value = 0;
    }

    if (mode === 'threePoint') {
      currentPosition.value = 'threePoint';
      const spot = THREE_POINT_SPOTS[currentThreePointSpot.value];
      positions.threePoint.x = spot.x;
    }
  }

  function startPerShotTimer() {
    if (timerInterval.value) {
      clearInterval(timerInterval.value);
    }

    timerInterval.value = window.setInterval(() => {
      timeRemaining.value--;
      if (timeRemaining.value <= 0) {
        clearInterval(timerInterval.value!);
        if (!isCharging.value && !shotHistory.value[shotHistory.value.length - 1]?.made) {
          processShotResult(false, 8, false, false, false);
        }
      }
    }, 1000);
  }

  function startTotalTimer() {
    if (timerInterval.value) {
      clearInterval(timerInterval.value);
    }

    timerInterval.value = window.setInterval(() => {
      timeRemaining.value--;
      if (timeRemaining.value <= 0) {
        clearInterval(timerInterval.value!);
        finishGame();
      }
    }, 1000);
  }

  function resetPerShotTimer() {
    const config = MODE_CONFIG[currentMode.value];
    if (config.hasTimer && config.timePerShot) {
      timeRemaining.value = config.timePerShot;
      startPerShotTimer();
    }
  }

  function setPosition(pos: ShotPosition) {
    if (gameStatus.value !== 'playing' || isCharging.value) return;
    if (currentMode.value === 'fixed' && shotHistory.value.length > 0) return;
    if (currentMode.value === 'threePoint') return;

    currentPosition.value = pos;
  }

  function moveToNextThreePointSpot() {
    if (currentMode.value !== 'threePoint') return;

    shotsAtCurrentSpot.value++;

    if (shotsAtCurrentSpot.value >= 5) {
      currentThreePointSpot.value++;
      shotsAtCurrentSpot.value = 0;

      if (currentThreePointSpot.value >= THREE_POINT_SPOTS.length) {
        finishGame();
        return;
      }

      const spot = THREE_POINT_SPOTS[currentThreePointSpot.value];
      positions.threePoint.x = spot.x;
    }
  }

  function setAngle(newAngle: number) {
    if (gameStatus.value !== 'playing') return;
    angle.value = Math.max(0, Math.min(90, newAngle));
  }

  function startCharging() {
    if (gameStatus.value !== 'playing' || isCharging.value) return;
    isCharging.value = true;
  }

  function stopCharging() {
    isCharging.value = false;
  }

  function setPower(newPower: number) {
    power.value = Math.max(0, Math.min(100, newPower));
  }

  function processShotResult(
    made: boolean,
    spin: number,
    isSwish: boolean,
    isBankShot: boolean,
    hitRim: boolean,
    analysis?: {
      angleScore: number;
      powerScore: number;
      spinScore: number;
      overallScore: number;
    },
    aiFeedback: string = ''
  ) {
    lastShotMade.value = made;
    lastShotAnalysis.value = analysis || null;

    let points = 0;

    if (made) {
      combo.value++;
      maxCombo.value = Math.max(maxCombo.value, combo.value);
      madeShots.value++;
      consecutiveMisses.value = 0;

      let basePoints = positions[currentPosition.value].points;

      if (currentMode.value === 'threePoint') {
        if (isMoneyBallCurrent.value) {
          basePoints = 2;
        } else {
          basePoints = 1;
        }
      }

      const comboBonus = Math.floor(combo.value / 3);
      const swishBonus = isSwish ? 1 : 0;
      points = basePoints + comboBonus + swishBonus;
      score.value += points;

      showFlash.value = true;
      setTimeout(() => {
        showFlash.value = false;
      }, 300);
    } else {
      combo.value = 0;
      consecutiveMisses.value++;

      if (currentMode.value === 'pressure' && consecutiveMisses.value >= 3) {
        score.value = Math.max(0, score.value - 1);
      }
    }

    shotHistory.value.push({
      id: generateId(),
      timestamp: Date.now(),
      position: currentPosition.value,
      made,
      points,
      angle: angle.value,
      power: power.value,
      spin,
      comboCount: combo.value,
      isSwish,
      isBankShot,
      hitRim,
      shotRating: analysis?.overallScore || 0,
      aiFeedback,
    });

    shotsRemaining.value--;
    power.value = 0;

    if (currentMode.value === 'threePoint') {
      moveToNextThreePointSpot();
    } else if (currentMode.value === 'moving' && shotsRemaining.value > 0) {
      const positionsList: ShotPosition[] = ['freeThrow', 'midRange', 'threePoint'];
      currentPosition.value = positionsList[Math.floor(Math.random() * positionsList.length)];
    }

    if (currentMode.value === 'pressure') {
      resetPerShotTimer();
    }

    if (shotsRemaining.value <= 0 && currentMode.value !== 'threePoint') {
      finishGame();
    }
  }

  function finishGame() {
    gameStatus.value = 'finished';

    if (timerInterval.value) {
      clearInterval(timerInterval.value);
      timerInterval.value = null;
    }
  }

  function resetForNextShot() {
    power.value = 0;
    isCharging.value = false;
  }

  function quitGame() {
    gameStatus.value = 'idle';

    if (timerInterval.value) {
      clearInterval(timerInterval.value);
      timerInterval.value = null;
    }
  }

  function setGameMode(mode: GameMode) {
    currentMode.value = mode;
  }

  function resetGame() {
    gameStatus.value = 'idle';
    currentRound.value = 1;
    shotsRemaining.value = 0;
    totalShots.value = 0;
    score.value = 0;
    combo.value = 0;
    maxCombo.value = 0;
    madeShots.value = 0;
    consecutiveMisses.value = 0;
    shotHistory.value = [];
    angle.value = 45;
    power.value = 0;
    isCharging.value = false;
    lastShotMade.value = null;
    lastShotAnalysis.value = null;
    timeRemaining.value = 0;
    currentThreePointSpot.value = 0;
    shotsAtCurrentSpot.value = 0;

    if (timerInterval.value) {
      clearInterval(timerInterval.value);
      timerInterval.value = null;
    }
  }

  function setCurrentPosition(pos: ShotPosition) {
    setPosition(pos);
  }

  function incrementThreePointProgress() {
    moveToNextThreePointSpot();
  }

  function setTimeLeft(time: number) {
    timeRemaining.value = time;
  }

  function decrementTime() {
    if (timeRemaining.value > 0) {
      timeRemaining.value--;
    }
    if (timeRemaining.value <= 0) {
      finishGame();
    }
  }

  return {
    gameStatus,
    currentMode,
    currentRound,
    shotsRemaining,
    totalShots,
    gameStartTime,
    currentPosition,
    angle,
    power,
    isCharging,
    score,
    combo,
    maxCombo,
    madeShots,
    consecutiveMisses,
    shotHistory,
    showFlash,
    lastShotMade,
    lastShotAnalysis,
    timeRemaining,
    timeLeft,
    currentShots,
    currentThreePointSpot,
    shotsAtCurrentSpot,
    positions,
    hitRate,
    positionStats,
    isMoneyBallCurrent,
    idealParams,
    startGame,
    setPosition,
    setCurrentPosition,
    setAngle,
    startCharging,
    stopCharging,
    setPower,
    processShotResult,
    finishGame,
    resetForNextShot,
    quitGame,
    setGameMode,
    resetGame,
    incrementThreePointProgress,
    setTimeLeft,
    decrementTime,
  };
});
