<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { getCareerStats, clearAllData, type CareerStats } from '@/utils/storage';
import TrendChart from '@/components/TrendChart.vue';
import RadarChart from '@/components/RadarChart.vue';

const router = useRouter();

const careerStats = ref<CareerStats>(getCareerStats());

const recentTrendData = computed(() => {
  const sessions = careerStats.value.recentSessions.slice(-15);
  return sessions.map((s, i) => ({
    label: `${i + 1}`,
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

const positionStats = computed(() => {
  const stats = careerStats.value.positionStats;
  return [
    {
      name: '罚球',
      key: 'freeThrow' as const,
      icon: '🎯',
      color: 'from-blue-500 to-cyan-500',
      ...stats.freeThrow,
      percentage: stats.freeThrow.total > 0 ? Math.round((stats.freeThrow.made / stats.freeThrow.total) * 100) : 0,
    },
    {
      name: '中距离',
      key: 'midRange' as const,
      icon: '🏀',
      color: 'from-green-500 to-emerald-500',
      ...stats.midRange,
      percentage: stats.midRange.total > 0 ? Math.round((stats.midRange.made / stats.midRange.total) * 100) : 0,
    },
    {
      name: '三分球',
      key: 'threePoint' as const,
      icon: '🌟',
      color: 'from-orange-500 to-red-500',
      ...stats.threePoint,
      percentage: stats.threePoint.total > 0 ? Math.round((stats.threePoint.made / stats.threePoint.total) * 100) : 0,
    },
  ];
});

const overallPercentage = computed(() => {
  if (careerStats.value.totalShots === 0) return 0;
  return Math.round((careerStats.value.totalMade / careerStats.value.totalShots) * 100);
});

const formattedPlayTime = computed(() => {
  const minutes = Math.floor(careerStats.value.totalPlayTime / 60);
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}小时${mins}分钟`;
});

const showClearConfirm = ref(false);

function goBack() {
  router.push('/');
}

function confirmClear() {
  showClearConfirm.value = true;
}

function clearData() {
  clearAllData();
  careerStats.value = getCareerStats();
  showClearConfirm.value = false;
}

const achievements = [
  { id: 'first_shot', name: '初次投篮', desc: '完成第一次投篮', icon: '🎯', unlocked: careerStats.value.achievements.includes('first_shot') },
  { id: 'combo_5', name: '连击新手', desc: '连续命中5球', icon: '🔥', unlocked: careerStats.value.achievements.includes('combo_5') },
  { id: 'combo_10', name: '连击达人', desc: '连续命中10球', icon: '💥', unlocked: careerStats.value.achievements.includes('combo_10') },
  { id: 'swish_master', name: '空心大师', desc: '完成10次空心入网', icon: '✨', unlocked: careerStats.value.achievements.includes('swish_master') },
  { id: 'three_point_king', name: '三分王', desc: '命中100个三分球', icon: '👑', unlocked: careerStats.value.achievements.includes('three_point_king') },
  { id: 'perfect_free_throw', name: '罚球专家', desc: '罚球命中率达到90%', icon: '🎯', unlocked: careerStats.value.achievements.includes('perfect_free_throw') },
  { id: 'marathon', name: '训练马拉松', desc: '累计训练1小时', icon: '⏱️', unlocked: careerStats.value.achievements.includes('marathon') },
  { id: 'champion', name: '三分大赛冠军', desc: '三分大赛得分20+', icon: '🏆', unlocked: careerStats.value.achievements.includes('champion') },
];
</script>

<template>
  <div class="min-h-screen bg-dark-bg text-white">
    <header class="bg-dark-card/80 backdrop-blur border-b border-white/10 sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button
            @click="goBack"
            class="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors"
          >
            ←
          </button>
          <div>
            <h1 class="text-2xl font-black">📊 生涯数据</h1>
            <p class="text-gray-400 text-sm">追踪你的训练进度和成就</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <button
            @click="confirmClear"
            class="px-4 py-2 bg-red-600/20 hover:bg-red-600/40 text-red-400 rounded-lg font-medium transition-colors text-sm"
          >
            清除数据
          </button>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 py-8">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div class="bg-gradient-to-br from-blue-600/30 to-blue-800/30 rounded-2xl p-6 border border-blue-500/30 text-center">
          <div class="text-5xl font-black text-blue-400 mb-2">{{ careerStats.totalShots }}</div>
          <div class="text-gray-400 text-sm">总出手数</div>
        </div>
        <div class="bg-gradient-to-br from-green-600/30 to-green-800/30 rounded-2xl p-6 border border-green-500/30 text-center">
          <div class="text-5xl font-black text-green-400 mb-2">{{ careerStats.totalMade }}</div>
          <div class="text-gray-400 text-sm">总命中数</div>
        </div>
        <div class="bg-gradient-to-br from-orange-600/30 to-orange-800/30 rounded-2xl p-6 border border-orange-500/30 text-center">
          <div class="text-5xl font-black text-orange-400 mb-2">{{ overallPercentage }}%</div>
          <div class="text-gray-400 text-sm">总命中率</div>
        </div>
        <div class="bg-gradient-to-br from-purple-600/30 to-purple-800/30 rounded-2xl p-6 border border-purple-500/30 text-center">
          <div class="text-5xl font-black text-purple-400 mb-2">{{ careerStats.totalScore }}</div>
          <div class="text-gray-400 text-sm">总得分</div>
        </div>
      </div>

      <div class="bg-dark-card/50 rounded-2xl p-6 border border-white/10 mb-8">
        <h3 class="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <span>⏱️</span> 训练时长
        </h3>
        <div class="text-4xl font-black text-white">{{ formattedPlayTime }}</div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <TrendChart
          :data="recentTrendData"
          title="命中率趋势（最近15场）"
          color="#FF6B35"
          :height="250"
        />
        <RadarChart
          :data="skillRadarData"
          title="能力雷达图"
          :size="280"
        />
      </div>

      <div class="mb-8">
        <h3 class="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <span>📍</span> 各位置数据
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="stat in positionStats"
            :key="stat.key"
            class="bg-dark-card/50 rounded-2xl p-6 border border-white/10"
          >
            <div class="flex items-center gap-4 mb-4">
              <div
                class="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl bg-gradient-to-br"
                :class="stat.color"
              >
                {{ stat.icon }}
              </div>
              <div>
                <h4 class="text-xl font-bold text-white">{{ stat.name }}</h4>
                <div class="text-3xl font-black" :class="stat.percentage >= 70 ? 'text-green-400' : stat.percentage >= 50 ? 'text-yellow-400' : 'text-red-400'">
                  {{ stat.percentage }}%
                </div>
              </div>
            </div>
            <div class="grid grid-cols-3 gap-2 text-center">
              <div class="bg-dark-bg/50 rounded-lg p-2">
                <div class="text-lg font-bold text-white">{{ stat.made }}/{{ stat.total }}</div>
                <div class="text-xs text-gray-400">命中/出手</div>
              </div>
              <div class="bg-dark-bg/50 rounded-lg p-2">
                <div class="text-lg font-bold text-white">{{ stat.points }}</div>
                <div class="text-xs text-gray-400">总得分</div>
              </div>
              <div class="bg-dark-bg/50 rounded-lg p-2">
                <div class="text-lg font-bold text-white">{{ stat.avgAngle }}°</div>
                <div class="text-xs text-gray-400">平均角度</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="mb-8">
        <h3 class="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <span>🏆</span> 成就系统
        </h3>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div
            v-for="achievement in achievements"
            :key="achievement.id"
            class="rounded-2xl p-6 text-center transition-all duration-300"
            :class="[
              achievement.unlocked
                ? 'bg-gradient-to-br from-yellow-500/30 to-orange-500/30 border-2 border-yellow-500/50'
                : 'bg-dark-card/30 border-2 border-gray-700/50 opacity-50'
            ]">
            <div class="text-4xl mb-3">{{ achievement.icon }}</div>
            <h4 class="font-bold text-white mb-1">{{ achievement.name }}</h4>
            <p class="text-gray-400 text-xs">{{ achievement.desc }}</p>
            <div v-if="achievement.unlocked" class="mt-2 text-yellow-400 text-xs font-bold">✓ 已解锁</div>
            <div v-else class="mt-2 text-gray-500 text-xs">🔒 未解锁</div>
          </div>
        </div>
      </div>

      <div v-if="careerStats.recentSessions.length > 0">
        <h3 class="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <span>📋</span> 最近训练
        </h3>
        <div class="space-y-3">
          <div
            v-for="session in [...careerStats.recentSessions].reverse().slice(0, 10)"
            :key="session.id"
            class="bg-dark-card/50 rounded-xl p-4 border border-white/10 flex items-center justify-between"
          >
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-gradient-to-br from-basketball-orange to-orange-600">
                🏀
              </div>
              <div>
                <h4 class="font-bold text-white">{{ session.mode }}</h4>
                <p class="text-gray-400 text-sm">
                  {{ new Date(session.timestamp).toLocaleString('zh-CN') }}
                </p>
              </div>
            </div>
            <div class="flex items-center gap-8">
              <div class="text-center">
                <div class="text-xl font-bold text-white">{{ session.totalMade }}/{{ session.totalShots }}</div>
                <div class="text-xs text-gray-400">命中/出手</div>
              </div>
              <div class="text-center">
                <div class="text-xl font-bold text-orange-400">{{ session.totalScore }}</div>
                <div class="text-xs text-gray-400">得分</div>
              </div>
              <div class="text-center">
                <div class="text-xl font-bold" :class="session.totalShots > 0 ? (session.totalMade / session.totalShots >= 0.5 ? 'text-green-400' : 'text-red-400') : 'text-gray-400'">
                  {{ session.totalShots > 0 ? Math.round((session.totalMade / session.totalShots) * 100) : 0 }}%
                </div>
                <div class="text-xs text-gray-400">命中率</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="bg-dark-card/50 rounded-2xl p-12 text-center border border-white/10 mt-12">
        <div class="text-6xl mb-4">📊</div>
        <h3 class="text-2xl font-bold text-white mb-2">暂无训练记录</h3>
        <p class="text-gray-400">完成训练后，这里会显示你的生涯数据统计</p>
      </div>
    </main>

    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="showClearConfirm"
          class="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
          @click.self="showClearConfirm = false"
        >
          <div class="bg-dark-card rounded-2xl p-8 max-w-md w-full mx-4 border border-white/10 modal-content">
            <div class="text-center mb-6">
              <div class="text-5xl mb-4">⚠️</div>
              <h3 class="text-2xl font-bold text-white mb-2">确认清除数据？</h3>
              <p class="text-gray-400">此操作将清除所有生涯数据和成就，且无法恢复。</p>
            </div>
            <div class="flex gap-4">
              <button
                @click="showClearConfirm = false"
                class="flex-1 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-bold text-white transition-colors"
              >
                取消
              </button>
              <button
                @click="clearData"
                class="flex-1 py-3 bg-red-600 hover:bg-red-500 rounded-xl font-bold text-white transition-colors"
              >
                确认清除
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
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
