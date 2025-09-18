export interface User {
  user_uuid: string;
  anonymous_username: string;
  institution_id: string;
  risk_level: 'low' | 'medium' | 'high' | 'crisis';
  created_at: Date;
  last_active: Date;
}

export interface RiskAssessment {
  assessment_id: string;
  user_uuid: string;
  phq9_score?: number;
  gad7_score?: number;
  risk_indicators: string[];
  overall_risk: 'low' | 'medium' | 'high' | 'crisis';
  timestamp: Date;
}

export interface QuestionnaireResponse {
  type: 'PHQ9' | 'GAD7';
  answers: number[];
  score: number;
  timestamp: Date;
}

export type RiskLevel = 'low' | 'medium' | 'high' | 'crisis';

export interface PreferenceSelection {
  language: string;
  preferredMode: 'online' | 'in-person' | 'both';
  preferredGender?: 'male' | 'female' | 'no_preference';
  preferredTime?: 'morning' | 'afternoon' | 'evening';
  urgency: 'routine' | 'urgent' | 'crisis';
  specialties?: string[];
}

export interface AssessmentResult {
  phq9Score?: number;
  gad7Score?: number;
  combinedRiskLevel: RiskLevel;
  preferences: PreferenceSelection;
  timestamp: string;
  recommendedAction: 'routine' | 'urgent' | 'crisis';
  priorityScore: number;
}

// Scoring thresholds based on standard clinical guidelines
export const PHQ9_THRESHOLDS = {
  minimal: 4,
  mild: 9,
  moderate: 14,
  moderately_severe: 19,
  severe: 20,
  crisis: 27 // Custom threshold for crisis (any suicidal ideation or very severe symptoms)
};

export const GAD7_THRESHOLDS = {
  minimal: 4,
  mild: 9,
  moderate: 14,
  severe: 21
};

export interface CounselorAvailability {
  availableSlots: string[];
  currentLoad: number;
  maxLoad: number;
  specialties: string[];
  languages: string[];
  modes: ('online' | 'in-person')[];
  lastUpdated: string;
}

export interface CounselorAvailability {
  availableSlots: string[];
  currentLoad: number;
  maxLoad: number;
  specialties: string[];
  languages: string[];
  modes: ('online' | 'in-person')[];
  status: 'available' | 'busy' | 'offline';
}

export interface CounselorMatch {
  counselorId: string;
  matchScore: number;
  availableSlots: string[];
  estimatedWaitTime: number; // in minutes
  specialties: string[];
  languages: string[];
  modes: ('online' | 'in-person')[];
}

export interface PriorityQueueEntry {
  studentId: string;
  assessment: AssessmentResult;
  timestamp: string;
  priority: number;
  matchedCounselor?: string;
  status: 'pending' | 'matched' | 'in_progress' | 'completed';
}