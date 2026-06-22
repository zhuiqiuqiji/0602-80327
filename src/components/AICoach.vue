<script setup lang="ts">
import { ref, watch } from 'vue';

interface Props {
  suggestions: string[];
  encouragement: string;
  trainingRecommendation: string;
  emoji: string;
}

const props = defineProps<Props>();

const showSuggestions = ref(false);
const isTyping = ref(false);

watch(
  () => props.suggestions,
  () => {
    showSuggestions.value = false;
    isTyping.value = true;
    setTimeout(() => {
      isTyping.value = false;
      showSuggestions.value = true;
    }, 800);
  }
);

function getSeverityClass(suggestion: string): string {
  if (suggestion.includes('理想') || suggestion.includes('完美') || suggestion.includes('保持')) {
    return 'border-l-green-500 bg-green-500/5';
  }
  if (suggestion.includes('建议') || suggestion.includes('稍微') || suggestion.includes('调整')) {
    return 'border-l-yellow-500 bg-yellow-500/5';
  }
  return 'border-l-red-500 bg-red-500/5';
}
</script>

<template>
  <div class="bg-dark-card/90 backdrop-blur rounded-2xl p-6 border border-white/10 shadow-xl">
    <div class="flex items-start gap-4 mb-6">
      <div class="w-16 h-16 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-2xl flex items-center justify-center text-4xl shadow-lg animate-bounce">
        {{ emoji }}
      </div>
      <div class="flex-1">
        <div class="flex items-center gap-2 mb-2">
          <h3 class="text-xl font-bold text-white">AI 篮球教练</h3>
          <span class="px-2 py-0.5 bg-cyan-500/20 text-cyan-400 rounded text-xs font-bold">
            实时分析
          </span>
        </div>
        <p class="text-white/90 text-lg leading-relaxed">{{ encouragement }}</p>
      </div>
    </div>

    <div class="mb-6">
      <h4 class="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
        <span>💡</span> 改进建议
      </h4>
      
      <div v-if="isTyping" class="space-y-2">
        <div class="h-8 bg-gray-700/30 rounded-lg animate-pulse" />
        <div class="h-8 bg-gray-700/30 rounded-lg animate-pulse w-3/4" />
      </div>

      <div v-else-if="showSuggestions" class="space-y-2">
        <div
          v-for="(suggestion, index) in suggestions"
          :key="index"
          class="p-3 rounded-lg border-l-4 transition-all duration-300 hover:translate-x-1"
          :class="getSeverityClass(suggestion)"
          :style="{ animationDelay: `${index * 100}ms` }"
        >
          <p class="text-white/90 text-sm">{{ suggestion }}</p>
        </div>
      </div>
    </div>

    <div class="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-xl p-4 border border-cyan-500/20">
      <h4 class="text-sm font-bold text-cyan-400 mb-2 flex items-center gap-2">
        <span>🎯</span> 训练推荐
      </h4>
      <p class="text-white/80 text-sm">{{ trainingRecommendation }}</p>
    </div>

    <div class="mt-4 grid grid-cols-4 gap-2">
      <div class="text-center p-2 bg-dark-bg/50 rounded-lg">
        <div class="text-lg">📐</div>
        <div class="text-gray-400 text-xs">角度分析</div>
      </div>
      <div class="text-center p-2 bg-dark-bg/50 rounded-lg">
        <div class="text-lg">💪</div>
        <div class="text-gray-400 text-xs">力度控制</div>
      </div>
      <div class="text-center p-2 bg-dark-bg/50 rounded-lg">
        <div class="text-lg">🌀</div>
        <div class="text-gray-400 text-xs">旋转技巧</div>
      </div>
      <div class="text-center p-2 bg-dark-bg/50 rounded-lg">
        <div class="text-lg">🎯</div>
        <div class="text-gray-400 text-xs">稳定性</div>
      </div>
    </div>
  </div>
</template>
