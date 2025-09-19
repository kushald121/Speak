
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const Profile = () => {
  const [pseudoId, setPseudoId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedPseudoId = localStorage.getItem('pseudoId');
    if (storedPseudoId) {
      setPseudoId(storedPseudoId);
    } else {
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('pseudoId');
    navigate('/login');
  };

  const handleUpdateProfile = () => {
    navigate('/update-profile');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <div className="w-full max-w-md p-8 space-y-4 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center">Profile</h1>
        {pseudoId && <p className="text-center">Your pseudo ID is: {pseudoId}</p>}
        <Button onClick={handleLogout}>Logout</Button>
        <Button onClick={handleUpdateProfile}>Update Profile</Button>
      </div>
    </div>
  );
};

export default Profile;
