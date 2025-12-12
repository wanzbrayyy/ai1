import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../components/AuthContext';
import { useRouter } from 'next/router';
import { FaPaperPlane, FaImage, FaTrash, FaSignOutAlt, FaTerminal, FaHistory, FaPlus, FaTimes, FaMicrochip } from 'react-icons/fa';
import Cookies from 'js-cookie';
import { PulseLoader } from 'react-spinners';
import { v4 as uuidv4 } from 'uuid';
import MarkdownRenderer from '../../components/MarkdownRenderer';

export default function CentralChat() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const { uuid } = router.query;
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [centralConfig, setCentralConfig] = useState(null);
  const [showSidebar, setShowSidebar] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState('');
  const [mounted, setMounted] = useState(false);
  
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!loading && mounted) {
        if (!user || user.role !== 'central') router.push('/login');
        else {
            const storedConfig = Cookies.get('centralData');
            if(storedConfig) setCentralConfig(JSON.parse(storedConfig));
            fetchModels();
            fetchChatHistory();
        }
    }
  }, [user, loading, mounted]);

  useEffect(() => {
    if (user && uuid && uuid !== 'new' && mounted) {
        loadChatSession(uuid);
    } else {
        setMessages([]);
    }
  }, [user, uuid, mounted]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const fetchModels = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ollama-models`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setModels(data);
        setSelectedModel(data[0].model);
      } else {
        setModels([{model: "qwen:latest"}]);
        setSelectedModel("qwen:latest");
      }
    } catch (err) {
        setModels([{model: "qwen:latest"}]);
        setSelectedModel("qwen:latest");
    }
  };

  const fetchChatHistory = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/chats`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (res.ok) setChatHistory(await res.json());
    } catch (err) {}
  };

  const loadChatSession = async (sessionId) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/chat/${sessionId}`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setMessages(data.messages);
      }
    } catch (err) {}
  };

  const deleteChat = async (sessionId, e) => {
    e.stopPropagation();
    if(!confirm("TERMINATE SESSION?")) return;
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/chat/${sessionId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user.token}` }
    });
    fetchChatHistory();
    if (uuid === sessionId) router.push(`/central/${uuidv4()}`);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if(!input.trim()) return;

    if (uuid === 'new') {
        const newId = uuidv4();
        router.replace(`/central/${newId}`);
    }

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': user.apiKey,
                'Authorization': `Bearer ${user.token}`
            },
            body: JSON.stringify({
                model: selectedModel || 'qwen:latest', 
                prompt: input,
                sessionId: uuid,
                systemPrompt: `You are ${centralConfig?.aiName || 'CentralAI'}. You are a highly advanced system designed for ${centralConfig?.accountName}. Act cool, concise, and professional like a hacker or advanced AI interface.`
            })
        });
        const data = await res.json();
        setMessages(prev => [...prev, { role: 'ai', content: data.response }]);
        fetchChatHistory();
    } catch(err) {
        setMessages(prev => [...prev, { role: 'error', content: "CONNECTION LOST" }]);
    } finally {
        setIsTyping(false);
    }
  };

  if(!mounted || !centralConfig) return <div className="bg-black h-screen flex items-center justify-center text-red-600 font-mono">INITIALIZING CENTRAL LINK...</div>;

  return (
    <div className="fixed inset-0 z-[9999] bg-[#050505] text-red-600 font-mono overflow-hidden selection:bg-red-900 selection:text-white">
        
        <div className={`fixed inset-y-0 left-0 transform ${showSidebar ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition duration-300 ease-in-out z-[10000] w-72 bg-[#0a0a0a] border-r border-red-900/50 flex flex-col`}>
            <div className="p-4 border-b border-red-900/50 flex justify-between items-center bg-black/50">
                <h2 className="font-bold flex items-center tracking-widest text-red-500"><FaHistory className="mr-2"/> LOGS</h2>
                <div className="flex gap-2">
                    <button onClick={() => router.push(`/central/${uuidv4()}`)} className="bg-red-900/20 border border-red-600 p-2 hover:bg-red-900 hover:text-white transition"><FaPlus/></button>
                    <button onClick={() => setShowSidebar(false)} className="md:hidden text-red-500"><FaTimes/></button>
                </div>
            </div>
            <div className="flex-grow overflow-y-auto p-2 space-y-1 custom-scrollbar">
                {chatHistory.map(chat => (
                    <div key={chat.sessionId} onClick={() => router.push(`/central/${chat.sessionId}`)} className={`p-3 border border-transparent hover:border-red-900/50 hover:bg-red-950/20 cursor-pointer flex justify-between items-center group ${uuid === chat.sessionId ? 'bg-red-950/30 border-red-800' : ''}`}>
                        <div className="truncate w-full pr-2">
                            <p className="truncate text-xs font-bold text-red-400">{chat.title}</p>
                            <p className="text-[10px] text-red-900">{new Date(chat.updatedAt).toLocaleDateString()}</p>
                        </div>
                        <button onClick={(e) => deleteChat(chat.sessionId, e)} className="text-red-900 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"><FaTrash size={10}/></button>
                    </div>
                ))}
            </div>
        </div>

        <div className="flex-grow flex flex-col relative w-full h-full">
            <div className="border-b-2 border-red-900 p-3 md:p-4 flex justify-between items-center bg-black shadow-[0_0_20px_rgba(220,38,38,0.2)] z-20">
                <div className="flex items-center gap-3 md:gap-4 overflow-hidden">
                    <button onClick={() => setShowSidebar(!showSidebar)} className="md:hidden text-red-600"><FaHistory/></button>
                    <div className="w-8 h-8 md:w-10 md:h-10 bg-red-900/20 border border-red-600 rounded flex items-center justify-center flex-shrink-0">
                        <FaTerminal className="text-sm md:text-xl"/>
                    </div>
                    <div className="truncate">
                        <h1 className="text-sm md:text-xl lg:text-2xl font-bold tracking-widest text-red-500 uppercase glitch-text truncate">{centralConfig.aiName}</h1>
                        <p className="text-[8px] md:text-[10px] text-red-800 tracking-[0.3em] hidden sm:block">SYSTEM ONLINE</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-2 md:gap-4">
                    <div className="flex items-center border border-red-900 bg-black px-2 rounded max-w-[120px] md:max-w-xs">
                        <FaMicrochip className="text-red-700 mr-2 flex-shrink-0 text-xs"/>
                        <select 
                            value={selectedModel} 
                            onChange={(e) => setSelectedModel(e.target.value)} 
                            className="bg-black text-red-500 text-[10px] md:text-xs py-1.5 focus:outline-none uppercase tracking-wider cursor-pointer w-full text-ellipsis overflow-hidden"
                        >
                            {models.map(m => <option key={m.model} value={m.model}>{m.model}</option>)}
                        </select>
                    </div>
                    <button onClick={logout} className="border border-red-900 p-1.5 md:p-2 hover:bg-red-900 hover:text-white transition flex-shrink-0"><FaSignOutAlt/></button>
                </div>
            </div>

            <div className="flex-grow overflow-y-auto p-4 md:p-6 space-y-6 relative custom-scrollbar bg-[#050505]">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none"></div>
                
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[90%] md:max-w-[85%] border-l-4 p-4 ${msg.role === 'user' ? 'border-red-500 bg-red-950/20 text-red-100' : 'border-gray-600 bg-gray-900/30 text-gray-300'}`}>
                            <p className="text-[10px] font-bold mb-1 opacity-50 uppercase tracking-wider">{msg.role === 'user' ? centralConfig.accountName : centralConfig.aiName}</p>
                            <MarkdownRenderer content={msg.content} />
                        </div>
                    </div>
                ))}
                {isTyping && (
                    <div className="flex items-center gap-3 pl-4">
                        <div className="border-l-4 border-red-500 bg-red-950/10 p-3 rounded-r">
                            <PulseLoader color="#dc2626" size={6} speedMultiplier={0.8} />
                        </div>
                        <span className="text-red-500 text-xs tracking-widest animate-pulse">PROCESSING...</span>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="bg-black border-t-2 border-red-900 p-3 md:p-4 z-20">
                <form onSubmit={handleSend} className="flex gap-3 md:gap-4 items-center max-w-6xl mx-auto">
                    <input 
                        type="text" 
                        value={input} 
                        onChange={e=>setInput(e.target.value)} 
                        placeholder="ENTER COMMAND..." 
                        className="flex-grow bg-gray-900/50 border border-red-900/50 p-2 md:p-3 text-red-500 focus:outline-none focus:border-red-500 focus:bg-black transition-all placeholder-red-900/50 font-bold tracking-wide text-sm md:text-base"
                        disabled={isTyping}
                    />
                    <button type="submit" disabled={!input.trim()} className="bg-red-900 hover:bg-red-700 text-black px-4 md:px-6 py-2 md:py-3 font-bold uppercase tracking-widest transition clip-path-slant text-sm md:text-base">
                        SEND
                    </button>
                </form>
                <div className="text-center mt-2 flex justify-between items-center text-[8px] md:text-[10px] text-red-900 font-bold uppercase tracking-[0.2em] max-w-6xl mx-auto">
                    <span>ENCRYPTED CONNECTION</span>
                    <span className="bg-red-900/20 px-2 py-1 border border-red-900/30 text-red-500 cursor-pointer hover:bg-red-900 hover:text-black transition">DEV &lt;/&gt; {centralConfig.devName}</span>
                </div>
            </div>
        </div>

        <style jsx>{`
            .custom-scrollbar::-webkit-scrollbar { width: 8px; }
            .custom-scrollbar::-webkit-scrollbar-track { background: #000; }
            .custom-scrollbar::-webkit-scrollbar-thumb { background: #450a0a; border: 1px solid #000; }
            .clip-path-slant { clip-path: polygon(10% 0, 100% 0, 100% 100%, 0% 100%); }
            .glitch-text { text-shadow: 2px 0 #fff, -2px 0 #000; }
        `}</style>
    </div>
  );
}
