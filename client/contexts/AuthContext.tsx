
import { createContext, useContext, useState, ReactNode } from 'react';

interface AuthContextType {
  token: string | null;
  pseudoId: string | null;
  login: (token: string, pseudoId: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [pseudoId, setPseudoId] = useState<string | null>(localStorage.getItem('pseudoId'));

  const login = (newToken: string, newPseudoId: string) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('pseudoId', newPseudoId);
    setToken(newToken);
    setPseudoId(newPseudoId);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('pseudoId');
    setToken(null);
    setPseudoId(null);
  };

  const value = { token, pseudoId, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
