import { useRouter } from 'next/router';
import { useState } from 'react';
import Lottie from 'lottie-react';
import loadingAnimation from '../../public/loading-animation.json';
import successAnimation from '../../public/success-animation.json';
import { FaUserPlus, FaLock, FaCheckCircle, FaExclamationCircle, FaUserCircle, FaEnvelope, FaIdCard } from 'react-icons/fa';

const RegisterPage = () => {
  const router = useRouter();
  const { uuid } = router.query;
  const [formData, setFormData] = useState({ username: '', password: '', email: '', fullName: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/register/${uuid}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setIsSuccess(true);
      setTimeout(() => router.push('/login'), 3000); 
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!uuid) return <div className="text-white bg-gray-900 min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4 py-12 relative overflow-hidden">
      <div className="max-w-md w-full space-y-8 bg-gray-800/80 backdrop-blur-md p-10 rounded-2xl shadow-2xl border border-gray-700 relative z-10">
        <div className="text-center">
          <FaUserPlus className="mx-auto h-16 w-16 text-purple-400 animate-pulse" />
          <h2 className="mt-6 text-3xl font-extrabold text-white">Join Rainbow Ruby</h2>
        </div>

        {isSuccess ? (
          <div className="text-center">
            <div className="mx-auto h-40 w-40"><Lottie animationData={successAnimation} loop={false} /></div>
            <p className="mt-4 text-green-400 text-xl font-semibold">Welcome aboard!</p>
            <p className="text-gray-400 text-sm">Check your email for a welcome gift.</p>
          </div>
        ) : (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            {error && <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded text-center">{error}</div>}
            
            <div className="space-y-4">
              <div className="relative">
                <FaUserCircle className="absolute left-3 top-3.5 text-gray-400" />
                <input required className="w-full pl-10 pr-3 py-3 rounded-lg bg-gray-700/50 border border-gray-600 text-white focus:ring-purple-500 focus:border-purple-500" placeholder="Username" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} />
              </div>
              <div className="relative">
                <FaEnvelope className="absolute left-3 top-3.5 text-gray-400" />
                <input type="email" required className="w-full pl-10 pr-3 py-3 rounded-lg bg-gray-700/50 border border-gray-600 text-white focus:ring-purple-500 focus:border-purple-500" placeholder="Email Address" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
              </div>
              <div className="relative">
                <FaIdCard className="absolute left-3 top-3.5 text-gray-400" />
                <input type="text" required className="w-full pl-10 pr-3 py-3 rounded-lg bg-gray-700/50 border border-gray-600 text-white focus:ring-purple-500 focus:border-purple-500" placeholder="Full Name" value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})} />
              </div>
              <div className="relative">
                <FaLock className="absolute left-3 top-3.5 text-gray-400" />
                <input type="password" required className="w-full pl-10 pr-3 py-3 rounded-lg bg-gray-700/50 border border-gray-600 text-white focus:ring-purple-500 focus:border-purple-500" placeholder="Password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="w-full py-3 px-4 border border-transparent text-sm font-bold rounded-lg text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:scale-[1.02] transition-transform">
              {isLoading ? "Creating Account..." : "Create Account"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default RegisterPage;
