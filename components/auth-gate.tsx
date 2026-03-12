import { Redirect } from 'expo-router';
import { useAuth } from '@/lib/auth-context';

export default function AuthGate() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Redirect href="/login" />;
  return null;
}
