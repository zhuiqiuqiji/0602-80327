<script setup lang="ts">import { ref, onMounted, onUnmounted, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useGameStore, MODE_CONFIG } from '@/stores/gameStore';
import { useShotAnalysis } from '@/composables/useShotAnalysis';
import { useAICoach } from '@/composables/useAICoach';
import { saveGameSession, updateCareerStats } from '@/utils/storage';
import GameCanvas from '@/components/GameCanvas.vue';
import PowerBar from '@/components/PowerBar.vue';
import AngleIndicator from '@/components/AngleIndicator.vue';
import ScoreBoard from '@/components/ScoreBoard.vue';
import GameResult from '@/components/GameResult.vue';
import ShotAnalysis from '@/components/ShotAnalysis.vue';
import AICoach from '@/components/AICoach.vue';
import CountdownTimer from '@/components/CountdownTimer.vue';
import ThreePointContest from '@/components/ThreePointContest.vue';
import { useIntervalFn } from '@vueuse/core';

const router = useRouter();
const gameStore = useGameStore();
const { analyzeShot } = useShotAnalysis();
const { generateFeedback } = useAICoach();

const showAnalysis = ref(false);
const showGameResult = ref(false);
const startTime = ref<number>(Date.now());

const currentModeConfig = computed(() => MODE_CONFIG[gameStore.currentMode]);

const hasTimer = computed(() => currentModeConfig.value.timeLimit !== undefined);

const aiFeedbackData = ref({
  suggestions: [] as string[],
  encouragement: '准备好投篮！调整好你的姿势，瞄准篮筐！',
  trainingRecommendation: '先进行几次热身投篮，找到节奏。',
  emoji: '🏀',
});

const lastShotData = ref({
  angle: 0,
  power: 0,
  spin: 0,
  angleScore: 0,
  powerScore: 0,
  spinScore: 0,
  overallScore: 0,
  isSwish: false,
  isBankShot: false,
  made: false,
});

const { pause, resume, isActive } = useIntervalFn(() => {
  if (gameStore.timeLeft > 0) {
    gameStore.decrementTime();
  } else {
    pause();
    endGame();
  }
}, 1000, { immediate: false });

function handleShotComplete(data: any) {
  const shotAnalysis = analyzeShot(
    gameStore.angle,
    gameStore.power,
    data.spin,
    gameStore.currentPosition,
    data.made,
    data.isSwish,
    data.isBankShot
  );

  const feedback = generateFeedback(
    shotAnalysis,
    gameStore.currentPosition,
    data.made,
    gameStore.combo
  );

  lastShotData.value = {
    angle: gameStore.angle,
    power: gameStore.power,
    spin: data.spin,
    angleScore: shotAnalysis.angleScore,
    powerScore: shotAnalysis.powerScore,
    spinScore: shotAnalysis.spinScore,
    overallScore: shotAnalysis.overallScore,
    isSwish: data.isSwish,
    isBankShot: data.isBankShot,
    made: data.made,
  };

  aiFeedbackData.value = feedback;
  showAnalysis.value = true;

  gameStore.processShotResult(
    data.made,
    data.spin,
    data.isSwish,
    data.isBankShot,
    data.hitRim,
    data.analysis,
    data.aiFeedback
  );

  if (gameStore.currentMode === 'moving' && data.made) {
    const positions: ('freeThrow' | 'midRange' | 'threePoint')[] = ['freeThrow', 'midRange', 'threePoint'];
    const currentIdx = positions.indexOf(gameStore.currentPosition);
    const nextIdx = (currentIdx + 1) % positions.length;
    gameStore.setCurrentPosition(positions[nextIdx]);
  }

  if (gameStore.currentMode === 'threePoint') {
    gameStore.incrementThreePointProgress();
  }

  if (gameStore.currentShots >= currentModeConfig.value.totalShots) {
    setTimeout(() => {
      endGame();
    }, 1000);
  }

  setTimeout(() => {
    showAnalysis.value = false;
  }, 2500);
}

function endGame() {
  pause();
  
  const playTime = Math.round((Date.now() - startTime.value) / 1000);
  
  const session = {
    id: Date.now().toString(),
    timestamp: Date.now(),
    mode: gameStore.currentMode,
    totalShots: gameStore.currentShots,
    totalMade: gameStore.madeShots,
    totalScore: gameStore.score,
    playTime,
    positionStats: {
      freeThrow: { made: 0, total: 0, points: 0, avgAngle: 0, avgPower: 0 },
      midRange: { made: 0, total: 0, points: 0, avgAngle: 0, avgPower: 0 },
      threePoint: { made: 0, total: 0, points: 0, avgAngle: 0, avgPower: 0 },
    },
    shotHistory: gameStore.shotHistory,
  };

  gameStore.shotHistory.forEach(shot => {
    const pos = shot.position;
    session.positionStats[pos].total++;
    if (shot.made) {
      session.positionStats[pos].made++;
      session.positionStats[pos].points += shot.points;
    }
    session.positionStats[pos].avgAngle += shot.angle;
    session.positionStats[pos].avgPower += shot.power;
  });

  Object.keys(session.positionStats).forEach(pos => {
    const key = pos as keyof typeof session.positionStats;
    const stats = session.positionStats[key];
    if (stats.total > 0) {
      stats.avgAngle = Math.round(stats.avgAngle / stats.total * 10) / 10;
      stats.avgPower = Math.round(stats.avgPower / stats.total * 10) / 10;
    }
  });

  saveGameSession(session);
  updateCareerStats(session);
  
  showGameResult.value = true;
}

function goBack() {
  router.push('/');
}

function restartGame() {
  showGameResult.value = false;
  showAnalysis.value = false;
  startTime.value = Date.now();
  
  if (hasTimer.value) {
    gameStore.resetGame();
    gameStore.setTimeLeft(currentModeConfig.value.timeLimit!);
    resume();
  } else {
    gameStore.resetGame();
  }
}

watch(() => gameStore.gameStatus, (status) => {
  if (status === 'playing' && hasTimer.value && !isActive.value) {
    resume();
  }
});

onMounted(() => {
  startTime.value = Date.now();
  
  if (hasTimer.value) {
    gameStore.setTimeLeft(currentModeConfig.value.timeLimit!);
  }
  
  gameStore.startGame();
});

onUnmounted(() => {
  pause();
});
</script>

<template>
  <div class="min-h-screen bg-dark-bg text-white">
    <header class="bg-dark-card/80 backdrop-blur border-b border-white/10 sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button
            @click="goBack"
            class="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors"
          >
            ←
          </button>
          <div>
            <h1 class="text-xl font-bold">{{ currentModeConfig.name }}</h1>
            <p class="text-gray-400 text-xs">{{ currentModeConfig.description }}</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <ScoreBoard />
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 py-6">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-6">
          <GameCanvas @shot-complete="handleShotComplete" />

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <PowerBar />
            <AngleIndicator />
          </div>

          <div v-if="gameStore.currentMode !== 'threePoint'" class="bg-dark-card/50 rounded-xl p-4 border border-white/10">
            <h4 class="text-sm font-bold text-gray-400 mb-3">选择投篮位置</h4>
            <div class="flex gap-3">
              <button
                v-for="(pos, key) in gameStore.positions"
                :key="key"
                @click="gameStore.setCurrentPosition(key as any)"
                class="flex-1 py-3 px-4 rounded-xl font-bold transition-all duration-200"
                :class="[
                  gameStore.currentPosition === key
                    ? 'bg-gradient-to-r from-basketball-orange to-orange-600 text-white shadow-lg'
                    : 'bg-white/5 text-gray-300 hover:bg-white/10',
                ]"
              >
                <div class="text-lg">{{ pos.icon }}</div>
                <div class="text-sm">{{ pos.name }}</div>
                <div class="text-xs opacity-70">{{ pos.points }}分</div>
              </button>
            </div>
          </div>
        </div>

        <div class="space-y-6">
          <CountdownTimer
            v-if="hasTimer"
            :time-left="gameStore.timeLeft"
            :total-time="currentModeConfig.timeLimit!"
          />

          <ThreePointContest v-if="gameStore.currentMode === 'threePoint'" />

          <Transition name="fade">
            <ShotAnalysis
              v-if="showAnalysis"
              v-bind="lastShotData"
            />
          </Transition>

          <AICoach
            :suggestions="aiFeedbackData.suggestions"
            :encouragement="aiFeedbackData.encouragement"
            :training-recommendation="aiFeedbackData.trainingRecommendation"
            :emoji="aiFeedbackData.emoji"
          />

          <div class="bg-dark-card/50 rounded-xl p-4 border border-white/10">
            <h4 class="text-sm font-bold text-gray-400 mb-3">操作说明</h4>
            <div class="space-y-2 text-sm text-gray-300">
              <div class="flex items-center gap-2">
                <kbd class="px-2 py-1 bg-white/10 rounded text-xs">空格键</kbd>
                <span>按住蓄力，松开投篮</span>
              </div>
              <div class="flex items-center gap-2">
                <kbd class="px-2 py-1 bg-white/10 rounded text-xs">↑ / W</kbd>
                <span>提高出手角度</span>
              </div>
              <div class="flex items-center gap-2">
                <kbd class="px-2 py-1 bg-white/10 rounded text-xs">↓ / S</kbd>
                <span>降低出手角度</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <Teleport to="body">
      <Transition name="modal">
        <GameResult
          v-if="showGameResult"
          @restart="restartGame"
          @home="goBack"
        />
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: all 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.9);
}
</style>
