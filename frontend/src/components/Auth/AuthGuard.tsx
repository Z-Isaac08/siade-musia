import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../stores/useAuth';

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { user, isLoading, checkAuth } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // 🕵️ Attempt to restore session on mount
    if (!user && !isLoading) {
      checkAuth();
    }
  }, []);

  useEffect(() => {
    // 🛡️ Redirect if auth check completes and no user is found
    if (!isLoading && !user) {
      navigate('/login');
    }
  }, [user, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-cyber-cyan/20 border-t-cyber-cyan rounded-full animate-spin"></div>
          <p className="text-cyber-cyan font-display tracking-widest text-sm uppercase">Synchronizing Systems...</p>
        </div>
      </div>
    );
  }

  return user ? <>{children}</> : null;
}
