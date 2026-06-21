import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export type GameStatus = 'idle' | 'playing' | 'paused' | 'finished';
export type ShotPosition = 'freeThrow' | 'midRange' | 'threePoint';

export interface ShotRecord {
  position: ShotPosition;
  made: boolean;
  points: number;
  angle: number;
  power: number;
  comboCount: number;
}

export interface PositionConfig {
  name: string;
  distance: number;
  points: number;
  x: number;
}

export const useGameStore = defineStore('game', () => {
  const gameStatus = ref<GameStatus>('idle');
  const currentRound = ref(1);
  const shotsRemaining = ref(10);
  const totalShots = ref(10);

  const currentPosition = ref<ShotPosition>('freeThrow');
  const angle = ref(45);
  const power = ref(0);
  const isCharging = ref(false);

  const score = ref(0);
  const combo = ref(0);
  const maxCombo = ref(0);
  const madeShots = ref(0);

  const shotHistory = ref<ShotRecord[]>([]);

  const showFlash = ref(false);
  const lastShotMade = ref<boolean | null>(null);

  const positions: Record<ShotPosition, PositionConfig> = {
    freeThrow: { name: '罚球', distance: 4.6, points: 1, x: 220 },
    midRange: { name: '中投', distance: 6.5, points: 2, x: 160 },
    threePoint: { name: '三分', distance: 8.0, points: 3, x: 100 },
  };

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

  function startGame() {
    gameStatus.value = 'playing';
    currentRound.value = 1;
    shotsRemaining.value = 10;
    score.value = 0;
    combo.value = 0;
    maxCombo.value = 0;
    madeShots.value = 0;
    shotHistory.value = [];
    angle.value = 45;
    power.value = 0;
    isCharging.value = false;
    lastShotMade.value = null;
  }

  function setPosition(pos: ShotPosition) {
    if (gameStatus.value !== 'playing' || isCharging.value) return;
    currentPosition.value = pos;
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

  function processShotResult(made: boolean) {
    const positionData = positions[currentPosition.value];
    lastShotMade.value = made;

    if (made) {
      combo.value++;
      maxCombo.value = Math.max(maxCombo.value, combo.value);
      madeShots.value++;

      const comboBonus = Math.floor(combo.value / 3);
      const points = positionData.points + comboBonus;
      score.value += points;

      shotHistory.value.push({
        position: currentPosition.value,
        made: true,
        points,
        angle: angle.value,
        power: power.value,
        comboCount: combo.value,
      });

      showFlash.value = true;
      setTimeout(() => {
        showFlash.value = false;
      }, 300);
    } else {
      combo.value = 0;
      shotHistory.value.push({
        position: currentPosition.value,
        made: false,
        points: 0,
        angle: angle.value,
        power: power.value,
        comboCount: 0,
      });
    }

    shotsRemaining.value--;
    power.value = 0;

    if (shotsRemaining.value <= 0) {
      finishGame();
    }
  }

  function finishGame() {
    gameStatus.value = 'finished';
  }

  function resetForNextShot() {
    power.value = 0;
    isCharging.value = false;
  }

  return {
    gameStatus,
    currentRound,
    shotsRemaining,
    totalShots,
    currentPosition,
    angle,
    power,
    isCharging,
    score,
    combo,
    maxCombo,
    madeShots,
    shotHistory,
    positions,
    hitRate,
    positionStats,
    showFlash,
    lastShotMade,
    startGame,
    setPosition,
    setAngle,
    startCharging,
    stopCharging,
    setPower,
    processShotResult,
    finishGame,
    resetForNextShot,
  };
});
