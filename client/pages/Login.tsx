
import { useState, useEffect, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { Institution } from '@shared/types/auth';

export default function Login() {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [institutionId, setInstitutionId] = useState('');
  const navigate = useNavigate();
  const { login, token } = useAuth();

  useEffect(() => {
    // If user is already logged in, redirect to profile
    if (token) {
      navigate('/profile');
    }
  }, [token, navigate]);

  useEffect(() => {
    // Fetch institutions on component mount
    const fetchInstitutions = async () => {
      try {
        const response = await fetch('/api/institutions');
        if (!response.ok) throw new Error('Failed to fetch institutions');
        const data = await response.json();
        setInstitutions(data);
      } catch (error) {
        toast.error(error.message || 'There was an issue loading institutions.');
      }
    };
    fetchInstitutions();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password || !institutionId) {
      toast.error('Please fill out all fields.');
      return;
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, institutionId: parseInt(institutionId) }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed.');
      }

      // Login successful
      login(data.token, data.pseudoId);
      toast.success('Login successful!');
      navigate('/profile');

    } catch (error) {
      toast.error(error.message || 'An unexpected error occurred.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-center">Login</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="institution">Institution</Label>
            <Select onValueChange={setInstitutionId} value={institutionId}>
              <SelectTrigger>
                <SelectValue placeholder="Select your institution" />
              </SelectTrigger>
              <SelectContent>
                {institutions.map((inst) => (
                  <SelectItem key={inst.id} value={String(inst.id)}>
                    {inst.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="email">Institutional Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <Button type="submit" className="w-full">Login</Button>
        </form>
        <p className="text-sm text-center text-gray-600">
          Don't have an account? <Link to="/register" className="font-medium text-blue-600 hover:underline">Register here</Link>
        </p>
      </div>
    </div>
  );
}
