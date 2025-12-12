import { useAuth } from '../components/AuthContext';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { FaGem } from 'react-icons/fa';

export default function Premium() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || (user.role !== 'premium' && user.role !== 'demon' && user.role !== 'admin'))) {
      router.push('/dashboard');
    }
  }, [user, loading]);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4 text-center">
      <FaGem className="text-6xl text-purple-400 mb-6 animate-pulse" />
      <h1 className="text-4xl font-bold mb-4">Premium Area</h1>
      <p className="text-xl text-gray-300 max-w-lg">
        Welcome to the elite circle. You now have full control over your AI Persona.
        Go to the Chat Settings to customize your experience.
      </p>
      <button onClick={() => router.push('/chat')} className="mt-8 px-6 py-3 bg-purple-600 rounded-full font-bold hover:bg-purple-500">
        Start Premium Chat
      </button>
    </div>
  );
}
