export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface HoopConfig {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CollisionResult {
  result: 'made' | 'rim' | 'none';
  isSwish: boolean;
  isBankShot: boolean;
  rimSide?: 'left' | 'right' | 'top';
}

export function checkHoopCollision(
  ballX: number,
  ballY: number,
  ballRadius: number,
  hoop: HoopConfig,
  hasHitRim: boolean,
  hasHitBackboard: boolean,
  vy: number
): CollisionResult {
  const hoopLeft = hoop.x - hoop.width / 2;
  const hoopRight = hoop.x + hoop.width / 2;
  const hoopTop = hoop.y;
  const hoopBottom = hoop.y + hoop.height;

  const ballLeft = ballX - ballRadius;
  const ballRight = ballX + ballRadius;
  const ballTop = ballY - ballRadius;
  const ballBottom = ballY + ballRadius;

  const isSwish = !hasHitRim && !hasHitBackboard;
  const isBankShot = hasHitBackboard;

  if (
    ballX > hoopLeft + ballRadius * 0.25 &&
    ballX < hoopRight - ballRadius * 0.25 &&
    ballY > hoopTop + 3 &&
    ballY < hoopBottom - 3 &&
    vy > 0
  ) {
    return { result: 'made', isSwish, isBankShot };
  }

  let rimSide: 'left' | 'right' | 'top' | undefined;

  if (ballRight > hoopLeft - 3 && ballLeft < hoopLeft + 5 &&
      ballBottom > hoopTop - 5 && ballTop < hoopTop + 10) {
    rimSide = 'left';
  } else if (ballLeft < hoopRight + 3 && ballRight > hoopRight - 5 &&
             ballBottom > hoopTop - 5 && ballTop < hoopTop + 10) {
    rimSide = 'right';
  } else if (
    ballRight > hoopLeft &&
    ballLeft < hoopRight &&
    ballBottom > hoopTop - 3 &&
    ballTop < hoopTop + 5
  ) {
    rimSide = 'top';
  }

  if (rimSide) {
    return { result: 'rim', isSwish: false, isBankShot, rimSide };
  }

  return { result: 'none', isSwish: false, isBankShot };
}

export function checkBackboardCollision(
  ballX: number,
  ballY: number,
  ballRadius: number,
  backboard: Rect
): boolean {
  return (
    ballX + ballRadius > backboard.x &&
    ballX - ballRadius < backboard.x + backboard.width &&
    ballY + ballRadius > backboard.y &&
    ballY - ballRadius < backboard.y + backboard.height
  );
}

export function checkGroundCollision(
  ballY: number,
  ballRadius: number,
  groundY: number
): boolean {
  return ballY + ballRadius >= groundY;
}

export function calculateBounceVelocity(
  vx: number,
  vy: number,
  bounceFactor: number = 0.6
): { vx: number; vy: number } {
  return {
    vx: vx * bounceFactor,
    vy: -vy * bounceFactor,
  };
}
