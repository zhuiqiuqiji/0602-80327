<script setup lang="ts">
import { computed, watch } from 'vue';
import { useGameStore } from '@/stores/gameStore';

const gameStore = useGameStore();

let chargeInterval: number | null = null;

const powerColor = computed(() => {
  const power = gameStore.power;
  if (power < 30) return 'from-green-400 to-green-600';
  if (power < 60) return 'from-yellow-400 to-yellow-600';
  if (power < 85) return 'from-orange-400 to-orange-600';
  return 'from-red-400 to-red-600';
});

watch(() => gameStore.isCharging, (charging) => {
  if (charging) {
    chargeInterval = window.setInterval(() => {
      const newPower = gameStore.power + 2;
      if (newPower <= 100) {
        gameStore.setPower(newPower);
      } else {
        gameStore.setPower(100);
      }
    }, 30);
  } else {
    if (chargeInterval) {
      clearInterval(chargeInterval);
      chargeInterval = null;
    }
  }
});
</script>

<template>
  <div class="bg-basketball-dark/90 backdrop-blur-sm rounded-xl p-4 border border-basketball-orange/30 shadow-lg">
    <div class="flex items-center justify-between mb-2">
      <span class="text-white font-bold text-sm">💪 力度</span>
      <span class="text-basketball-orange font-bangers text-2xl">{{ gameStore.power }}%</span>
    </div>
    <div class="relative h-6 bg-gray-800 rounded-full overflow-hidden border-2 border-gray-600">
      <div
        class="absolute inset-y-0 left-0 bg-gradient-to-r transition-all duration-75 rounded-full"
        :class="[powerColor, { 'animate-pulse-fast': gameStore.isCharging }]"
        :style="{ width: `${gameStore.power}%` }"
      />
      <div
        v-if="gameStore.isCharging"
        class="absolute inset-0 bg-white/20 animate-pulse-fast"
      />
    </div>
    <div class="flex justify-between mt-1 text-xs text-gray-400">
      <span>0</span>
      <span>50</span>
      <span>100</span>
    </div>
    <p class="mt-2 text-xs text-gray-400 text-center">
      按住 <kbd class="px-2 py-1 bg-gray-700 rounded text-white">空格</kbd> 蓄力
    </p>
  </div>
</template>
