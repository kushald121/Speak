
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface UserProfile {
  pseudo_id: string;
  institution_name: string;
}

export default function Profile() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchProfile = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/user/profile', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          if (response.status === 403) logout(); // Force logout if token is invalid
          throw new Error('Failed to fetch profile information.');
        }

        const data: UserProfile = await response.json();
        setProfile(data);
      } catch (error) {
        toast.error(error.message || 'Could not load your profile.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token, navigate, logout]);

  const handleLogout = () => {
    logout();
    toast.success('You have been logged out.');
    navigate('/login');
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading profile...</div>;
  }

  if (!profile) {
    return <div className="flex justify-center items-center h-screen">Could not load profile. Please try logging in again.</div>;
  }

  return (
    <div className="container mx-auto mt-10 p-4">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold mb-4 text-center">Your Profile</h1>
        <div className="space-y-4">
          <div>
            <p className="font-semibold">Anonymous ID:</p>
            <p className="text-gray-700 bg-gray-100 p-2 rounded break-all">{profile.pseudo_id}</p>
          </div>
          <div>
            <p className="font-semibold">Institution:</p>
            <p className="text-gray-700">{profile.institution_name}</p>
          </div>
        </div>
        <Button onClick={handleLogout} className="w-full mt-6" variant="destructive">Logout</Button>
      </div>
    </div>
  );
}
