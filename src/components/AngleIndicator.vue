<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore } from '@/stores/gameStore';

const gameStore = useGameStore();

const angleInRadians = computed(() => (gameStore.angle * Math.PI) / 180);

const arrowEndX = computed(() => 50 + Math.cos(angleInRadians.value) * 40);
const arrowEndY = computed(() => 50 - Math.sin(angleInRadians.value) * 40);

function increaseAngle() {
  gameStore.setAngle(gameStore.angle + 2);
}

function decreaseAngle() {
  gameStore.setAngle(gameStore.angle - 2);
}
</script>

<template>
  <div class="bg-basketball-dark/90 backdrop-blur-sm rounded-xl p-4 border border-basketball-orange/30 shadow-lg">
    <div class="flex items-center justify-between mb-3">
      <span class="text-white font-bold text-sm">🎯 角度</span>
      <span class="text-basketball-orange font-bangers text-2xl">{{ gameStore.angle }}°</span>
    </div>
    
    <div class="relative w-[100px] h-[60px] mx-auto">
      <svg viewBox="0 0 100 60" class="w-full h-full">
        <path
          d="M 10 50 A 40 40 0 0 1 90 50"
          fill="none"
          stroke="#4a5568"
          stroke-width="2"
          stroke-dasharray="5,5"
        />
        
        <line
          x1="50"
          y1="50"
          x2="90"
          y2="50"
          stroke="#4a5568"
          stroke-width="2"
        />
        
        <line
          x1="50"
          y1="50"
          :x2="arrowEndX"
          :y2="arrowEndY"
          stroke="#FF6B35"
          stroke-width="3"
          stroke-linecap="round"
        />
        
        <circle cx="50" cy="50" r="4" fill="#FF6B35" />
        
        <polygon
          :points="`${arrowEndX},${arrowEndY} ${arrowEndX - 8},${arrowEndY - 3} ${arrowEndX - 3},${arrowEndY + 8}`"
          fill="#FF6B35"
          :transform="`rotate(${gameStore.angle}, ${arrowEndX}, ${arrowEndY})`"
        />
      </svg>
    </div>
    
    <div class="flex justify-center gap-2 mt-3">
      <button
        @click="decreaseAngle"
        class="w-10 h-10 bg-gray-700 hover:bg-gray-600 active:bg-gray-800 text-white rounded-lg font-bold text-xl transition-all active:scale-95"
        :disabled="gameStore.angle <= 0"
      >
        ↓
      </button>
      <button
        @click="increaseAngle"
        class="w-10 h-10 bg-gray-700 hover:bg-gray-600 active:bg-gray-800 text-white rounded-lg font-bold text-xl transition-all active:scale-95"
        :disabled="gameStore.angle >= 90"
      >
        ↑
      </button>
    </div>
    
    <p class="mt-2 text-xs text-gray-400 text-center">
      <kbd class="px-2 py-1 bg-gray-700 rounded text-white">↑</kbd>
      <kbd class="px-2 py-1 bg-gray-700 rounded text-white ml-1">↓</kbd>
      调整角度
    </p>
  </div>
</template>
