import type { RiskAssessment, User } from '../types/assessment';

export class RiskAssessmentService {
  static async assessRisk(
    userUuid: string,
    assessmentData: {
      phq9Responses?: number[];
      gad7Responses?: number[];
      freeTextResponse?: string;
      urgencyLevel?: number;
    }
  ): Promise<RiskAssessment> {
    try {
      const assessment: RiskAssessment = {
        assessment_id: crypto.randomUUID(),
        user_uuid: userUuid,
        risk_indicators: [],
        overall_risk: 'low',
        timestamp: new Date()
      };

      // Calculate PHQ-9 score (depression)
      if (assessmentData.phq9Responses) {
        assessment.phq9_score = assessmentData.phq9Responses.reduce((sum, score) => sum + score, 0);
      }

      // Calculate GAD-7 score (anxiety)
      if (assessmentData.gad7Responses) {
        assessment.gad7_score = assessmentData.gad7Responses.reduce((sum, score) => sum + score, 0);
      }

      // Analyze text responses for crisis indicators
      if (assessmentData.freeTextResponse) {
        const textRiskIndicators = await this.analyzeTextForRisk(assessmentData.freeTextResponse);
        assessment.risk_indicators.push(...textRiskIndicators);
      }

      // Determine overall risk level
      assessment.overall_risk = this.calculateOverallRisk(assessment);

      // Store assessment (anonymized)
      await this.storeRiskAssessment(assessment);

      // Trigger alerts for high-risk cases
      if (assessment.overall_risk === 'crisis' || assessment.overall_risk === 'high') {
        await this.triggerRiskAlert(assessment);
      }

      return assessment;
    } catch (error) {
      console.error('Risk assessment failed:', error);
      throw error;
    }
  }

  private static async analyzeTextForRisk(text: string): Promise<string[]> {
    const riskIndicators: string[] = [];
    const textLower = text.toLowerCase();

    // Crisis keywords detection
    const crisisKeywords = [
      'suicide', 'kill myself', 'end it all', 'not worth living',
      'hurt myself', 'self harm', 'hopeless', 'worthless'
    ];

    const highRiskKeywords = [
      'depressed', 'anxious', 'panic', 'overwhelmed',
      'can\'t cope', 'struggling', 'exhausted'
    ];

    crisisKeywords.forEach(keyword => {
      if (textLower.includes(keyword)) {
        riskIndicators.push(`crisis_keyword_${keyword.replace(' ', '_')}`);
      }
    });

    highRiskKeywords.forEach(keyword => {
      if (textLower.includes(keyword)) {
        riskIndicators.push(`high_risk_keyword_${keyword.replace(' ', '_')}`);
      }
    });

    return riskIndicators;
  }

  private static calculateOverallRisk(assessment: RiskAssessment): 'low' | 'medium' | 'high' | 'crisis' {
    // Crisis indicators take highest priority
    const hasCrisisIndicators = assessment.risk_indicators.some(indicator => 
      indicator.startsWith('crisis_keyword_')
    );
    if (hasCrisisIndicators) return 'crisis';

    // High PHQ-9 or GAD-7 scores
    if ((assessment.phq9_score && assessment.phq9_score >= 20) ||
        (assessment.gad7_score && assessment.gad7_score >= 15)) {
      return 'high';
    }

    // Moderate scores
    if ((assessment.phq9_score && assessment.phq9_score >= 10) ||
        (assessment.gad7_score && assessment.gad7_score >= 10)) {
      return 'medium';
    }

    // Multiple high-risk indicators
    const highRiskCount = assessment.risk_indicators.filter(indicator =>
      indicator.startsWith('high_risk_keyword_')
    ).length;
    
    if (highRiskCount >= 3) return 'high';
    if (highRiskCount >= 1) return 'medium';

    return 'low';
  }

  private static async storeRiskAssessment(assessment: RiskAssessment): Promise<void> {
    // Database storage implementation
  }

  private static async triggerRiskAlert(assessment: RiskAssessment): Promise<void> {
    // Notify crisis response team
    console.log(`RISK ALERT: User ${assessment.user_uuid} assessed as ${assessment.overall_risk}`);
  }
}