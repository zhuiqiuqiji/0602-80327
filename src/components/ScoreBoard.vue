<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore } from '@/stores/gameStore';

const gameStore = useGameStore();

const comboFlameClass = computed(() => {
  if (gameStore.combo >= 10) return 'text-red-500 animate-flame';
  if (gameStore.combo >= 5) return 'text-orange-500 animate-flame';
  if (gameStore.combo >= 3) return 'text-yellow-500';
  return 'text-gray-400';
});

const isThreePointMode = computed(() => gameStore.currentMode === 'threePoint');
</script>

<template>
  <div 
    class="backdrop-blur-sm rounded-xl p-4 border shadow-lg"
    :class="isThreePointMode ? 'bg-blue-900/80 border-blue-500/30' : 'bg-basketball-dark/90 border-basketball-orange/30'"
  >
    <div class="grid grid-cols-3 gap-4 text-center">
      <div class="relative">
        <div class="text-gray-400 text-xs mb-1">得分</div>
        <div 
          class="text-4xl font-mono font-black animate-score-pop" 
          :class="isThreePointMode ? 'text-yellow-400' : 'text-basketball-orange'"
          :key="gameStore.score"
        >
          {{ gameStore.score }}
        </div>
        <div
          v-if="gameStore.lastShotMade === true"
          class="absolute -top-2 -right-2 text-green-400 text-xl animate-bounce"
        >
          +{{ gameStore.shotHistory[gameStore.shotHistory.length - 1]?.points || 0 }}
        </div>
      </div>
      
      <div class="relative">
        <div class="text-gray-400 text-xs mb-1">连击</div>
        <div class="flex items-center justify-center gap-1">
          <span v-if="gameStore.combo >= 3" class="text-2xl">🔥</span>
          <span
            class="text-4xl font-mono font-black transition-all duration-200"
            :class="[comboFlameClass, { 'animate-score-pop': gameStore.combo > 0 }]"
            :key="gameStore.combo"
          >
            {{ gameStore.combo }}x
          </span>
        </div>
        <div v-if="gameStore.combo >= 3" class="text-xs text-yellow-400 mt-1">
          每3连击+1分
        </div>
      </div>
      
      <div>
        <div class="text-gray-400 text-xs mb-1">剩余</div>
        <div class="text-white text-4xl font-mono font-black">
          {{ gameStore.shotsRemaining }}
          <span class="text-lg text-gray-500">/{{ gameStore.totalShots }}</span>
        </div>
      </div>
    </div>
    
    <div class="mt-3 flex justify-center gap-2">
      <span
        v-for="(_, i) in Math.min(gameStore.totalShots, 25)"
        :key="i"
        class="w-3 h-3 rounded-full transition-all duration-300"
        :class="[
          i < gameStore.shotHistory.length
            ? gameStore.shotHistory[i].made
              ? 'bg-green-500 shadow-lg shadow-green-500/50'
              : 'bg-red-500'
            : 'bg-gray-600'
        ]"
      />
    </div>
  </div>
</template>
