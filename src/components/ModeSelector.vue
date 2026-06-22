<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore, MODE_CONFIG, type GameMode } from '@/stores/gameStore';

const emit = defineEmits<{
  (e: 'select', mode: GameMode): void;
}>();

const gameStore = useGameStore();

const modes = computed(() => {
  return (Object.keys(MODE_CONFIG) as GameMode[]).map((mode) => ({
    mode,
    ...MODE_CONFIG[mode],
  }));
});

function selectMode(mode: GameMode) {
  emit('select', mode);
}

function getModeIcon(mode: GameMode): string {
  const icons: Record<GameMode, string> = {
    quick: '⚡',
    fixed: '🎯',
    moving: '🏃',
    pressure: '⏰',
    threePoint: '🏆',
  };
  return icons[mode];
}

function getModeColor(mode: GameMode): string {
  const colors: Record<GameMode, string> = {
    quick: 'from-yellow-500 to-orange-500',
    fixed: 'from-blue-500 to-cyan-500',
    moving: 'from-green-500 to-emerald-500',
    pressure: 'from-red-500 to-rose-500',
    threePoint: 'from-purple-500 to-indigo-500',
  };
  return colors[mode];
}
</script>

<template>
  <div class="w-full max-w-6xl mx-auto px-4 py-8">
    <div class="text-center mb-10">
      <h2 class="text-4xl font-bold text-white mb-3 tracking-wider">选择训练模式</h2>
      <p class="text-gray-400 text-lg">不同模式专注于不同的投篮技能训练</p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
      <button
        v-for="item in modes"
        :key="item.mode"
        @click="selectMode(item.mode)"
        class="group relative bg-gradient-to-br rounded-2xl p-6 text-left transition-all duration-300 hover:scale-105 hover:shadow-2xl border-2 border-transparent hover:border-white/30"
        :class="getModeColor(item.mode)"
      >
        <div class="absolute inset-0 bg-black/20 rounded-2xl" />
        <div class="relative z-10">
          <div class="text-5xl mb-4 transform group-hover:scale-110 transition-transform">
            {{ getModeIcon(item.mode) }}
          </div>
          <h3 class="text-2xl font-bold text-white mb-2">{{ item.name }}</h3>
          <p class="text-white/80 text-sm mb-4 h-12">{{ item.description }}</p>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="tag in item.tags"
              :key="tag"
              class="px-2 py-1 bg-white/20 rounded-full text-xs text-white font-medium"
            >
              {{ tag }}
            </span>
          </div>
          <div class="mt-4 pt-4 border-t border-white/20">
            <div class="flex items-center justify-between text-white/70 text-sm">
              <span>🏀 {{ item.totalShots }}球</span>
              <span v-if="item.timeLimit">⏱️ {{ item.timeLimit }}秒</span>
              <span v-else>🎮 无时限</span>
            </div>
          </div>
        </div>
      </button>
    </div>

    <div class="mt-10 bg-dark-card/50 rounded-2xl p-6 border border-white/10">
      <h3 class="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <span>📚</span> 模式说明
      </h3>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-gray-300">
        <div class="bg-dark-bg/50 rounded-xl p-4">
          <h4 class="font-bold text-yellow-400 mb-2">⚡ 快速训练</h4>
          <p class="text-sm">自由选择投篮位置，适合热身和基础练习。无时间限制，注重投篮动作的规范性。</p>
        </div>
        <div class="bg-dark-bg/50 rounded-xl p-4">
          <h4 class="font-bold text-blue-400 mb-2">🎯 定点投篮</h4>
          <p class="text-sm">在固定位置完成规定次数投篮，重点训练肌肉记忆和稳定性。每个位置连续投10球。</p>
        </div>
        <div class="bg-dark-bg/50 rounded-xl p-4">
          <h4 class="font-bold text-green-400 mb-2">🏃 移动投篮</h4>
          <p class="text-sm">每次投篮后自动切换位置，模拟比赛中接球投篮的场景，训练快速调整能力。</p>
        </div>
        <div class="bg-dark-bg/50 rounded-xl p-4">
          <h4 class="font-bold text-red-400 mb-2">⏰ 压力投篮</h4>
          <p class="text-sm">60秒内尽可能多进球，训练高压下的心理素质和快速决策能力。</p>
        </div>
        <div class="bg-dark-bg/50 rounded-xl p-4 md:col-span-2 lg:col-span-2">
          <h4 class="font-bold text-purple-400 mb-2">🏆 NBA三分大赛</h4>
          <p class="text-sm">复刻NBA全明星三分大赛规则！5个投篮点，每点5球（4个普通球1分，1个花球2分），共25球，60秒时限。挑战你的极限！</p>
        </div>
      </div>
    </div>
  </div>
</template>
