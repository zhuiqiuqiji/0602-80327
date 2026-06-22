import { IDEAL_PARAMS, type ShotPosition } from '@/stores/gameStore';

export interface ShotAnalysis {
  angleScore: number;
  powerScore: number;
  spinScore: number;
  overallScore: number;
  angleDiff: number;
  powerDiff: number;
  spinDiff: number;
  isSwish: boolean;
  isBankShot: boolean;
}

export function useShotAnalysis() {
  function analyzeShot(
    angle: number,
    power: number,
    spin: number,
    position: ShotPosition,
    made: boolean,
    isSwish: boolean,
    isBankShot: boolean
  ): ShotAnalysis {
    const ideal = IDEAL_PARAMS[position];

    const angleDiff = Math.abs(angle - ideal.idealAngle);
    const angleScore = Math.max(0, Math.min(100, 100 - angleDiff * 1.8));

    const powerDiff = Math.abs(power - ideal.idealPower);
    const powerScore = Math.max(0, Math.min(100, 100 - powerDiff * 1.2));

    const spinDiff = Math.abs(spin - ideal.idealSpin);
    const spinScore = Math.max(0, Math.min(100, 100 - spinDiff * 4));

    let bonus = 0;
    if (isSwish) bonus += 8;
    if (isBankShot && position === 'midRange') bonus += 5;
    if (made) bonus += 12;

    const overallScore = Math.min(100, Math.round(
      angleScore * 0.35 + powerScore * 0.35 + spinScore * 0.3 + bonus
    ));

    return {
      angleScore: Math.round(angleScore),
      powerScore: Math.round(powerScore),
      spinScore: Math.round(spinScore),
      overallScore,
      angleDiff,
      powerDiff,
      spinDiff,
      isSwish,
      isBankShot,
    };
  }

  function getScoreColor(score: number): string {
    if (score >= 90) return 'text-yellow-400';
    if (score >= 80) return 'text-green-400';
    if (score >= 70) return 'text-blue-400';
    if (score >= 60) return 'text-orange-400';
    return 'text-red-400';
  }

  function getScoreGradient(score: number): string {
    if (score >= 90) return 'from-yellow-400 to-yellow-600';
    if (score >= 80) return 'from-green-400 to-green-600';
    if (score >= 70) return 'from-blue-400 to-blue-600';
    if (score >= 60) return 'from-orange-400 to-orange-600';
    return 'from-red-400 to-red-600';
  }

  return {
    analyzeShot,
    getScoreColor,
    getScoreGradient,
  };
}
