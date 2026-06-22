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

export function checkHoopCollision(
  ballX: number,
  ballY: number,
  ballRadius: number,
  hoop: HoopConfig
): 'made' | 'rim' | 'none' {
  const hoopLeft = hoop.x - hoop.width / 2;
  const hoopRight = hoop.x + hoop.width / 2;
  const hoopTop = hoop.y;
  const hoopBottom = hoop.y + hoop.height;

  const ballLeft = ballX - ballRadius;
  const ballRight = ballX + ballRadius;
  const ballTop = ballY - ballRadius;
  const ballBottom = ballY + ballRadius;

  if (
    ballX > hoopLeft + ballRadius * 0.3 &&
    ballX < hoopRight - ballRadius * 0.3 &&
    ballY > hoopTop + 2 &&
    ballY < hoopBottom - 2
  ) {
    return 'made';
  }

  if (
    ballRight > hoopLeft - 3 &&
    ballLeft < hoopRight + 3 &&
    ballBottom > hoopTop - 3 &&
    ballTop < hoopTop + 8
  ) {
    return 'rim';
  }

  return 'none';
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
