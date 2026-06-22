<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useGameStore, MODE_CONFIG, type GameMode } from '@/stores/gameStore';
import { getCareerStats } from '@/utils/storage';
import ModeSelector from '@/components/ModeSelector.vue';
import TrendChart from '@/components/TrendChart.vue';
import RadarChart from '@/components/RadarChart.vue';
import { computed } from 'vue';

const router = useRouter();
const gameStore = useGameStore();

const careerStats = computed(() => getCareerStats());

const recentTrendData = computed(() => {
  const sessions = careerStats.value.recentSessions.slice(-10);
  return sessions.map((s, i) => ({
    label: `第${i + 1}场`,
    value: s.totalShots > 0 ? Math.round((s.totalMade / s.totalShots) * 100) : 0,
  }));
});

const skillRadarData = computed(() => [
  { label: '角度控制', value: careerStats.value.skillRatings.angleControl },
  { label: '力度控制', value: careerStats.value.skillRatings.powerControl },
  { label: '稳定性', value: careerStats.value.skillRatings.consistency },
  { label: '三分球', value: careerStats.value.skillRatings.threePoint },
  { label: '中距离', value: careerStats.value.skillRatings.midRange },
  { label: '罚球', value: careerStats.value.skillRatings.freeThrow },
]);

function selectMode(mode: GameMode) {
  gameStore.setGameMode(mode);
  gameStore.resetGame();
  
  if (mode === 'threePoint') {
    gameStore.setCurrentPosition('threePoint');
  }
  
  router.push('/game');
}

function goToCareer() {
  router.push('/career');
}
</script>

<template>
  <div class="min-h-screen bg-dark-bg text-white">
    <header class="bg-dark-card/80 backdrop-blur border-b border-white/10 sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 bg-gradient-to-br from-basketball-orange to-orange-600 rounded-xl flex items-center justify-center text-2xl shadow-lg">
            🏀
          </div>
          <div>
            <h1 class="text-2xl font-black tracking-wider">篮球投篮训练</h1>
            <p class="text-gray-400 text-sm">Basketball Shooting Trainer</p>
          </div>
        </div>
        <div class="flex items-center gap-4">
          <button
            @click="goToCareer"
            class="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 rounded-xl font-bold transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl hover:scale-105"
          >
            <span class="text-xl">📊</span>
            生涯数据
          </button>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 py-8">
      <div class="text-center mb-12">
        <h2 class="text-5xl font-black mb-4 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 bg-clip-text text-transparent">
          🏀 提升你的投篮技术
        </h2>
        <p class="text-xl text-gray-400 max-w-2xl mx-auto">
          专业的投篮训练系统，实时物理引擎模拟真实投篮体验，AI教练助你成为神射手！
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div class="bg-gradient-to-br from-blue-600/30 to-cyan-600/30 rounded-2xl p-6 border border-blue-500/30">
          <div class="text-4xl mb-4">🎯</div>
          <h3 class="text-xl font-bold mb-2">精准物理模拟</h3>
          <p class="text-gray-300 text-sm">真实的抛物线、后旋、篮板反弹物理效果，模拟真实投篮体验</p>
        </div>
        <div class="bg-gradient-to-br from-purple-600/30 to-pink-600/30 rounded-2xl p-6 border border-purple-500/30">
          <div class="text-4xl mb-4">🤖</div>
          <h3 class="text-xl font-bold mb-2">AI 智能教练</h3>
          <p class="text-gray-300 text-sm">实时分析出手角度、力度、旋转，提供个性化改进建议</p>
        </div>
        <div class="bg-gradient-to-br from-green-600/30 to-emerald-600/30 rounded-2xl p-6 border border-green-500/30">
          <div class="text-4xl mb-4">📈</div>
          <h3 class="text-xl font-bold mb-2">数据追踪</h3>
          <p class="text-gray-300 text-sm">完整的生涯数据记录，可视化展示你的进步轨迹</p>
        </div>
      </div>

      <ModeSelector @select="selectMode" />

      <div v-if="careerStats.totalShots > 0" class="mt-12">
        <h3 class="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <span>📊</span> 最近表现
        </h3>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TrendChart
            :data="recentTrendData"
            title="命中率趋势"
            color="#FF6B35"
          />
          <RadarChart
            :data="skillRadarData"
            title="能力雷达图"
            :size="280"
          />
        </div>
      </div>

      <div v-else class="mt-12 bg-dark-card/50 rounded-2xl p-12 text-center border border-white/10">
        <div class="text-6xl mb-4">🎮</div>
        <h3 class="text-2xl font-bold text-white mb-2">开始你的第一次训练吧！</h3>
        <p class="text-gray-400">选择上方的训练模式，开启你的投篮训练之旅</p>
      </div>
    </main>

    <footer class="bg-dark-card/50 border-t border-white/10 mt-12 py-8">
      <div class="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
        <p>🏀 篮球投篮训练 - 专业投篮训练系统</p>
        <p class="mt-2">操作：空格键蓄力投篮 | ↑↓/WS调整角度</p>
      </div>
    </footer>
  </div>
</template>
