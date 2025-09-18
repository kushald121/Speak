import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AssessmentFlow } from '@/components/assessment/AssessmentFlow';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import type { RiskAssessment, User } from '@shared/types/assessment';
import { RiskAssessmentService } from '@shared/services/risk.service';

export default function Assessment() {
  const navigate = useNavigate();
  const [result, setResult] = useState<RiskAssessment | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAssessmentComplete = async (phq9Responses: number[], gad7Responses: number[], freeTextResponse: string) => {
    setLoading(true);
    setError(null);
    
    try {
      // For demo, using a hardcoded user ID - in real app would come from auth context
      const userUuid = 'demo_user_123';
      
      const assessment = await RiskAssessmentService.assessRisk(userUuid, {
        phq9Responses,
        gad7Responses,
        freeTextResponse
      });

      setResult(assessment);
      
      // If crisis level, show immediate support options
      if (assessment.overall_risk === 'crisis') {
        // TODO: Show crisis resources modal
        return;
      }
      
      // Navigate to booking with assessment result
      navigate('/booking', { state: { assessment } });
    } catch (err) {
      setError('Assessment failed. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-8 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Mental Health Assessment</h1>
      
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          This screening is confidential and helps us understand how to best support you.
          Your responses will only be shared with your assigned counselor.
        </AlertDescription>
      </Alert>

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <AssessmentFlow 
        onComplete={handleAssessmentComplete}
        isLoading={loading}
      />
    </div>
  );
}