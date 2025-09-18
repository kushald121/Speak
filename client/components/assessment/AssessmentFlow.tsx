import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { 
  AssessmentType, 
  PreferenceSelection, 
  AssessmentResult,
  RiskLevel 
} from '@shared/types/assessment';
import { 
  calculateCombinedRiskLevel, 
  calculatePHQ9Score, 
  calculateGAD7Score 
} from '@shared/utils/assessment';

// PHQ-9 Questions
const PHQ9_QUESTIONS = [
  "Little interest or pleasure in doing things",
  "Feeling down, depressed, or hopeless",
  "Trouble falling or staying asleep, or sleeping too much",
  "Feeling tired or having little energy",
  "Poor appetite or overeating",
  "Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
  "Trouble concentrating on things, such as reading the newspaper or watching television",
  "Moving or speaking so slowly that other people could have noticed? Or being so fidgety or restless that you have been moving around a lot more than usual",
  "Thoughts that you would be better off dead or of hurting yourself in some way"
];

// GAD-7 Questions
const GAD7_QUESTIONS = [
  "Feeling nervous, anxious, or on edge",
  "Not being able to stop or control worrying",
  "Worrying too much about different things",
  "Trouble relaxing",
  "Being so restless that it's hard to sit still",
  "Becoming easily annoyed or irritable",
  "Feeling afraid as if something awful might happen"
];

const FREQUENCY_SCALE = [
  { value: 0, label: "Not at all" },
  { value: 1, label: "Several days" },
  { value: 2, label: "More than half the days" },
  { value: 3, label: "Nearly every day" }
];

const LANGUAGES = ["English", "Hindi", "Marathi", "Español", "Français", "中文"] as const;

interface AssessmentFlowProps {
  onComplete: (phq9Responses: number[], gad7Responses: number[], freeTextResponse: string) => void;
  isLoading?: boolean;
}

export function AssessmentFlow({ onComplete }: AssessmentFlowProps) {
  const [step, setStep] = useState<'phq9' | 'gad7' | 'preferences' | 'review'>('phq9');
  const [phq9Answers, setPHQ9Answers] = useState<number[]>(Array(PHQ9_QUESTIONS.length).fill(-1));
  const [gad7Answers, setGAD7Answers] = useState<number[]>(Array(GAD7_QUESTIONS.length).fill(-1));
  const [preferences, setPreferences] = useState<PreferenceSelection>({
    language: 'English',
    preferredMode: 'both',
    urgency: 'routine',
    specialties: []
  });

  const phq9Progress = (phq9Answers.filter(a => a >= 0).length / PHQ9_QUESTIONS.length) * 100;
  const gad7Progress = (gad7Answers.filter(a => a >= 0).length / GAD7_QUESTIONS.length) * 100;

  const handleAnswer = (questionIndex: number, value: number, type: AssessmentType) => {
    const validAnswers = (answers: number[]) => answers.every(a => a >= 0);
    
    if (type === 'PHQ9') {
      const newAnswers = [...phq9Answers];
      newAnswers[questionIndex] = value;
      setPHQ9Answers(newAnswers);
      
      // Auto advance if all questions answered
      if (validAnswers(newAnswers)) {
        // Check for crisis (question 9 - self harm)
        if (questionIndex === 8 && value >= 2) {
          // Skip to preferences if severe risk indicated
          setStep('preferences');
          setPreferences(prev => ({ ...prev, urgency: 'crisis' }));
        } else if (questionIndex === PHQ9_QUESTIONS.length - 1) {
          setStep('gad7');
        }
      }
    } else {
      const newAnswers = [...gad7Answers];
      newAnswers[questionIndex] = value;
      setGAD7Answers(newAnswers);
      
      // Auto advance if all questions answered
      if (validAnswers(newAnswers) && questionIndex === GAD7_QUESTIONS.length - 1) {
        setStep('preferences');
      }
    }
  };

  const renderQuestions = (questions: string[], answers: number[], type: AssessmentType) => (
    <div className="space-y-6">
      {questions.map((q, i) => (
        <div key={i} className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-medium">{q}</span>
            <span className="text-xs text-muted-foreground">
              {i + 1} / {questions.length}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {FREQUENCY_SCALE.map((scale) => (
              <button
                key={scale.value}
                onClick={() => handleAnswer(i, scale.value, type)}
                className={cn(
                  "px-3 py-2 rounded-full text-sm border",
                  answers[i] === scale.value
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background hover:bg-muted"
                )}
              >
                {scale.label}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const renderPreferences = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-medium">Preferred Language</label>
        <Select 
          value={preferences.language}
          onValueChange={(value) => setPreferences({...preferences, language: value})}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select language" />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map((lang) => (
              <SelectItem key={lang} value={lang}>{lang}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Preferred Mode</label>
        <Select 
          value={preferences.preferredMode}
          onValueChange={(value: 'online' | 'in-person' | 'both') => 
            setPreferences({...preferences, preferredMode: value})}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select mode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="online">Online</SelectItem>
            <SelectItem value="in-person">In-person</SelectItem>
            <SelectItem value="both">No preference</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {preferences.urgency !== 'crisis' && (
        <div className="space-y-2">
          <label className="text-sm font-medium">Urgency</label>
          <Select 
            value={preferences.urgency}
            onValueChange={(value: 'routine' | 'urgent' | 'crisis') => 
              setPreferences({...preferences, urgency: value})}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select urgency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="routine">Routine check-in</SelectItem>
              <SelectItem value="urgent">Urgent (within 24 hours)</SelectItem>
              <SelectItem value="crisis">Crisis (immediate assistance)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      <Button 
        className="w-full" 
        onClick={() => setStep('review')}
      >
        Review and Submit
      </Button>
    </div>
  );

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Mental Health Assessment</CardTitle>
        <Progress 
          value={
            step === 'phq9' ? phq9Progress :
            step === 'gad7' ? gad7Progress :
            step === 'preferences' ? 100 :
            100
          } 
          className="h-2"
        />
      </CardHeader>
      <CardContent className="space-y-6">
        {step === 'phq9' && renderQuestions(PHQ9_QUESTIONS, phq9Answers, 'PHQ9')}
        {step === 'gad7' && renderQuestions(GAD7_QUESTIONS, gad7Answers, 'GAD7')}
        {step === 'preferences' && renderPreferences()}
        {step === 'review' && (
          <div className="space-y-4">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Thank you for completing the assessment. Your responses will help us match you with the most appropriate support.
              </AlertDescription>
            </Alert>
            <Button 
              className="w-full" 
              onClick={() => onComplete(phq9Answers, gad7Answers, "")}
              disabled={props.isLoading}
            >
              {props.isLoading ? "Processing..." : "Continue to Booking"}
            </Button>
          </div>
        )}

        <div className="flex justify-between pt-4">
          {step !== 'phq9' && (
            <Button
              variant="outline"
              onClick={() => setStep(step === 'gad7' ? 'phq9' : step === 'preferences' ? 'gad7' : 'preferences')}
            >
              Back
            </Button>
          )}
          {step !== 'review' && (
            <Button
              className="ml-auto"
              onClick={() => {
                if (step === 'phq9' && phq9Answers.every(a => a >= 0)) setStep('gad7');
                else if (step === 'gad7' && gad7Answers.every(a => a >= 0)) setStep('preferences');
              }}
              disabled={
                (step === 'phq9' && !phq9Answers.every(a => a >= 0)) ||
                (step === 'gad7' && !gad7Answers.every(a => a >= 0))
              }
            >
              Next <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}