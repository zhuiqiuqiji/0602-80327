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
  rotation: number;
  isFlying: boolean;
}

export function useGamePhysics() {
  const GRAVITY = 0.45;
  const VELOCITY_MULTIPLIER = 0.18;
  const ROTATION_SPEED = 8;

  const ball = ref<BallState>({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    rotation: 0,
    isFlying: false,
  });

  function calculateTrajectory(
    angle: number,
    power: number,
    startX: number,
    startY: number,
    steps: number = 80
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
      simVy -= GRAVITY;
      simX += simVx;
      simY -= simVy;
    }

    return points;
  }

  function launchBall(angle: number, power: number, startX: number, startY: number) {
    const radians = (angle * Math.PI) / 180;
    const velocity = power * VELOCITY_MULTIPLIER;

    ball.value = {
      x: startX,
      y: startY,
      vx: velocity * Math.cos(radians),
      vy: velocity * Math.sin(radians),
      rotation: 0,
      isFlying: true,
    };
  }

  function updateBallPosition(): Point {
    if (!ball.value.isFlying) {
      return { x: ball.value.x, y: ball.value.y };
    }

    ball.value.vy -= GRAVITY;
    ball.value.x += ball.value.vx;
    ball.value.y -= ball.value.vy;
    ball.value.rotation += ROTATION_SPEED;

    return { x: ball.value.x, y: ball.value.y };
  }

  function applyBounce(bounceFactor: number = 0.5) {
    ball.value.vy = -ball.value.vy * bounceFactor;
    ball.value.vx *= bounceFactor;
  }

  function applyBackboardBounce() {
    ball.value.vx = -ball.value.vx * 0.6;
    ball.value.vy *= 0.8;
  }

  function stopBall() {
    ball.value.isFlying = false;
    ball.value.vx = 0;
    ball.value.vy = 0;
  }

  function resetBall(x: number, y: number) {
    ball.value = {
      x,
      y,
      vx: 0,
      vy: 0,
      rotation: 0,
      isFlying: false,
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
    stopBall,
    resetBall,
  };
}
