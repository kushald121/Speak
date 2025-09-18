import { 
  AssessmentResult,
  PHQ9_THRESHOLDS,
  GAD7_THRESHOLDS,
  RiskLevel,
  PreferenceSelection
} from '../types/assessment';

export function calculatePHQ9Score(answers: number[]): { score: number; riskLevel: RiskLevel } {
  const score = answers.reduce((sum, val) => sum + val, 0);
  
  // Check for suicidal ideation (question 9)
  const suicidalIdeation = answers[8] > 1; // If answered "More than half the days" or "Nearly every day"
  
  if (suicidalIdeation) {
    return { score, riskLevel: 'crisis' };
  }

  let riskLevel: RiskLevel = 'minimal';
  if (score >= PHQ9_THRESHOLDS.severe) riskLevel = 'severe';
  else if (score >= PHQ9_THRESHOLDS.moderately_severe) riskLevel = 'moderately_severe';
  else if (score >= PHQ9_THRESHOLDS.moderate) riskLevel = 'moderate';
  else if (score >= PHQ9_THRESHOLDS.mild) riskLevel = 'mild';

  return { score, riskLevel };
}

export function calculateGAD7Score(answers: number[]): { score: number; riskLevel: RiskLevel } {
  const score = answers.reduce((sum, val) => sum + val, 0);
  
  let riskLevel: RiskLevel = 'minimal';
  if (score >= GAD7_THRESHOLDS.severe) riskLevel = 'severe';
  else if (score >= GAD7_THRESHOLDS.moderate) riskLevel = 'moderate';
  else if (score >= GAD7_THRESHOLDS.mild) riskLevel = 'mild';

  return { score, riskLevel };
}

export function calculateCombinedRiskLevel(
  phq9Result?: { score: number; riskLevel: RiskLevel },
  gad7Result?: { score: number; riskLevel: RiskLevel }
): RiskLevel {
  if (!phq9Result && !gad7Result) return 'minimal';
  
  if (phq9Result?.riskLevel === 'crisis') return 'crisis';
  
  const riskLevels = [
    phq9Result?.riskLevel || 'minimal',
    gad7Result?.riskLevel || 'minimal'
  ];
  
  if (riskLevels.includes('severe')) return 'severe';
  if (riskLevels.includes('moderately_severe')) return 'moderately_severe';
  if (riskLevels.includes('moderate')) return 'moderate';
  if (riskLevels.includes('mild')) return 'mild';
  
  return 'minimal';
}

export function calculatePriorityScore(assessment: AssessmentResult): number {
  let score = 0;
  
  // Base priority from risk level
  switch (assessment.combinedRiskLevel) {
    case 'crisis':
      score += 1000;
      break;
    case 'severe':
      score += 800;
      break;
    case 'moderately_severe':
      score += 600;
      break;
    case 'moderate':
      score += 400;
      break;
    case 'mild':
      score += 200;
      break;
    default:
      score += 100;
  }
  
  // Additional points for urgency
  if (assessment.preferences.urgency === 'crisis') score += 500;
  else if (assessment.preferences.urgency === 'urgent') score += 300;
  
  // Time decay factor (priority decreases over time, but not for crisis cases)
  const hoursSinceAssessment = (Date.now() - new Date(assessment.timestamp).getTime()) / (1000 * 60 * 60);
  if (assessment.combinedRiskLevel !== 'crisis') {
    score = score * Math.exp(-0.01 * hoursSinceAssessment); // Exponential decay
  }
  
  return Math.round(score);
}