
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const UpdateProfile = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const navigate = useNavigate();

  const handleSendToken = async () => {
    try {
      const response = await fetch('/api/auth/update-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setStep(2);
      } else {
        // Handle error
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleVerifyToken = async () => {
    try {
      const response = await fetch('/api/auth/verify-update-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({ token }),
      });

      if (response.ok) {
        navigate('/profile');
      } else {
        // Handle error
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <div className="w-full max-w-md p-8 space-y-4 bg-white rounded-lg shadow-md">
        {step === 1 ? (
          <>
            <h1 className="text-2xl font-bold text-center">Update Email</h1>
            <Input
              type="email"
              placeholder="Enter your new institutional email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button onClick={handleSendToken}>Send Token</Button>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-center">Verify New Email</h1>
            <Input
              type="text"
              placeholder="Enter the verification token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
            <Button onClick={handleVerifyToken}>Verify Token</Button>
          </>
        )}
      </div>
    </div>
  );
};

export default UpdateProfile;
