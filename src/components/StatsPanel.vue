<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore, type ShotPosition } from '@/stores/gameStore';

const gameStore = useGameStore();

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
      maxBar: 10,
    };
  });
});

const maxPoints = computed(() => {
  return Math.max(...positionData.value.map(p => p.points), 1);
});
</script>

<template>
  <div class="bg-basketball-dark/90 backdrop-blur-sm rounded-xl p-4 border border-basketball-orange/30 shadow-lg">
    <h3 class="text-white font-bold text-sm mb-4 text-center">📊 数据统计</h3>
    
    <div class="grid grid-cols-2 gap-4 mb-4">
      <div class="text-center p-3 bg-gray-800/50 rounded-lg">
        <div class="text-gray-400 text-xs">命中率</div>
        <div class="text-3xl font-bangers text-basketball-court">
          {{ gameStore.hitRate }}%
        </div>
      </div>
      <div class="text-center p-3 bg-gray-800/50 rounded-lg">
        <div class="text-gray-400 text-xs">最高连击</div>
        <div class="text-3xl font-bangers text-basketball-orange">
          {{ gameStore.maxCombo }}x
        </div>
      </div>
    </div>
    
    <div class="space-y-3">
      <div
        v-for="pos in positionData"
        :key="pos.key"
        class="space-y-1"
      >
        <div class="flex justify-between text-xs">
          <span class="text-gray-300">{{ pos.name }}</span>
          <span class="text-gray-400">
            {{ pos.made }}/{{ pos.total }} ({{ pos.hitRate }}%)
          </span>
        </div>
        <div class="flex gap-2 items-center">
          <div class="flex-1 h-4 bg-gray-700 rounded-full overflow-hidden">
            <div
              class="h-full bg-gradient-to-r from-basketball-court to-green-400 transition-all duration-500"
              :style="{ width: `${(pos.points / maxPoints) * 100}%` }"
            />
          </div>
          <span class="text-basketball-orange font-bold text-sm w-12 text-right">
            {{ pos.points }}分
          </span>
        </div>
      </div>
    </div>
    
    <div v-if="gameStore.shotHistory.length > 0" class="mt-4 pt-4 border-t border-gray-700">
      <div class="text-gray-400 text-xs mb-2">投篮记录</div>
      <div class="flex flex-wrap gap-1">
        <div
          v-for="(shot, i) in gameStore.shotHistory"
          :key="i"
          class="w-6 h-6 rounded text-xs flex items-center justify-center font-bold"
          :class="[
            shot.made
              ? 'bg-green-600 text-white'
              : 'bg-red-600 text-white'
          ]"
          :title="`${gameStore.positions[shot.position].name} - ${shot.angle}°/${shot.power}%`"
        >
          {{ shot.points || '✗' }}
        </div>
      </div>
    </div>
  </div>
</template>
