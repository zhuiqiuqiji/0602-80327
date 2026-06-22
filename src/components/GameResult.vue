<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore, type ShotPosition, MODE_CONFIG } from '@/stores/gameStore';

const emit = defineEmits<{
  (e: 'restart'): void;
  (e: 'home'): void;
}>();

const gameStore = useGameStore();

const modeConfig = computed(() => MODE_CONFIG[gameStore.currentMode]);

const grade = computed(() => {
  const rate = gameStore.hitRate;
  if (rate >= 80) return { text: 'S', color: 'text-yellow-400', bg: 'from-yellow-500 to-orange-500', desc: '传奇射手！' };
  if (rate >= 60) return { text: 'A', color: 'text-green-400', bg: 'from-green-500 to-emerald-500', desc: '精准无比！' };
  if (rate >= 40) return { text: 'B', color: 'text-blue-400', bg: 'from-blue-500 to-cyan-500', desc: '表现不错！' };
  if (rate >= 20) return { text: 'C', color: 'text-orange-400', bg: 'from-orange-500 to-red-500', desc: '继续努力！' };
  return { text: 'D', color: 'text-red-400', bg: 'from-red-500 to-rose-500', desc: '多加练习！' };
});

const positionData = computed(() => {
  const positions: ShotPosition[] = ['freeThrow', 'midRange', 'threePoint'];
  return positions.map(pos => {
    const stats = gameStore.positionStats[pos];
    const hitRate = stats.total > 0 ? Math.round((stats.made / stats.total) * 100) : 0;
    return {
      key: pos,
      name: gameStore.positions[pos].name,
      ...stats,
      hitRate,
    };
  }).filter(p => p.total > 0);
});

const hitRateCircle = computed(() => {
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (gameStore.hitRate / 100) * circumference;
  return { circumference, offset };
});

const swishCount = computed(() => gameStore.shotHistory.filter(s => s.isSwish).length);
const bankShotCount = computed(() => gameStore.shotHistory.filter(s => s.isBankShot).length);
const avgRating = computed(() => {
  if (gameStore.shotHistory.length === 0) return 0;
  const sum = gameStore.shotHistory.reduce((acc, s) => acc + s.shotRating, 0);
  return Math.round(sum / gameStore.shotHistory.length);
});

function restart() {
  emit('restart');
}

function goHome() {
  emit('home');
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
    <div class="bg-dark-card rounded-2xl border-2 border-basketball-orange p-8 max-w-lg w-full shadow-2xl modal-content max-h-[90vh] overflow-y-auto">
      <h2 class="text-4xl font-black text-center mb-6 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 bg-clip-text text-transparent">
        🏀 {{ modeConfig.name }} - 训练完成！
      </h2>
      
      <div class="flex items-center justify-center gap-8 mb-8">
        <div class="relative w-32 h-32">
          <svg class="w-full h-full transform -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="45"
              fill="none"
              stroke="#374151"
              stroke-width="8"
            />
            <circle
              cx="64"
              cy="64"
              r="45"
              fill="none"
              stroke="#2E7D32"
              stroke-width="8"
              stroke-linecap="round"
              :stroke-dasharray="hitRateCircle.circumference"
              :stroke-dashoffset="hitRateCircle.offset"
              class="transition-all duration-1000 ease-out"
            />
          </svg>
          <div class="absolute inset-0 flex flex-col items-center justify-center">
            <span class="text-4xl font-mono font-black text-basketball-orange">{{ gameStore.hitRate }}%</span>
            <span class="text-xs text-gray-400">命中率</span>
          </div>
        </div>
        
        <div class="text-center">
          <div 
            class="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-2 bg-gradient-to-br shadow-lg"
            :class="grade.bg"
          >
            <span class="text-6xl font-black text-white">{{ grade.text }}</span>
          </div>
          <div class="text-gray-300 text-lg font-bold">{{ grade.desc }}</div>
        </div>
      </div>
      
      <div class="grid grid-cols-4 gap-3 mb-6">
        <div class="text-center p-4 bg-dark-bg/50 rounded-xl">
          <div class="text-3xl font-mono font-black text-basketball-orange">{{ gameStore.score }}</div>
          <div class="text-xs text-gray-400 mt-1">总得分</div>
        </div>
        <div class="text-center p-4 bg-dark-bg/50 rounded-xl">
          <div class="text-3xl font-mono font-black text-yellow-400">{{ gameStore.maxCombo }}x</div>
          <div class="text-xs text-gray-400 mt-1">最高连击</div>
        </div>
        <div class="text-center p-4 bg-dark-bg/50 rounded-xl">
          <div class="text-3xl font-mono font-black text-green-400">{{ gameStore.madeShots }}/{{ gameStore.shotHistory.length }}</div>
          <div class="text-xs text-gray-400 mt-1">命中/出手</div>
        </div>
        <div class="text-center p-4 bg-dark-bg/50 rounded-xl">
          <div class="text-3xl font-mono font-black text-cyan-400">{{ avgRating }}</div>
          <div class="text-xs text-gray-400 mt-1">平均评分</div>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3 mb-6">
        <div class="text-center p-3 bg-dark-bg/50 rounded-xl">
          <div class="text-2xl font-bold text-yellow-400">✨ {{ swishCount }}</div>
          <div class="text-xs text-gray-400">空心入网</div>
        </div>
        <div class="text-center p-3 bg-dark-bg/50 rounded-xl">
          <div class="text-2xl font-bold text-blue-400">🏀 {{ bankShotCount }}</div>
          <div class="text-xs text-gray-400">擦板命中</div>
        </div>
      </div>
      
      <div v-if="positionData.length > 0" class="space-y-2 mb-6">
        <h4 class="text-white font-bold text-sm mb-3">各位置数据</h4>
        <div
          v-for="pos in positionData"
          :key="pos.key"
          class="flex items-center justify-between text-sm p-3 bg-dark-bg/50 rounded-xl"
        >
          <span class="text-gray-300 font-medium">{{ pos.name }}</span>
          <div class="flex items-center gap-4">
            <span class="text-gray-400">{{ pos.made }}/{{ pos.total }}</span>
            <span class="text-white font-mono font-bold px-3 py-1 bg-white/10 rounded-lg">
              {{ pos.hitRate }}%
            </span>
            <span class="text-basketball-orange font-bold w-12 text-right">{{ pos.points }}分</span>
          </div>
        </div>
      </div>
      
      <div class="flex gap-4">
        <button
          @click="goHome"
          class="flex-1 py-4 bg-white/10 hover:bg-white/20 text-white font-bold text-lg rounded-xl transition-all duration-300"
        >
          🏠 返回主页
        </button>
        <button
          @click="restart"
          class="flex-1 py-4 bg-gradient-to-r from-basketball-orange to-orange-500 text-white font-bold text-lg rounded-xl hover:from-orange-500 hover:to-basketball-orange transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-basketball-orange/50"
        >
          🔄 再来一次
        </button>
      </div>
    </div>
  </div>
</template>
