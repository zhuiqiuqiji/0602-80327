<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  angle: number;
  power: number;
  spin: number;
  angleScore: number;
  powerScore: number;
  spinScore: number;
  overallScore: number;
  isSwish: boolean;
  isBankShot: boolean;
  made: boolean;
}

const props = defineProps<Props>();

const overallColor = computed(() => {
  if (props.overallScore >= 90) return 'text-green-400';
  if (props.overallScore >= 75) return 'text-yellow-400';
  if (props.overallScore >= 60) return 'text-orange-400';
  return 'text-red-400';
});

const overallGrade = computed(() => {
  if (props.overallScore >= 90) return 'S';
  if (props.overallScore >= 80) return 'A';
  if (props.overallScore >= 70) return 'B';
  if (props.overallScore >= 60) return 'C';
  return 'D';
});

const gradeColor = computed(() => {
  if (props.overallScore >= 90) return 'from-green-400 to-emerald-500';
  if (props.overallScore >= 80) return 'from-yellow-400 to-orange-500';
  if (props.overallScore >= 70) return 'from-orange-400 to-red-500';
  if (props.overallScore >= 60) return 'from-red-400 to-rose-500';
  return 'from-gray-400 to-gray-500';
});

function getBarColor(score: number): string {
  if (score >= 85) return 'bg-green-500';
  if (score >= 70) return 'bg-yellow-500';
  if (score >= 55) return 'bg-orange-500';
  return 'bg-red-500';
}
</script>

<template>
  <div class="bg-dark-card/90 backdrop-blur rounded-2xl p-6 border border-white/10 shadow-xl">
    <div class="flex items-center justify-between mb-6">
      <h3 class="text-xl font-bold text-white flex items-center gap-2">
        <span>📊</span> 投篮分析
      </h3>
      <div class="flex items-center gap-3">
        <span
          v-if="isSwish"
          class="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-sm font-bold animate-pulse"
        >
          ✨ 空心入网
        </span>
        <span
          v-if="isBankShot"
          class="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm font-bold"
        >
          🏀 擦板
        </span>
        <span
          v-if="made"
          class="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm font-bold"
        >
          ✓ 命中
        </span>
        <span
          v-else
          class="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm font-bold"
        >
          ✗ 未中
        </span>
      </div>
    </div>

    <div class="flex items-center gap-6 mb-6">
      <div
        class="w-24 h-24 rounded-full flex items-center justify-center bg-gradient-to-br shadow-lg"
        :class="gradeColor"
      >
        <span class="text-4xl font-black text-white">{{ overallGrade }}</span>
      </div>
      <div class="flex-1">
        <div class="text-5xl font-black" :class="overallColor">
          {{ overallScore }}
          <span class="text-2xl text-gray-400">/100</span>
        </div>
        <div class="text-gray-400 text-sm mt-1">综合评分</div>
      </div>
    </div>

    <div class="space-y-5">
      <div>
        <div class="flex items-center justify-between mb-2">
          <span class="text-white font-medium flex items-center gap-2">
            <span class="text-2xl">📐</span> 出手角度
          </span>
          <div class="flex items-center gap-3">
            <span class="text-2xl font-mono font-bold text-white">{{ angle }}°</span>
            <span
              class="text-sm font-bold px-2 py-0.5 rounded"
              :class="angleScore >= 85 ? 'bg-green-500/20 text-green-400' : angleScore >= 70 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'"
            >
              {{ angleScore }}分
            </span>
          </div>
        </div>
        <div class="h-3 bg-gray-700/50 rounded-full overflow-hidden">
          <div
            class="h-full rounded-full transition-all duration-700 ease-out"
            :class="getBarColor(angleScore)"
            :style="{ width: `${angleScore}%` }"
          />
        </div>
      </div>

      <div>
        <div class="flex items-center justify-between mb-2">
          <span class="text-white font-medium flex items-center gap-2">
            <span class="text-2xl">💪</span> 出手力度
          </span>
          <div class="flex items-center gap-3">
            <span class="text-2xl font-mono font-bold text-white">{{ power }}%</span>
            <span
              class="text-sm font-bold px-2 py-0.5 rounded"
              :class="powerScore >= 85 ? 'bg-green-500/20 text-green-400' : powerScore >= 70 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'"
            >
              {{ powerScore }}分
            </span>
          </div>
        </div>
        <div class="h-3 bg-gray-700/50 rounded-full overflow-hidden">
          <div
            class="h-full rounded-full transition-all duration-700 ease-out"
            :class="getBarColor(powerScore)"
            :style="{ width: `${powerScore}%` }"
          />
        </div>
      </div>

      <div>
        <div class="flex items-center justify-between mb-2">
          <span class="text-white font-medium flex items-center gap-2">
            <span class="text-2xl">🌀</span> 后旋强度
          </span>
          <div class="flex items-center gap-3">
            <span class="text-2xl font-mono font-bold text-white">{{ spin }} rpm</span>
            <span
              class="text-sm font-bold px-2 py-0.5 rounded"
              :class="spinScore >= 85 ? 'bg-green-500/20 text-green-400' : spinScore >= 70 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'"
            >
              {{ spinScore }}分
            </span>
          </div>
        </div>
        <div class="h-3 bg-gray-700/50 rounded-full overflow-hidden">
          <div
            class="h-full rounded-full transition-all duration-700 ease-out"
            :class="getBarColor(spinScore)"
            :style="{ width: `${spinScore}%` }"
          />
        </div>
      </div>
    </div>

    <div class="mt-6 pt-6 border-t border-white/10">
      <div class="grid grid-cols-3 gap-4 text-center">
        <div class="bg-dark-bg/50 rounded-xl p-3">
          <div class="text-gray-400 text-xs mb-1">角度权重</div>
          <div class="text-white font-bold">35%</div>
        </div>
        <div class="bg-dark-bg/50 rounded-xl p-3">
          <div class="text-gray-400 text-xs mb-1">力度权重</div>
          <div class="text-white font-bold">35%</div>
        </div>
        <div class="bg-dark-bg/50 rounded-xl p-3">
          <div class="text-gray-400 text-xs mb-1">旋转权重</div>
          <div class="text-white font-bold">30%</div>
        </div>
      </div>
      <div class="mt-3 text-center text-gray-500 text-xs">
        额外加分：空心+8分 | 擦板+5分 | 命中+12分
      </div>
    </div>
  </div>
</template>
