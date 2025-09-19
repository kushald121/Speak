
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AssessmentFlow } from '@/components/assessment/AssessmentFlow';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export default function Assessment() {
  const navigate = useNavigate();
  const { pseudoId } = useAuth(); // Get user's pseudoId from auth context
  const [loading, setLoading] = useState(false);

  const handleAssessmentComplete = async (phq9Answers: number[], gad7Answers: number[], freeText: string) => {
    if (!pseudoId) {
        toast.error('You must be logged in to submit an assessment.');
        navigate('/login');
        return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/assessment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
            phq9Answers, 
            gad7Answers, 
            freeText, 
            userPseudoId: pseudoId 
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit assessment.');
      }

      const result = await response.json();

      toast.success('Assessment submitted successfully!');

      // Navigate to the booking page with the assessment result
      navigate('/booking', { state: { assessmentResult: result } });

    } catch (error) {
      toast.error(error.message || 'An unknown error occurred.');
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

      <AssessmentFlow 
        onComplete={handleAssessmentComplete}
        isLoading={loading}
      />
    </div>
  );
}
