<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore } from '@/stores/gameStore';

const gameStore = useGameStore();

const spots = computed(() => [
  { id: 0, name: '左侧底角', x: 150, angle: -30 },
  { id: 1, name: '左侧45°', x: 280, angle: -15 },
  { id: 2, name: '弧顶', x: 400, angle: 0 },
  { id: 3, name: '右侧45°', x: 520, angle: 15 },
  { id: 4, name: '右侧底角', x: 650, angle: 30 },
]);

const totalScore = computed(() => {
  return gameStore.shotHistory.reduce((sum, shot) => sum + shot.points, 0);
});

const madeCount = computed(() => {
  return gameStore.shotHistory.filter((s) => s.made).length;
});

const currentSpotIndex = computed(() => {
  return gameStore.currentThreePointSpot;
});

const shotsAtCurrentSpot = computed(() => {
  return gameStore.shotsAtCurrentSpot;
});

const isMoneyBallNext = computed(() => {
  return shotsAtCurrentSpot.value === 4;
});

function getSpotStatus(spotId: number): 'current' | 'completed' | 'upcoming' {
  if (spotId === currentSpotIndex.value) return 'current';
  if (spotId < currentSpotIndex.value) return 'completed';
  return 'upcoming';
}

function getShotsForSpot(spotId: number) {
  const startIdx = spotId * 5;
  const endIdx = startIdx + 5;
  return gameStore.shotHistory.slice(startIdx, endIdx);
}
</script>

<template>
  <div class="bg-gradient-to-br from-blue-900/90 to-purple-900/90 backdrop-blur rounded-2xl p-6 border-2 border-blue-500/50 shadow-2xl shadow-blue-500/20">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h3 class="text-2xl font-black text-white flex items-center gap-3">
          <span class="text-3xl">🏆</span>
          NBA 三分大赛
        </h3>
        <p class="text-blue-300 text-sm mt-1">全明星周末 • 三分球挑战赛</p>
      </div>
      <div class="text-right">
        <div class="text-5xl font-black text-yellow-400 font-mono">{{ totalScore }}</div>
        <div class="text-blue-300 text-sm">总分</div>
      </div>
    </div>

    <div class="relative bg-dark-bg/50 rounded-xl p-6 mb-6">
      <div class="absolute top-2 left-1/2 -translate-x-1/2 px-4 py-1 bg-red-600 text-white text-xs font-bold rounded-full">
        三分线
      </div>
      
      <div class="flex justify-between items-end h-32">
        <div
          v-for="spot in spots"
          :key="spot.id"
          class="flex flex-col items-center transition-all duration-300"
          :class="{
            'scale-110': getSpotStatus(spot.id) === 'current',
            'opacity-50': getSpotStatus(spot.id) === 'upcoming',
          }"
        >
          <div
            class="w-12 h-12 rounded-full flex items-center justify-center text-2xl mb-2 border-3 transition-all"
            :class="[
              getSpotStatus(spot.id) === 'current' 
                ? 'bg-yellow-500 border-yellow-300 shadow-lg shadow-yellow-500/50 animate-pulse' 
                : getSpotStatus(spot.id) === 'completed'
                  ? 'bg-green-600 border-green-400'
                  : 'bg-gray-700 border-gray-600'
            ]"
          >
            {{ getSpotStatus(spot.id) === 'completed' ? '✓' : spot.id + 1 }}
          </div>
          
          <div class="text-white text-sm font-bold mb-2">{{ spot.name }}</div>
          
          <div class="flex gap-1">
            <div
              v-for="i in 5"
              :key="i"
              class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all"
              :class="[
                i === 5 ? 'border-yellow-400' : 'border-white/30',
                getShotsForSpot(spot.id)[i - 1]?.made 
                  ? i === 5 
                    ? 'bg-yellow-500 text-black' 
                    : 'bg-green-500 text-white'
                  : getShotsForSpot(spot.id)[i - 1] !== undefined
                    ? 'bg-red-500/50 text-red-300'
                    : getSpotStatus(spot.id) === 'current' && i - 1 === shotsAtCurrentSpot
                      ? i === 5 
                        ? 'bg-yellow-500/30 animate-pulse' 
                        : 'bg-white/20 animate-pulse'
                      : 'bg-gray-700/50',
              ]"
            >
              <span v-if="getShotsForSpot(spot.id)[i - 1]?.made">
                {{ i === 5 ? '2' : '1' }}
              </span>
              <span v-else-if="getShotsForSpot(spot.id)[i - 1] !== undefined">
                ✗
              </span>
              <span v-else-if="i === 5">
                💰
              </span>
            </div>
          </div>
          
          <div v-if="getSpotStatus(spot.id) === 'completed'" class="text-yellow-400 text-sm font-bold mt-1">
            {{ getShotsForSpot(spot.id).reduce((s, sh) => s + sh.points, 0) }}分
          </div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-4 gap-4 mb-4">
      <div class="bg-dark-bg/50 rounded-xl p-4 text-center">
        <div class="text-3xl font-black text-white">{{ madeCount }}/{{ gameStore.shotHistory.length }}</div>
        <div class="text-gray-400 text-sm">命中/出手</div>
      </div>
      <div class="bg-dark-bg/50 rounded-xl p-4 text-center">
        <div class="text-3xl font-black text-green-400">
          {{ gameStore.shotHistory.length > 0 ? Math.round((madeCount / gameStore.shotHistory.length) * 100) : 0 }}%
        </div>
        <div class="text-gray-400 text-sm">命中率</div>
      </div>
      <div class="bg-dark-bg/50 rounded-xl p-4 text-center">
        <div class="text-3xl font-black text-yellow-400">
          {{ gameStore.shotHistory.filter(s => s.points === 2).length }}
        </div>
        <div class="text-gray-400 text-sm">花球命中</div>
      </div>
      <div class="bg-dark-bg/50 rounded-xl p-4 text-center">
        <div class="text-3xl font-black text-orange-400">
          {{ gameStore.shotHistory.filter(s => s.isSwish).length }}
        </div>
        <div class="text-gray-400 text-sm">空心入网</div>
      </div>
    </div>

    <div
      v-if="isMoneyBallNext && currentSpotIndex < 5"
      class="p-4 bg-gradient-to-r from-yellow-500/30 to-orange-500/30 border border-yellow-500/50 rounded-xl text-center animate-pulse"
    >
      <p class="text-yellow-400 font-bold text-lg">💰 下一球是花球！命中得2分！</p>
    </div>

    <div class="mt-4 text-center text-gray-400 text-sm">
      规则：5个投篮点 • 每点5球 • 前4球1分 • 花球2分 • 共25球 • 60秒
    </div>
  </div>
</template>
