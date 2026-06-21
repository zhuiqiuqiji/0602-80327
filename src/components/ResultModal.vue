<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore, type ShotPosition } from '@/stores/gameStore';

const emit = defineEmits<{
  (e: 'restart'): void;
}>();

const gameStore = useGameStore();

const show = computed(() => gameStore.gameStatus === 'finished');

const grade = computed(() => {
  const rate = gameStore.hitRate;
  if (rate >= 80) return { text: 'S', color: 'text-yellow-400', desc: '传奇射手！' };
  if (rate >= 60) return { text: 'A', color: 'text-green-400', desc: '精准无比！' };
  if (rate >= 40) return { text: 'B', color: 'text-blue-400', desc: '表现不错！' };
  if (rate >= 20) return { text: 'C', color: 'text-orange-400', desc: '继续努力！' };
  return { text: 'D', color: 'text-red-400', desc: '多加练习！' };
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
  });
});

const hitRateCircle = computed(() => {
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (gameStore.hitRate / 100) * circumference;
  return { circumference, offset };
});

function restart() {
  emit('restart');
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="show"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        @click.self="restart"
      >
        <div class="bg-basketball-dark rounded-2xl border-4 border-basketball-orange p-6 max-w-md w-full shadow-2xl animate-score-pop">
          <h2 class="text-3xl font-bangers text-center text-basketball-orange mb-4">
            🏀 比赛结束！
          </h2>
          
          <div class="flex items-center justify-center gap-6 mb-6">
            <div class="relative w-28 h-28">
              <svg class="w-full h-full transform -rotate-90">
                <circle
                  cx="56"
                  cy="56"
                  r="45"
                  fill="none"
                  stroke="#374151"
                  stroke-width="8"
                />
                <circle
                  cx="56"
                  cy="56"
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
                <span class="text-3xl font-bangers text-basketball-court">{{ gameStore.hitRate }}%</span>
                <span class="text-xs text-gray-400">命中率</span>
              </div>
            </div>
            
            <div class="text-center">
              <div class="text-6xl font-bangers" :class="grade.color">
                {{ grade.text }}
              </div>
              <div class="text-gray-300 text-sm">{{ grade.desc }}</div>
            </div>
          </div>
          
          <div class="grid grid-cols-3 gap-3 mb-6">
            <div class="text-center p-3 bg-gray-800/50 rounded-lg">
              <div class="text-2xl font-bangers text-basketball-orange">{{ gameStore.score }}</div>
              <div class="text-xs text-gray-400">总得分</div>
            </div>
            <div class="text-center p-3 bg-gray-800/50 rounded-lg">
              <div class="text-2xl font-bangers text-yellow-400">{{ gameStore.maxCombo }}x</div>
              <div class="text-xs text-gray-400">最高连击</div>
            </div>
            <div class="text-center p-3 bg-gray-800/50 rounded-lg">
              <div class="text-2xl font-bangers text-green-400">{{ gameStore.madeShots }}/{{ gameStore.totalShots }}</div>
              <div class="text-xs text-gray-400">命中数</div>
            </div>
          </div>
          
          <div class="space-y-2 mb-6">
            <h4 class="text-white font-bold text-sm">各位置数据</h4>
            <div
              v-for="pos in positionData"
              :key="pos.key"
              class="flex items-center justify-between text-sm p-2 bg-gray-800/30 rounded"
            >
              <span class="text-gray-300">{{ pos.name }}</span>
              <div class="flex items-center gap-3">
                <span class="text-gray-400">{{ pos.made }}/{{ pos.total }}</span>
                <span class="text-basketball-orange font-bold w-12 text-right">{{ pos.points }}分</span>
              </div>
            </div>
          </div>
          
          <button
            @click="restart"
            class="w-full py-4 bg-gradient-to-r from-basketball-orange to-orange-500 text-white font-bold text-xl rounded-xl hover:from-orange-500 hover:to-basketball-orange transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-basketball-orange/50"
          >
            🔄 再玩一次
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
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

.modal-enter-from > div,
.modal-leave-to > div {
  transform: scale(0.9);
}
</style>
