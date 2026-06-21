<script setup lang="ts">
import { useGameStore } from '@/stores/gameStore';
import GameCanvas from '@/components/GameCanvas.vue';
import PowerBar from '@/components/PowerBar.vue';
import AngleIndicator from '@/components/AngleIndicator.vue';
import PositionSelector from '@/components/PositionSelector.vue';
import ScorePanel from '@/components/ScorePanel.vue';
import StatsPanel from '@/components/StatsPanel.vue';
import ResultModal from '@/components/ResultModal.vue';

const gameStore = useGameStore();

function handleShotMade() {
  gameStore.processShotResult(true);
}

function handleShotMissed() {
  gameStore.processShotResult(false);
}

function restartGame() {
  gameStore.startGame();
}

function startGame() {
  gameStore.startGame();
}
</script>

<template>
  <div class="min-h-screen py-4 px-2 sm:py-8 sm:px-4">
    <div class="max-w-7xl mx-auto">
      <header class="text-center mb-6">
        <h1 class="text-4xl sm:text-6xl font-bangers text-basketball-orange mb-2 tracking-wider">
          🏀 篮球投篮训练
        </h1>
        <p class="text-gray-400 text-sm sm:text-base">
          调整角度和力度，挑战你的投篮技巧！
        </p>
      </header>

      <div v-if="gameStore.gameStatus === 'idle'" class="max-w-md mx-auto">
        <div class="bg-basketball-dark/90 backdrop-blur-sm rounded-2xl p-8 border border-basketball-orange/30 shadow-2xl text-center">
          <div class="text-6xl mb-4 animate-bounce-slow">🏀</div>
          <h2 class="text-3xl font-bangers text-white mb-4">准备开始</h2>
          <div class="text-gray-300 text-left space-y-3 mb-6">
            <p class="flex items-center gap-2">
              <span class="text-basketball-orange">🎯</span>
              <span>三个投篮位置：罚球、中投、三分</span>
            </p>
            <p class="flex items-center gap-2">
              <span class="text-basketball-orange">⬆️⬇️</span>
              <span>上下键调整投篮角度</span>
            </p>
            <p class="flex items-center gap-2">
              <span class="text-basketball-orange">⏎</span>
              <span>按住空格键蓄力，松开发射</span>
            </p>
            <p class="flex items-center gap-2">
              <span class="text-basketball-orange">🔥</span>
              <span>连续命中获得COMBO加分</span>
            </p>
            <p class="flex items-center gap-2">
              <span class="text-basketball-orange">📊</span>
              <span>每轮10球，统计命中率</span>
            </p>
          </div>
          <button
            @click="startGame"
            class="w-full py-4 bg-gradient-to-r from-basketball-orange to-orange-500 text-white font-bold text-xl rounded-xl hover:from-orange-500 hover:to-basketball-orange transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-basketball-orange/50"
          >
            🎮 开始游戏
          </button>
        </div>
      </div>

      <div v-else class="space-y-4">
        <ScorePanel />

        <div class="grid lg:grid-cols-[1fr_280px] gap-4">
          <div>
            <GameCanvas
              @shot-made="handleShotMade"
              @shot-missed="handleShotMissed"
            />
            
            <div class="mt-4 grid sm:grid-cols-2 gap-4">
              <PowerBar />
              <AngleIndicator />
            </div>
          </div>

          <div class="space-y-4">
            <PositionSelector />
            <StatsPanel />
            
            <div class="bg-basketball-dark/90 backdrop-blur-sm rounded-xl p-4 border border-basketball-orange/30 shadow-lg">
              <h3 class="text-white font-bold text-sm mb-3 text-center">🎮 操作说明</h3>
              <div class="text-xs text-gray-400 space-y-2">
                <div class="flex justify-between">
                  <span>调整角度</span>
                  <kbd class="px-2 py-1 bg-gray-700 rounded text-white">↑/↓</kbd>
                </div>
                <div class="flex justify-between">
                  <span>蓄力投篮</span>
                  <kbd class="px-2 py-1 bg-gray-700 rounded text-white">空格</kbd>
                </div>
                <div class="flex justify-between">
                  <span>移动位置</span>
                  <span class="text-gray-300">点击按钮</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ResultModal @restart="restartGame" />

      <footer class="mt-8 text-center text-gray-500 text-xs">
        <p>🏀 Basketball Shooting Game | Vue 3 + Vite + Canvas</p>
      </footer>
    </div>
  </div>
</template>
