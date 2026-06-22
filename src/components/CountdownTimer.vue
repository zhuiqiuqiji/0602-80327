<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  timeLeft: number;
  totalTime: number;
  showWarning?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  showWarning: true,
});

const percentage = computed(() => {
  return (props.timeLeft / props.totalTime) * 100;
});

const isWarning = computed(() => {
  return props.showWarning && props.timeLeft <= 10;
});

const isCritical = computed(() => {
  return props.timeLeft <= 5;
});

const formattedTime = computed(() => {
  const minutes = Math.floor(props.timeLeft / 60);
  const seconds = props.timeLeft % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
});

const progressColor = computed(() => {
  if (isCritical.value) return 'from-red-500 to-rose-600';
  if (isWarning.value) return 'from-yellow-500 to-orange-500';
  return 'from-green-500 to-emerald-500';
});
</script>

<template>
  <div
    class="relative bg-dark-card/90 backdrop-blur rounded-2xl p-6 border transition-all duration-300"
    :class="[
      isCritical ? 'border-red-500 shadow-lg shadow-red-500/30' : 
      isWarning ? 'border-yellow-500 shadow-lg shadow-yellow-500/20' : 
      'border-white/10'
    ]"
  >
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-xl font-bold text-white flex items-center gap-2">
        <span
          class="text-2xl"
          :class="{ 'animate-pulse': isCritical }"
        >⏱️</span>
        剩余时间
      </h3>
      <div
        class="text-5xl font-black font-mono"
        :class="[
          isCritical ? 'text-red-500 animate-pulse' : 
          isWarning ? 'text-yellow-400' : 
          'text-white'
        ]"
      >
        {{ formattedTime }}
      </div>
    </div>

    <div class="h-4 bg-gray-700/50 rounded-full overflow-hidden">
      <div
        class="h-full rounded-full transition-all duration-1000 ease-linear bg-gradient-to-r"
        :class="progressColor"
        :style="{ width: `${percentage}%` }"
      />
    </div>

    <div class="mt-3 flex justify-between text-sm">
      <span class="text-gray-400">0:00</span>
      <span class="text-gray-400">{{ Math.floor(totalTime / 60) }}:{{ (totalTime % 60).toString().padStart(2, '0') }}</span>
    </div>

    <div
      v-if="isCritical"
      class="mt-4 p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-center animate-pulse"
    >
      <p class="text-red-400 font-bold">⚠️ 时间紧迫！加快节奏！</p>
    </div>
    <div
      v-else-if="isWarning"
      class="mt-4 p-3 bg-yellow-500/20 border border-yellow-500/50 rounded-xl text-center"
    >
      <p class="text-yellow-400 font-bold">⏰ 时间过半，保持专注！</p>
    </div>
  </div>
</template>
