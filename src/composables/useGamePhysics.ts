import { ref } from 'vue';
import type { Point } from '@/utils/collision';

export interface TrajectoryPoint {
  x: number;
  y: number;
}

export interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  spin: number;
  rotation: number;
  isFlying: boolean;
  hasHitRim: boolean;
  hasHitBackboard: boolean;
  trail: { x: number; y: number; alpha: number }[];
}

export function useGamePhysics() {
  const GRAVITY = 0.45;
  const VELOCITY_MULTIPLIER = 0.18;
  const AIR_RESISTANCE = 0.998;
  const MAGNUS_FACTOR = 0.0025;
  const TRAIL_LENGTH = 15;

  const ball = ref<BallState>({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    spin: 0,
    rotation: 0,
    isFlying: false,
    hasHitRim: false,
    hasHitBackboard: false,
    trail: [],
  });

  function calculateTrajectory(
    angle: number,
    power: number,
    startX: number,
    startY: number,
    spin: number = 8,
    steps: number = 100
  ): TrajectoryPoint[] {
    const points: TrajectoryPoint[] = [];
    const radians = (angle * Math.PI) / 180;
    const velocity = power * VELOCITY_MULTIPLIER;
    let simVx = velocity * Math.cos(radians);
    let simVy = velocity * Math.sin(radians);
    let simX = startX;
    let simY = startY;

    for (let i = 0; i < steps; i++) {
      if (i % 2 === 0) {
        points.push({ x: simX, y: simY });
      }

      const magnusEffect = spin * MAGNUS_FACTOR;
      simVy -= GRAVITY - magnusEffect;
      simVx *= AIR_RESISTANCE;
      simVy *= AIR_RESISTANCE;
      simX += simVx;
      simY -= simVy;
    }

    return points;
  }

  function launchBall(
    angle: number,
    power: number,
    startX: number,
    startY: number,
    spin: number = 8
  ) {
    const radians = (angle * Math.PI) / 180;
    const velocity = power * VELOCITY_MULTIPLIER;

    ball.value = {
      x: startX,
      y: startY,
      vx: velocity * Math.cos(radians),
      vy: velocity * Math.sin(radians),
      spin,
      rotation: 0,
      isFlying: true,
      hasHitRim: false,
      hasHitBackboard: false,
      trail: [],
    };
  }

  function updateBallPosition(): Point {
    if (!ball.value.isFlying) {
      return { x: ball.value.x, y: ball.value.y };
    }

    ball.value.trail.unshift({ x: ball.value.x, y: ball.value.y, alpha: 1 });
    if (ball.value.trail.length > TRAIL_LENGTH) {
      ball.value.trail.pop();
    }
    ball.value.trail.forEach((t, i) => {
      t.alpha = 1 - (i / TRAIL_LENGTH) * 0.8;
    });

    const magnusEffect = ball.value.spin * MAGNUS_FACTOR;
    ball.value.vy -= GRAVITY - magnusEffect;

    ball.value.vx *= AIR_RESISTANCE;
    ball.value.vy *= AIR_RESISTANCE;

    ball.value.x += ball.value.vx;
    ball.value.y -= ball.value.vy;
    ball.value.rotation += ball.value.spin;

    return { x: ball.value.x, y: ball.value.y };
  }

  function applyBounce(bounceFactor: number = 0.5) {
    ball.value.vy = -ball.value.vy * bounceFactor;
    ball.value.vx *= bounceFactor;
    ball.value.spin *= 0.8;
  }

  function applyBackboardBounce() {
    const spinEffect = ball.value.spin * 0.12;
    ball.value.vx = -ball.value.vx * 0.65 - spinEffect;
    ball.value.vy *= 0.85;
    ball.value.spin *= 0.7;
    ball.value.hasHitBackboard = true;
  }

  function applyRimBounce(side: 'left' | 'right' | 'top') {
    if (side === 'left') {
      ball.value.vx = Math.abs(ball.value.vx) * 0.6;
      ball.value.spin = -ball.value.spin * 0.5;
    } else if (side === 'right') {
      ball.value.vx = -Math.abs(ball.value.vx) * 0.6;
      ball.value.spin = -ball.value.spin * 0.5;
    } else {
      ball.value.vy = -ball.value.vy * 0.5;
    }
    ball.value.hasHitRim = true;
  }

  function stopBall() {
    ball.value.isFlying = false;
    ball.value.vx = 0;
    ball.value.vy = 0;
    ball.value.spin = 0;
    ball.value.trail = [];
  }

  function resetBall(x: number, y: number) {
    ball.value = {
      x,
      y,
      vx: 0,
      vy: 0,
      spin: 0,
      rotation: 0,
      isFlying: false,
      hasHitRim: false,
      hasHitBackboard: false,
      trail: [],
    };
  }

  return {
    ball,
    GRAVITY,
    calculateTrajectory,
    launchBall,
    updateBallPosition,
    applyBounce,
    applyBackboardBounce,
    applyRimBounce,
    stopBall,
    resetBall,
  };
}
