import { IDEAL_PARAMS, type ShotPosition, type GameMode } from '@/stores/gameStore';
import type { ShotAnalysis } from './useShotAnalysis';

export interface AIFeedback {
  suggestions: string[];
  encouragement: string;
  trainingRecommendation: GameMode | null;
  emoji: string;
}

const ENCOURAGEMENTS = [
  { score: 90, text: '完美出手！你就是神射手！🏆', emoji: '🤩' },
  { score: 80, text: '非常棒！继续保持这个手感！🔥', emoji: '😎' },
  { score: 70, text: '不错的出手！再专注一点就完美了！💪', emoji: '😊' },
  { score: 60, text: '还可以，调整一下会更好！🎯', emoji: '🤔' },
  { score: 0, text: '别灰心，每个神射手都是从这里开始的！📈', emoji: '💡' },
];

export function useAICoach() {
  function generateFeedback(
    analysis: ShotAnalysis,
    position: ShotPosition,
    made: boolean,
    combo: number
  ): AIFeedback {
    const suggestions: string[] = [];
    const ideal = IDEAL_PARAMS[position];

    if (analysis.angleScore < 75) {
      if (analysis.angleDiff > 12) {
        suggestions.push(`角度偏差较大，理想角度约 ${ideal.idealAngle}°，建议调整${analysis.angleDiff > 0 ? '降低' : '提高'}出手弧度`);
      } else if (analysis.angleDiff > 6) {
        suggestions.push(`角度微调即可，理想角度 ${ideal.idealAngle}°`);
      }
    } else if (analysis.angleScore >= 90) {
      suggestions.push('角度控制非常精准！保持这个出手弧度');
    }

    if (analysis.powerScore < 75) {
      if (analysis.powerDiff > 15) {
        suggestions.push(`力度控制需要加强，理想力度约 ${ideal.idealPower}%`);
      } else if (analysis.powerDiff > 8) {
        suggestions.push(`力度稍${analysis.powerDiff > 0 ? '大' : '小'}，理想力度 ${ideal.idealPower}%`);
      }
    } else if (analysis.powerScore >= 90) {
      suggestions.push('力度控制非常出色！');
    }

    if (analysis.spinScore < 70) {
      suggestions.push('注意手腕发力，适当的后旋能提高进球概率');
    }

    if (analysis.isSwish) {
      suggestions.push('🎯 空心入网！完美的进球轨迹');
    }

    if (analysis.isBankShot && made) {
      suggestions.push('🎱 漂亮的擦板进球！');
    }

    if (combo >= 5) {
      suggestions.push(`🔥 ${combo}连击！手感火热，继续保持！`);
    }

    if (suggestions.length === 0 || (analysis.overallScore >= 85 && made)) {
      suggestions.push('完美的出手！保持这个节奏，你就是下一个库里！');
    }

    const encouragement = ENCOURAGEMENTS.find(e => analysis.overallScore >= e.score) || ENCOURAGEMENTS[ENCOURAGEMENTS.length - 1];

    let trainingRecommendation: GameMode | null = null;
    if (analysis.angleScore < 70) {
      trainingRecommendation = 'fixed';
    } else if (analysis.powerScore < 70) {
      trainingRecommendation = 'fixed';
    } else if (combo < 3 && made) {
      trainingRecommendation = 'quick';
    } else if (analysis.overallScore >= 85) {
      trainingRecommendation = 'threePoint';
    }

    return {
      suggestions,
      encouragement: encouragement.text,
      trainingRecommendation,
      emoji: encouragement.emoji,
    };
  }

  function getGameSessionSummary(
    hitRate: number,
    avgScore: number,
    maxCombo: number
  ): { summary: string; improvements: string[] } {
    const improvements: string[] = [];
    let summary = '';

    if (hitRate >= 70) {
      summary = '出色的训练表现！你的投篮技术正在稳步提升。';
    } else if (hitRate >= 50) {
      summary = '不错的训练！继续保持，你正在进步。';
    } else {
      summary = '继续努力！每一次训练都是进步的机会。';
    }

    if (hitRate < 50) {
      improvements.push('建议加强定点训练，提高基础命中率');
    }
    if (avgScore < 70) {
      improvements.push('关注出手角度和力度的稳定性');
    }
    if (maxCombo < 3) {
      improvements.push('尝试保持专注，提高连续命中能力');
    }

    return { summary, improvements };
  }

  return {
    generateFeedback,
    getGameSessionSummary,
  };
}
