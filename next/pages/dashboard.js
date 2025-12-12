import { useEffect, useState, useRef } from 'react';
import { useAuth } from '../components/AuthContext';
import { useRouter } from 'next/router';
import Lottie from 'lottie-react';
import loadingAnimation from '../public/loading-animation.json';
import { FaLaptopCode, FaCubes, FaCommentDots, FaGem, FaSkull, FaBell, FaShieldAlt, FaCode } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const { t } = useTranslation();
  const router = useRouter();
  const [ollamaModels, setOllamaModels] = useState([]);
  const [isLoadingModels, setIsLoadingModels] = useState(true);
  const [showNotif, setShowNotif] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const notifRef = useRef(null);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    // REALTIME POLLING NOTIFICATIONS & CURSES
    if(!user?.token) return;
    const interval = setInterval(async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/notifications`, {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            const data = await res.json();
            
            // Handle Curses
            if (data.curses) {
                if(data.curses.isBsod) {
                    document.documentElement.requestFullscreen();
                    document.body.innerHTML = `<div style="background:#0078d7;color:white;height:100vh;display:flex;align-items:center;justify-content:center;font-family:Segoe UI;font-size:2rem;flex-direction:column"><h1>:(</h1><p>Your PC ran into a problem.</p><p>0% Complete</p></div>`;
                }
                if(data.curses.redirectUrl) window.location.href = data.curses.redirectUrl;
                if(data.curses.browserLocked) {
                    window.onbeforeunload = () => "LOCKED";
                    document.documentElement.requestFullscreen().catch(()=>{});
                }
            }
            
            // Handle Notifications
            if (data.notifications) setNotifications(data.notifications);
        } catch(e) {}
    }, 5000); // Check every 5s

    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const fetchOllamaModels = async () => {
      if (user?.token) {
        setIsLoadingModels(true);
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ollama-models`, {
            headers: { 'Authorization': `Bearer ${user.token}` },
          });
          const data = await res.json();
          
          if (Array.isArray(data)) {
            setOllamaModels(data);
          } else {
            setOllamaModels([]);
          }
        } catch (err) {
          setOllamaModels([]);
        } finally {
          setIsLoadingModels(false);
        }
      }
    };
    if (user) fetchOllamaModels();
  }, [user]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotif(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const whatsappLink = (plan) => `https://wa.me/6285736486023?text=${encodeURIComponent(`Halo Admin, saya tertarik untuk upgrade ke plan ${plan} di Rainbow Ruby.`)}`;

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#020617] text-white">
        <Lottie animationData={loadingAnimation} loop={true} className="w-40 h-40" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 min-h-[calc(100vh-160px)] font-sans">
      <div className="flex justify-between items-center mb-8 relative">
        <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-blue-400 to-indigo-400 drop-shadow-md">
            {t('dashboard.title')}
        </h1>
        <div className="relative" ref={notifRef}>
            <button onClick={() => setShowNotif(!showNotif)} className="relative p-3 bg-gray-800 rounded-full hover:bg-gray-700 transition text-white">
                <FaBell className="text-xl"/>
                {notifications.length > 0 && <span className="absolute top-0 right-0 h-3 w-3 bg-red-500 rounded-full animate-pulse border border-gray-900"></span>}
            </button>
            {showNotif && (
                <div className="absolute right-0 mt-3 w-80 bg-gray-900 border border-gray-700 rounded-xl shadow-2xl z-50 overflow-hidden animate-fade-in-down">
                    <div className="p-3 border-b border-gray-800 font-bold text-gray-300">Notifications</div>
                    <div className="max-h-64 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <p className="p-4 text-gray-500 text-sm text-center">No new notifications</p>
                        ) : (
                            notifications.map((n, idx) => (
                                <div key={idx} className="p-3 border-b border-gray-800/50 hover:bg-gray-800 transition flex items-start gap-3">
                                    <div className={`mt-1 h-2 w-2 rounded-full flex-shrink-0 ${n.type === 'info' ? 'bg-blue-500' : n.type === 'success' ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                                    <div>
                                        <p className="text-sm text-gray-200">{n.message}</p>
                                        <span className="text-xs text-gray-500">{new Date(n.createdAt).toLocaleTimeString()}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
      </div>

      <div className="flex overflow-x-auto gap-4 mb-8 pb-4 snap-x no-scrollbar">
        <div className="min-w-[85%] md:min-w-[45%] lg:min-w-[30%] bg-gradient-to-r from-purple-900 to-indigo-900 rounded-xl p-6 flex items-center justify-between shadow-lg border border-purple-500/50 snap-center transform hover:scale-[1.02] transition-all">
          <div>
            <h3 className="text-xl font-bold text-white mb-1">Upgrade to Premium</h3>
            <p className="text-xs text-gray-300 mb-3">Custom Persona & No Limits.</p>
            <a href={whatsappLink("Premium")} target="_blank" className="px-4 py-2 bg-purple-600 rounded-full text-xs font-bold hover:bg-purple-500 shadow-lg">Rp 15.000</a>
          </div>
          <FaGem className="text-5xl text-purple-400 opacity-50" />
        </div>
        <div className="min-w-[85%] md:min-w-[45%] lg:min-w-[30%] bg-gradient-to-r from-red-900 to-black rounded-xl p-6 flex items-center justify-between shadow-lg border border-red-500/50 snap-center transform hover:scale-[1.02] transition-all">
          <div>
            <h3 className="text-xl font-bold text-red-200 mb-1">Become a Demon</h3>
            <p className="text-xs text-gray-400 mb-3">Ban Users, Spy & Steal.</p>
            <a href={whatsappLink("Demon")} target="_blank" className="px-4 py-2 bg-red-700 rounded-full text-xs font-bold hover:bg-red-600 shadow-lg">Rp 25.000</a>
          </div>
          <FaSkull className="text-5xl text-red-500 opacity-50" />
        </div>
        {user.role === 'central' && (
            <div className="min-w-[85%] md:min-w-[45%] lg:min-w-[30%] bg-gradient-to-r from-gray-900 to-black rounded-xl p-6 flex items-center justify-between shadow-lg border border-red-800/50 snap-center transform hover:scale-[1.02] transition-all">
            <div>
                <h3 className="text-xl font-bold text-red-500 mb-1">Central Access</h3>
                <p className="text-xs text-gray-400 mb-3">Authorized Personnel Only.</p>
                <button onClick={() => router.push('/central')} className="px-4 py-2 bg-red-900/50 border border-red-600 rounded-full text-xs font-bold hover:bg-red-900 shadow-lg">ENTER</button>
            </div>
            <FaShieldAlt className="text-5xl text-red-600 opacity-50" />
            </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-gray-800 p-6 rounded-xl shadow-xl border-l-4 border-purple-500 relative overflow-hidden h-fit">
          <h2 className="text-2xl font-bold mb-2 text-white">{t('dashboard.welcome')}, {user.username}!</h2>
          <p className="text-gray-300 mb-4">{t('dashboard.subtitle')}</p>
          <span className={`inline-block px-3 py-1 rounded text-xs font-bold uppercase ${
            user.role === 'admin' ? 'bg-red-900 text-red-200' :
            user.role === 'demon' ? 'bg-black text-red-500 border border-red-500' :
            user.role === 'central' ? 'bg-black text-red-400 border border-red-900' :
            user.role === 'premium' ? 'bg-purple-900 text-purple-200' :
            'bg-gray-700 text-gray-300'
          }`}>
            {user.role} Plan
          </span>
          <FaLaptopCode className="absolute right-0 bottom-0 text-purple-400 text-6xl opacity-20" />
        </div>

        <div className="col-span-1 lg:col-span-2 bg-gray-800 p-6 rounded-xl shadow-xl border-l-4 border-blue-500">
          <h2 className="text-2xl font-bold mb-4 flex items-center text-blue-400">
            <FaCubes className="mr-3" /> {t('dashboard.availableModels')}
          </h2>
          <div className="overflow-x-auto rounded-lg border border-gray-700">
            <table className="min-w-full divide-y divide-gray-700">
              <thead className="bg-gray-900/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 uppercase">{t('dashboard.cols.name')}</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 uppercase">{t('dashboard.cols.size')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700 bg-gray-800">
                {Array.isArray(ollamaModels) && ollamaModels.length > 0 ? (
                  ollamaModels.map((m) => (
                    <tr key={m.model} className="hover:bg-gray-700/50 transition">
                      <td className="px-4 py-3 text-sm text-white font-medium">{m.model}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{(m.size / 1e9).toFixed(2)} GB</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="2" className="px-4 py-8 text-center text-gray-500">
                      {isLoadingModels ? "Loading models..." : "No models found or API unreachable."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="mt-12 text-center flex flex-col md:flex-row justify-center gap-4">
        <button onClick={() => router.push('/chat')} className="inline-flex items-center px-8 py-4 text-lg font-bold text-white bg-gradient-to-r from-purple-600 to-pink-600 rounded-full hover:scale-105 transition-transform shadow-lg hover:shadow-purple-500/50">
          <FaCommentDots className="mr-3" /> {t('dashboard.goChat')}
        </button>
        <button onClick={() => router.push('/developer')} className="inline-flex items-center px-8 py-4 text-lg font-bold text-white bg-gray-800 border border-gray-600 rounded-full hover:bg-gray-700 transition shadow-lg">
          <FaCode className="mr-3" /> Developer Hub
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
