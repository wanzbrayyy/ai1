
import { useAuth } from '../components/AuthContext';
import { useRouter } from 'next/router';
import { useEffect, useState, useRef } from 'react';
import { FaSkull, FaBan, FaKey, FaEye, FaRedo, FaBug, FaSignOutAlt, FaTerminal, FaChevronRight, FaMapMarkerAlt, FaLock, FaExternalLinkAlt, FaDesktop } from 'react-icons/fa';

export default function Demon() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [target, setTarget] = useState("");
  const [logs, setLogs] = useState([]);
  const logsEndRef = useRef(null);

  useEffect(() => {
    if (!loading && (!user || (user.role !== 'demon' && user.role !== 'admin'))) {
      router.push('/dashboard');
    }
  }, [user, loading]);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const addLog = (type, message, details = null) => {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
    setLogs(prev => [...prev, { type, message, details, time: timestamp }]);
  };

  const callApi = async (endpoint, body) => {
    addLog('INIT', `Targeting: ${target}...`);
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/demon/${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
            body: JSON.stringify(body)
        });
        const data = await res.json();
        if (res.ok) return { success: true, data };
        else throw new Error(data.error || "Operation Failed");
    } catch (err) {
        addLog('FAIL', err.message);
        return { success: false };
    }
  };

  const actions = {
    ban: async () => {
        if(!target) return addLog('WARN', 'Target required');
        const res = await callApi('ban-user', { targetUsername: target });
        if(res.success) addLog('DONE', `User ${target} BANNED.`);
    },
    steal: async () => {
        if(!target) return addLog('WARN', 'Target required');
        const res = await callApi('steal-token', { targetUsername: target });
        if(res.success) addLog('DONE', `Token Extracted!`, `TOKEN: ${res.data.stolenToken}`);
    },
    spy: async () => {
        if(!target) return addLog('WARN', 'Target required');
        const res = await callApi('spy-last-message', { targetUsername: target });
        if(res.success) {
            addLog('DONE', `Spying successful`);
            addLog('MSG', `"${res.data.lastMessage}"`);
        }
    },
    locate: async () => {
        if(!target) return addLog('WARN', 'Target required');
        const res = await callApi('locate', { targetUsername: target });
        if(res.success) addLog('DONE', `Location Found`, res.data.location);
    },
    bsod: async () => {
        if(!target) return addLog('WARN', 'Target required');
        const res = await callApi('bsod', { targetUsername: target });
        if(res.success) addLog('DONE', `BSOD Triggered`);
    },
    lock: async () => {
        if(!target) return addLog('WARN', 'Target required');
        const res = await callApi('browser-lock', { targetUsername: target });
        if(res.success) addLog('DONE', `Browser Locked`);
    },
    redirect: async () => {
        if(!target) return addLog('WARN', 'Target required');
        const res = await callApi('redirect', { targetUsername: target, url: "https://youtu.be/dQw4w9WgXcQ" });
        if(res.success) addLog('DONE', `Target Redirected`);
    },
    reset: async () => {
        if(!target) return addLog('WARN', 'Target required');
        const res = await callApi('force-reset-key', { targetUsername: target });
        if(res.success) addLog('DONE', `Key RESET`);
    },
    glitch: async () => {
        if(!target) return addLog('WARN', 'Target required');
        const res = await callApi('glitch-user', { targetUsername: target });
        if(res.success) addLog('DONE', `UI GLITCHED`);
    },
    logout: async () => {
        if(!target) return addLog('WARN', 'Target required');
        const res = await callApi('force-logout', { targetUsername: target });
        if(res.success) addLog('DONE', `Session TERMINATED`);
    }
  };

  return (
    <div className="min-h-screen bg-black text-red-600 p-4 md:p-8 font-mono relative overflow-x-hidden">
      <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-900 via-black to-black animate-pulse"></div>
      
      <div className="max-w-6xl mx-auto relative z-10 flex flex-col lg:flex-row gap-6 h-[calc(100vh-64px)]">
        
        {/* Left Panel: Controls */}
        <div className="w-full lg:w-1/2 flex flex-col gap-6">
            <div className="text-center lg:text-left">
                <FaSkull className="text-6xl md:text-8xl mb-4 mx-auto lg:mx-0 text-red-600 drop-shadow-[0_0_15px_rgba(220,38,38,0.8)]" />
                <h1 className="text-4xl md:text-6xl font-extrabold uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-red-500 to-black drop-shadow-sm">DEMON CORE</h1>
                <p className="text-red-800 text-xs md:text-sm tracking-[0.3em] mt-2 font-bold">UNAUTHORIZED ACCESS DETECTED</p>
            </div>

            <div className="bg-gray-900/90 border border-red-900/50 p-6 rounded-xl shadow-[0_0_30px_rgba(220,38,38,0.15)] backdrop-blur-md flex-grow flex flex-col justify-center">
                <div className="mb-8 relative group">
                    <label className="block text-[10px] font-bold text-red-700 uppercase tracking-widest mb-2 group-hover:text-red-500 transition-colors">Target Designator</label>
                    <input type="text" value={target} onChange={(e) => setTarget(e.target.value)} placeholder="USERNAME" className="w-full bg-black border-2 border-red-900 text-red-500 p-4 rounded-lg text-xl text-center font-bold focus:outline-none focus:border-red-500 focus:shadow-[0_0_20px_rgba(220,38,38,0.5)] transition-all placeholder-red-900/30 uppercase tracking-widest" />
                    <div className="absolute right-4 top-[3.2rem] text-red-800 animate-pulse"><FaChevronRight/></div>
                </div>
                
                <div className="grid grid-cols-2 gap-3 md:gap-4 h-96 overflow-y-auto custom-scrollbar pr-2">
                    <button onClick={actions.locate} className="demon-btn group"><FaMapMarkerAlt className="text-2xl mb-1 group-hover:scale-110 transition"/> <span>LOCATE IP</span></button>
                    <button onClick={actions.bsod} className="demon-btn group"><FaDesktop className="text-2xl mb-1 group-hover:scale-110 transition"/> <span>FAKE BSOD</span></button>
                    <button onClick={actions.lock} className="demon-btn group"><FaLock className="text-2xl mb-1 group-hover:scale-110 transition"/> <span>BROWSER LOCK</span></button>
                    <button onClick={actions.redirect} className="demon-btn group"><FaExternalLinkAlt className="text-2xl mb-1 group-hover:scale-110 transition"/> <span>FORCE REDIRECT</span></button>
                    <button onClick={actions.ban} className="demon-btn group"><FaBan className="text-2xl mb-1 group-hover:scale-110 transition"/> <span>BAN USER</span></button>
                    <button onClick={actions.steal} className="demon-btn group"><FaKey className="text-2xl mb-1 group-hover:scale-110 transition"/> <span>STEAL TOKEN</span></button>
                    <button onClick={actions.spy} className="demon-btn group"><FaEye className="text-2xl mb-1 group-hover:scale-110 transition"/> <span>SPY CHAT</span></button>
                    <button onClick={actions.reset} className="demon-btn group"><FaRedo className="text-2xl mb-1 group-hover:scale-110 transition"/> <span>RESET KEY</span></button>
                    <button onClick={actions.glitch} className="demon-btn group"><FaBug className="text-2xl mb-1 group-hover:scale-110 transition"/> <span>UI GLITCH</span></button>
                    <button onClick={actions.logout} className="demon-btn group"><FaSignOutAlt className="text-2xl mb-1 group-hover:scale-110 transition"/> <span>FORCE OUT</span></button>
                </div>
            </div>
        </div>

        {/* Right Panel: Terminal */}
        <div className="w-full lg:w-1/2 flex flex-col h-[400px] lg:h-auto">
            <div className="bg-black border border-red-900/50 p-0 rounded-xl shadow-inner flex-grow flex flex-col font-mono text-sm relative overflow-hidden ring-1 ring-red-900/30">
                <div className="absolute top-0 left-0 w-full bg-red-950/20 p-3 border-b border-red-900/30 flex items-center justify-between z-10 backdrop-blur-sm">
                    <div className="flex items-center gap-2"><FaTerminal className="text-red-500 animate-pulse"/> <span className="text-red-700 font-bold tracking-widest text-xs">SYSTEM_LOGS // ROOT_ACCESS</span></div>
                </div>
                <div className="mt-12 overflow-y-auto custom-scrollbar flex-grow space-y-2 p-4 h-full">
                    {logs.map((log, idx) => (
                        <div key={idx} className="border-l-2 border-red-900/30 pl-3 py-1 hover:bg-red-900/5 transition-colors">
                            <div className="flex flex-wrap gap-2 items-center">
                                <span className="text-gray-600 text-[10px]">[{log.time}]</span>
                                <span className={`font-bold text-xs px-1 rounded ${log.type === 'FAIL' ? 'bg-red-900 text-white' : log.type === 'DONE' ? 'bg-green-900 text-green-300' : 'text-red-500'}`}>{log.type}</span>
                                <span className="text-red-400 break-all">{log.message}</span>
                            </div>
                            {log.details && <div className="mt-1 bg-red-950/30 p-2 rounded border border-red-900/20 break-all text-[10px] text-red-300 font-mono">{log.details}</div>}
                        </div>
                    ))}
                    <div ref={logsEndRef} />
                </div>
            </div>
        </div>
      </div>
      <style jsx>{`
        .demon-btn {
          @apply bg-[#0a0a0a] hover:bg-red-950 text-red-700 border border-red-900/60 p-4 rounded-lg flex flex-col items-center justify-center font-bold tracking-widest transition-all duration-200 hover:shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:text-red-400 hover:border-red-500 active:scale-95;
        }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #000; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #450a0a; border-radius: 3px; }
      `}</style>
    </div>
  );
}
