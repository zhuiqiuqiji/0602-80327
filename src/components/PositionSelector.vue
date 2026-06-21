<script setup lang="ts">
import { useGameStore, type ShotPosition } from '@/stores/gameStore';

const gameStore = useGameStore();

const positions: { key: ShotPosition; icon: string; desc: string }[] = [
  { key: 'freeThrow', icon: '🎯', desc: '1分 | 4.6米' },
  { key: 'midRange', icon: '🏀', desc: '2分 | 6.5米' },
  { key: 'threePoint', icon: '⭐', desc: '3分 | 8.0米' },
];

function selectPosition(pos: ShotPosition) {
  gameStore.setPosition(pos);
}
</script>

<template>
  <div class="bg-basketball-dark/90 backdrop-blur-sm rounded-xl p-4 border border-basketball-orange/30 shadow-lg">
    <h3 class="text-white font-bold text-sm mb-3 text-center">📍 投篮位置</h3>
    <div class="flex gap-2">
      <button
        v-for="pos in positions"
        :key="pos.key"
        @click="selectPosition(pos.key)"
        class="flex-1 p-3 rounded-lg transition-all duration-200 border-2"
        :class="[
          gameStore.currentPosition === pos.key
            ? 'bg-basketball-orange border-basketball-orange text-white scale-105 shadow-lg'
            : 'bg-gray-800 border-gray-600 text-gray-300 hover:bg-gray-700 hover:border-gray-500'
        ]"
        :disabled="gameStore.isCharging"
      >
        <div class="text-2xl mb-1">{{ pos.icon }}</div>
        <div class="font-bold text-sm">{{ gameStore.positions[pos.key].name }}</div>
        <div class="text-xs opacity-80">{{ pos.desc }}</div>
      </button>
    </div>
  </div>
</template>
