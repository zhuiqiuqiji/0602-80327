<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, computed } from 'vue';
import { useGameStore, IDEAL_PARAMS } from '@/stores/gameStore';
import { useGamePhysics } from '@/composables/useGamePhysics';
import { useAnimation } from '@/composables/useAnimation';
import { useShotAnalysis } from '@/composables/useShotAnalysis';
import { useAICoach } from '@/composables/useAICoach';
import {
  checkHoopCollision,
  checkBackboardCollision,
  checkGroundCollision,
  type HoopConfig,
  type Rect,
} from '@/utils/collision';

const emit = defineEmits<{
  (e: 'shot-complete', data: {
    made: boolean;
    spin: number;
    isSwish: boolean;
    isBankShot: boolean;
    hitRim: boolean;
    analysis: {
      angleScore: number;
      powerScore: number;
      spinScore: number;
      overallScore: number;
    };
    aiFeedback: string;
  }): void;
}>();

const gameStore = useGameStore();
const { ball, calculateTrajectory, launchBall, updateBallPosition, applyBounce, applyBackboardBounce, applyRimBounce, stopBall, resetBall } = useGamePhysics();
const { netSwingAngle, particles, triggerNetSwing, createParticles, updateParticles, drawParticles } = useAnimation();
const { analyzeShot } = useShotAnalysis();
const { generateFeedback } = useAICoach();

const canvasRef = ref<HTMLCanvasElement | null>(null);
const containerRef = ref<HTMLDivElement | null>(null);
const animationFrameId = ref<number | null>(null);

const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 500;
const BALL_RADIUS = 15;
const GROUND_Y = CANVAS_HEIGHT - 60;

const hoopConfig = computed<HoopConfig>(() => ({
  x: 750,
  y: 200,
  width: 55,
  height: 15,
}));

const backboardConfig = computed<Rect>(() => ({
  x: 780,
  y: 150,
  width: 15,
  height: 120,
}));

const playerX = computed(() => gameStore.positions[gameStore.currentPosition].x);
const playerY = GROUND_Y - 80;
const ballStartX = computed(() => playerX.value + 30);
const ballStartY = computed(() => playerY - 20);

const currentSpin = computed(() => IDEAL_PARAMS[gameStore.currentPosition].idealSpin);

const trajectoryPoints = computed(() => {
  if (gameStore.isCharging && gameStore.power > 0) {
    return calculateTrajectory(
      gameStore.angle,
      gameStore.power,
      ballStartX.value,
      ballStartY.value,
      currentSpin.value
    );
  }
  return [];
});

const isThreePointMode = computed(() => gameStore.currentMode === 'threePoint');

function drawBackground(ctx: CanvasRenderingContext2D) {
  const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  
  if (isThreePointMode.value) {
    gradient.addColorStop(0, '#0a1628');
    gradient.addColorStop(0.5, '#1D428A');
    gradient.addColorStop(1, '#2d5a8a');
  } else {
    gradient.addColorStop(0, '#1a0f0a');
    gradient.addColorStop(0.5, '#2C1810');
    gradient.addColorStop(1, '#3d2317');
  }
  
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const spotlight = ctx.createRadialGradient(
    CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, 0,
    CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, 400
  );
  spotlight.addColorStop(0, isThreePointMode.value ? 'rgba(200, 100, 100, 0.2)' : 'rgba(255, 200, 100, 0.15)');
  spotlight.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = spotlight;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.fillStyle = '#8B4513';
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);

  ctx.strokeStyle = '#654321';
  ctx.lineWidth = 1;
  for (let i = 0; i < CANVAS_WIDTH; i += 30) {
    ctx.beginPath();
    ctx.moveTo(i, GROUND_Y);
    ctx.lineTo(i + 15, CANVAS_HEIGHT);
    ctx.stroke();
  }

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.moveTo(50, GROUND_Y);
  ctx.lineTo(50, GROUND_Y - 100);
  ctx.arc(100, GROUND_Y - 100, 50, Math.PI, 0);
  ctx.lineTo(150, GROUND_Y);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  for (let i = 0; i < 8; i++) {
    const x = 200 + i * 80 + Math.sin(Date.now() / 2000 + i) * 5;
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y - 10, 15, 25, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isThreePointMode.value) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(750, GROUND_Y, 237, Math.PI, 0);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawPlayer(ctx: CanvasRenderingContext2D) {
  const x = playerX.value;
  const y = playerY;

  ctx.fillStyle = '#1a1a2e';
  ctx.beginPath();
  ctx.ellipse(x, y + 50, 25, 40, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isThreePointMode.value ? '#1D428A' : '#e74c3c';
  ctx.beginPath();
  ctx.ellipse(x, y + 35, 22, 30, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 16px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('23', x, y + 40);

  ctx.fillStyle = '#FFDAB9';
  ctx.beginPath();
  ctx.arc(x, y, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2C1810';
  ctx.beginPath();
  ctx.arc(x - 6, y - 3, 3, 0, Math.PI * 2);
  ctx.arc(x + 6, y - 3, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#FFDAB9';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 15, y + 20);
  const armAngle = (gameStore.angle * Math.PI) / 180;
  ctx.lineTo(
    x + 15 + Math.cos(armAngle) * 35,
    y + 20 - Math.sin(armAngle) * 35
  );
  ctx.stroke();
}

function drawHoop(ctx: CanvasRenderingContext2D) {
  const hoop = hoopConfig.value;
  const backboard = backboardConfig.value;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(backboard.x, backboard.y, backboard.width, backboard.height);
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 2;
  ctx.strokeRect(backboard.x, backboard.y, backboard.width, backboard.height);

  ctx.strokeStyle = '#FF0000';
  ctx.lineWidth = 2;
  ctx.strokeRect(backboard.x - 20, backboard.y + 40, 20, 30);

  ctx.fillStyle = '#C0C0C0';
  ctx.beginPath();
  ctx.ellipse(hoop.x, hoop.y, hoop.width / 2, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#808080';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.save();
  ctx.translate(hoop.x, hoop.y);
  ctx.rotate((netSwingAngle.value * Math.PI) / 180);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 1.5;
  const netSegments = 8;
  const netDepth = 50;

  for (let i = 0; i <= netSegments; i++) {
    const startX = -hoop.width / 2 + (hoop.width * i) / netSegments;
    const endX = -hoop.width / 4 + (hoop.width / 2 * i) / netSegments;
    ctx.beginPath();
    ctx.moveTo(startX, 0);
    ctx.quadraticCurveTo(startX + (endX - startX) / 2, netDepth / 2, endX, netDepth);
    ctx.stroke();
  }

  for (let i = 1; i < 4; i++) {
    const y = (netDepth * i) / 4;
    const widthAtY = hoop.width / 2 - (hoop.width / 4 * i) / 4;
    ctx.beginPath();
    ctx.moveTo(-widthAtY, y);
    ctx.lineTo(widthAtY, y);
    ctx.stroke();
  }

  ctx.restore();

  ctx.strokeStyle = '#8B4513';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(backboard.x + backboard.width / 2, backboard.y);
  ctx.lineTo(backboard.x + backboard.width / 2, 50);
  ctx.lineTo(CANVAS_WIDTH - 50, 50);
  ctx.stroke();
}

function drawTrajectory(ctx: CanvasRenderingContext2D) {
  if (trajectoryPoints.value.length < 2) return;

  ctx.strokeStyle = 'rgba(255, 107, 53, 0.6)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(trajectoryPoints.value[0].x, trajectoryPoints.value[0].y);

  for (let i = 1; i < trajectoryPoints.value.length; i++) {
    const point = trajectoryPoints.value[i];
    if (point.y < GROUND_Y - BALL_RADIUS) {
      ctx.lineTo(point.x, point.y);
    } else {
      break;
    }
  }
  ctx.stroke();
  ctx.setLineDash([]);

  trajectoryPoints.value.forEach((point, i) => {
    if (i % 3 === 0 && point.y < GROUND_Y - BALL_RADIUS) {
      ctx.fillStyle = `rgba(255, 107, 53, ${0.8 - i * 0.02})`;
      ctx.beginPath();
      ctx.arc(point.x, point.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const ideal = IDEAL_PARAMS[gameStore.currentPosition];
  if (gameStore.angle >= ideal.minAngle && gameStore.angle <= ideal.maxAngle) {
    ctx.fillStyle = 'rgba(46, 125, 50, 0.3)';
    ctx.fillRect(10, GROUND_Y - 30, 100, 20);
    ctx.fillStyle = '#2E7D32';
    ctx.font = '12px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('✓ 角度理想', 15, GROUND_Y - 15);
  }
}

function drawBallTrail(ctx: CanvasRenderingContext2D) {
  const b = ball.value;
  if (!b.isFlying || b.trail.length < 2) return;

  for (let i = b.trail.length - 1; i >= 0; i--) {
    const t = b.trail[i];
    const size = BALL_RADIUS * (1 - i / b.trail.length) * 0.6;
    
    ctx.save();
    ctx.globalAlpha = t.alpha * 0.4;
    ctx.fillStyle = '#FF8C42';
    ctx.beginPath();
    ctx.arc(t.x, t.y, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawBall(ctx: CanvasRenderingContext2D) {
  const b = ball.value;

  drawBallTrail(ctx);

  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate((b.rotation * Math.PI) / 180);

  const gradient = ctx.createRadialGradient(-5, -5, 0, 0, 0, BALL_RADIUS);
  gradient.addColorStop(0, '#FF8C42');
  gradient.addColorStop(0.5, '#FF6B35');
  gradient.addColorStop(1, '#D35400');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, BALL_RADIUS, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#2C1810';
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(-BALL_RADIUS, 0);
  ctx.lineTo(BALL_RADIUS, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, -BALL_RADIUS);
  ctx.lineTo(0, BALL_RADIUS);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, BALL_RADIUS, -Math.PI / 4, Math.PI / 4);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, BALL_RADIUS, (3 * Math.PI) / 4, (5 * Math.PI) / 4);
  ctx.stroke();

  ctx.restore();

  if (b.isFlying) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(b.x, GROUND_Y - 2, BALL_RADIUS * 0.8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMoneyBallIndicator(ctx: CanvasRenderingContext2D) {
  if (!isThreePointMode.value || !gameStore.isMoneyBallCurrent) return;
  
  ctx.save();
  ctx.globalAlpha = 0.8;
  
  const gradient = ctx.createRadialGradient(
    ballStartX.value, ballStartY.value - 50, 0,
    ballStartX.value, ballStartY.value - 50, 40
  );
  gradient.addColorStop(0, 'rgba(255, 215, 0, 0.8)');
  gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(ballStartX.value, ballStartY.value - 50, 40, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = '#FFD700';
  ctx.font = 'bold 14px Noto Sans SC';
  ctx.textAlign = 'center';
  ctx.fillText('💰 花球', ballStartX.value, ballStartY.value - 45);
  
  ctx.restore();
}

function checkCollisions() {
  const b = ball.value;
  const hoop = hoopConfig.value;
  const backboard = backboardConfig.value;

  if (!b.hasHitBackboard && checkBackboardCollision(b.x, b.y, BALL_RADIUS, backboard)) {
    applyBackboardBounce();
    createParticles(b.x, b.y, 8, '#FFFFFF');
  }

  const hoopResult = checkHoopCollision(
    b.x, b.y, BALL_RADIUS, hoop,
    b.hasHitRim, b.hasHitBackboard, b.vy
  );

  if (hoopResult.result === 'made') {
    triggerNetSwing();
    
    const particleColor = hoopResult.isSwish ? '#FFD700' : '#2E7D32';
    const particleCount = hoopResult.isSwish ? 25 : 15;
    createParticles(hoop.x, hoop.y + 25, particleCount, particleColor);
    
    if (hoopResult.isSwish) {
      createParticles(hoop.x, hoop.y, 10, '#FFFFFF');
    }

    const analysis = analyzeShot(
      gameStore.angle,
      gameStore.power,
      b.spin,
      gameStore.currentPosition,
      true,
      hoopResult.isSwish,
      hoopResult.isBankShot
    );

    const aiFeedback = generateFeedback(analysis, gameStore.currentPosition, true, gameStore.combo);

    stopBall();
    
    setTimeout(() => {
      emit('shot-complete', {
        made: true,
        spin: b.spin,
        isSwish: hoopResult.isSwish,
        isBankShot: hoopResult.isBankShot,
        hitRim: b.hasHitRim,
        analysis,
        aiFeedback: aiFeedback.suggestions.join(' | '),
      });
      resetBall(ballStartX.value, ballStartY.value);
    }, 800);
    
    return;
  }

  if (hoopResult.result === 'rim' && hoopResult.rimSide) {
    applyRimBounce(hoopResult.rimSide);
    createParticles(b.x, b.y, 5, '#C0C0C0');
  }

  if (checkGroundCollision(b.y, BALL_RADIUS, GROUND_Y)) {
    if (Math.abs(b.vy) < 2) {
      stopBall();
      
      const analysis = analyzeShot(
        gameStore.angle,
        gameStore.power,
        b.spin,
        gameStore.currentPosition,
        false,
        false,
        b.hasHitBackboard
      );

      const aiFeedback = generateFeedback(analysis, gameStore.currentPosition, false, gameStore.combo);

      emit('shot-complete', {
        made: false,
        spin: b.spin,
        isSwish: false,
        isBankShot: b.hasHitBackboard,
        hitRim: b.hasHitRim,
        analysis,
        aiFeedback: aiFeedback.suggestions.join(' | '),
      });
      
      setTimeout(() => {
        resetBall(ballStartX.value, ballStartY.value);
      }, 500);
    } else {
      applyBounce(0.5);
      b.y = GROUND_Y - BALL_RADIUS;
      createParticles(b.x, GROUND_Y - BALL_RADIUS, 5, '#8B4513');
    }
  }

  if (b.x > CANVAS_WIDTH + 50 || b.x < -50) {
    stopBall();
    
    const analysis = analyzeShot(
      gameStore.angle,
      gameStore.power,
      b.spin,
      gameStore.currentPosition,
      false,
      false,
      b.hasHitBackboard
    );

    const aiFeedback = generateFeedback(analysis, gameStore.currentPosition, false, gameStore.combo);

    emit('shot-complete', {
      made: false,
      spin: b.spin,
      isSwish: false,
      isBankShot: b.hasHitBackboard,
      hitRim: b.hasHitRim,
      analysis,
      aiFeedback: aiFeedback.suggestions.join(' | '),
    });
    
    setTimeout(() => {
      resetBall(ballStartX.value, ballStartY.value);
    }, 300);
  }
}

function gameLoop() {
  const canvas = canvasRef.value;
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  drawBackground(ctx);
  drawPlayer(ctx);
  drawHoop(ctx);
  drawMoneyBallIndicator(ctx);

  if (!ball.value.isFlying) {
    drawTrajectory(ctx);
  }

  if (ball.value.isFlying) {
    updateBallPosition();
    checkCollisions();
  }

  updateParticles();
  drawBall(ctx);
  drawParticles(ctx);

  if (gameStore.showFlash) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  animationFrameId.value = requestAnimationFrame(gameLoop);
}

function shoot() {
  if (ball.value.isFlying || gameStore.gameStatus !== 'playing') return;
  if (gameStore.power === 0) return;

  launchBall(
    gameStore.angle,
    gameStore.power,
    ballStartX.value,
    ballStartY.value,
    currentSpin.value
  );
  gameStore.stopCharging();
}

watch(() => gameStore.currentPosition, () => {
  if (!ball.value.isFlying) {
    resetBall(ballStartX.value, ballStartY.value);
  }
});

watch(() => gameStore.isCharging, (charging) => {
  if (!charging && gameStore.power > 0) {
    shoot();
  }
});

onMounted(() => {
  resetBall(ballStartX.value, ballStartY.value);
  gameLoop();

  const handleKeyDown = (e: KeyboardEvent) => {
    if (gameStore.gameStatus !== 'playing') return;

    if (e.code === 'Space' && !e.repeat) {
      e.preventDefault();
      if (!ball.value.isFlying) {
        gameStore.startCharging();
      }
    }
    if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      gameStore.setAngle(gameStore.angle + 2);
    }
    if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      gameStore.setAngle(gameStore.angle - 2);
    }
  };

  const handleKeyUp = (e: KeyboardEvent) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (gameStore.isCharging) {
        gameStore.stopCharging();
      }
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
});

onUnmounted(() => {
  if (animationFrameId.value) {
    cancelAnimationFrame(animationFrameId.value);
  }
  window.removeEventListener('keydown', () => {});
  window.removeEventListener('keyup', () => {});
});
</script>

<template>
  <div 
    ref="containerRef" 
    class="relative w-full max-w-[900px] mx-auto rounded-xl overflow-hidden shadow-2xl border-4 transition-all duration-300"
    :class="isThreePointMode ? 'border-blue-500' : 'border-basketball-orange'"
  >
    <canvas
      ref="canvasRef"
      :width="CANVAS_WIDTH"
      :height="CANVAS_HEIGHT"
      class="w-full h-auto block"
    />
    <div
      v-if="gameStore.showFlash"
      class="absolute inset-0 bg-white/30 pointer-events-none animate-flash"
    />
  </div>
</template>
