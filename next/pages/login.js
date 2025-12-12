import { useState } from 'react';
import { useRouter } from 'next/router';
import { FaSignInAlt, FaUserCircle, FaLock, FaKey, FaShieldAlt, FaExchangeAlt, FaArrowRight } from 'react-icons/fa';
import { useAuth } from '../components/AuthContext';
import Cookies from 'js-cookie';

const LoginPage = () => {
  const [step, setStep] = useState(1); 
  const [isCentralLogin, setIsCentralLogin] = useState(false);
  const [formData, setFormData] = useState({ username: '', password: '', token: '', accessKey: '' });
  const [userId, setUserId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const endpoint = isCentralLogin ? '/login-central' : '/login';
    const body = isCentralLogin ? { accessKey: formData.accessKey } : { username: formData.username, password: formData.password };

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      if (data.require2fa) {
        setUserId(data.userId);
        setStep(2);
      } else {
        finalizeLogin(data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handle2FA = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/verify-2fa-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, token: formData.token }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      finalizeLogin(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const finalizeLogin = (data) => {
    Cookies.set('token', data.token, { expires: 7 });
    Cookies.set('username', data.username, { expires: 7 });
    Cookies.set('role', data.role, { expires: 7 });
    if(data.apiKey) Cookies.set('apiKey', data.apiKey, { expires: 7 });
    
    // Store Central Data if available
    if(data.centralData) {
        Cookies.set('centralData', JSON.stringify(data.centralData), { expires: 7 });
    }

    login(data);
    
    if (data.isGlitched) {
        alert("SYSTEM ERROR: GLITCH DETECTED");
        document.body.style.transform = "rotate(180deg)";
    }

    if (data.role === 'central') router.push('/central');
    else if (data.isAdmin) router.push('/admin/dashboard');
    else router.push('/dashboard');
  };

  return (
    <div className={`min-h-screen flex items-center justify-center px-4 transition-colors duration-500 ${isCentralLogin ? 'bg-[#1a0505]' : 'bg-gray-900'}`}>
      <div className={`max-w-md w-full p-8 rounded-xl shadow-2xl border relative overflow-hidden transition-all duration-500 ${isCentralLogin ? 'bg-black border-red-800 shadow-[0_0_50px_rgba(255,0,0,0.3)]' : 'bg-gray-800 border-purple-500/20'}`}>
        
        {/* Toggle Button */}
        <button 
            onClick={() => setIsCentralLogin(!isCentralLogin)}
            className={`absolute top-4 right-4 p-2 rounded-full transition-all ${isCentralLogin ? 'bg-red-900/50 text-red-500 hover:bg-red-900' : 'bg-gray-700 text-purple-400 hover:bg-gray-600'}`}
            title="Switch Login Mode"
        >
            <FaExchangeAlt />
        </button>

        <div className="text-center mb-8">
          {isCentralLogin ? (
             <FaShieldAlt className="mx-auto h-12 w-12 text-red-600 animate-pulse" />
          ) : (
             <FaSignInAlt className="mx-auto h-12 w-12 text-purple-500" />
          )}
          <h2 className={`mt-4 text-3xl font-extrabold ${isCentralLogin ? 'text-red-600 tracking-widest font-mono' : 'text-white'}`}>
            {isCentralLogin ? 'CENTRAL ACCESS' : 'Rainbow Ruby'}
          </h2>
        </div>

        {error && <div className={`p-3 rounded mb-4 text-center ${isCentralLogin ? 'bg-red-950 text-red-500 border border-red-800 font-mono' : 'bg-red-900/50 text-red-200 border border-red-700'}`}>{error}</div>}

        {step === 1 ? (
          <form onSubmit={handleLogin} className="space-y-6">
            
            {isCentralLogin ? (
                <div className="relative">
                    <FaKey className="absolute left-3 top-3.5 text-red-700" />
                    <input 
                        type="text" 
                        required 
                        className="w-full pl-10 pr-3 py-3 rounded bg-black border border-red-900 text-red-500 focus:ring-1 focus:ring-red-600 focus:border-red-600 outline-none font-mono tracking-wider text-center" 
                        placeholder="ENTER ACCESS KEY" 
                        value={formData.accessKey} 
                        onChange={(e) => setFormData({...formData, accessKey: e.target.value})} 
                    />
                </div>
            ) : (
                <>
                    <div className="relative">
                        <FaUserCircle className="absolute left-3 top-3.5 text-gray-400" />
                        <input required className="w-full pl-10 pr-3 py-3 rounded bg-gray-700 text-white focus:ring-purple-500 outline-none" placeholder="Username" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} />
                    </div>
                    <div className="relative">
                        <FaLock className="absolute left-3 top-3.5 text-gray-400" />
                        <input type="password" required className="w-full pl-10 pr-3 py-3 rounded bg-gray-700 text-white focus:ring-purple-500 outline-none" placeholder="Password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
                    </div>
                </>
            )}

            <button type="submit" disabled={isLoading} className={`w-full py-3 rounded font-bold hover:scale-105 transition flex items-center justify-center gap-2 ${isCentralLogin ? 'bg-red-900 text-red-300 hover:bg-red-800 border border-red-700' : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'}`}>
              {isLoading ? "Authenticating..." : (isCentralLogin ? <>INITIATE <FaArrowRight/></> : "Sign In")}
            </button>
            
            {!isCentralLogin && (
                <div className="text-center text-sm">
                    <a href="/forgot-password" class="text-purple-400 hover:text-purple-300">Forgot Password?</a>
                </div>
            )}
          </form>
        ) : (
          <form onSubmit={handle2FA} className="space-y-6">
            <div className="text-center text-white mb-4">Enter 2FA Code</div>
            <div className="relative">
              <FaShieldAlt className="absolute left-3 top-3.5 text-gray-400" />
              <input type="text" required className="w-full pl-10 pr-3 py-3 rounded bg-gray-700 text-white focus:ring-purple-500 outline-none text-center tracking-widest text-xl" placeholder="000000" maxLength={6} value={formData.token} onChange={(e) => setFormData({...formData, token: e.target.value})} />
            </div>
            <button type="submit" disabled={isLoading} className="w-full py-3 bg-green-600 rounded text-white font-bold hover:scale-105 transition">
              {isLoading ? "Verifying..." : "Verify 2FA"}
            </button>
          </form>
        )}
        
        {!isCentralLogin && (
            <div className="mt-6 text-center text-gray-400 text-sm">
            No account? <a href="/" className="text-purple-400 hover:underline">Register</a>
            </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
