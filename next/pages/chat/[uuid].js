import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../components/AuthContext';
import { useRouter } from 'next/router';
import Lottie from 'lottie-react';
import loadingAnimation from '../../public/loading-animation.json';
import { FaPaperPlane, FaRobot, FaUser, FaHistory, FaPlus, FaTimes, FaCog, FaMicrochip, FaCode, FaPaintBrush, FaBug, FaDatabase, FaImage, FaTrash, FaShieldAlt, FaSkull, FaGem } from 'react-icons/fa';
import { PulseLoader } from 'react-spinners';
import MarkdownRenderer from '../../components/MarkdownRenderer';
import OnboardingTour from '../../components/OnboardingTour';
import { v4 as uuidv4 } from 'uuid';

const ChatSession = () => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { uuid } = router.query;
  
  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState('');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [showSidebar, setShowSidebar] = useState(false);
  const [runTour, setRunTour] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const canEditPersona = user && (user.role === 'demon' || user.role === 'admin');
  const isVisionModel = selectedModel.includes('vision') || selectedModel.includes('llava');

  const templates = isVisionModel ? [
    { icon: <FaImage/>, title: "Describe Image", prompt: "Describe what is in this image in detail." },
    { icon: <FaCode/>, title: "Extract Code", prompt: "Extract and write down any code you see in this image." }
  ] : [
    { icon: <FaCode/>, title: "Fullstack App", prompt: "Create a fullstack Todo App using React, Node.js, and MongoDB." },
    { icon: <FaPaintBrush/>, title: "Design Landing", prompt: "Design a modern landing page with Tailwind CSS." },
    { icon: <FaBug/>, title: "Debug Code", prompt: "Analyze this code for bugs: [PASTE CODE]" }
  ];

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user?.token && router.isReady && mounted) {
      fetchModels();
      fetchChatHistory();
      
      if (typeof window !== 'undefined') {
        const hasSeenTour = localStorage.getItem('hasSeenTour');
        if (!hasSeenTour) setRunTour(true);
      }

      if (uuid && uuid !== 'new') loadChatSession(uuid);
      else setMessages([]);
    }
  }, [user, uuid, router.isReady, mounted]);

  const finishTour = () => {
    setRunTour(false);
    if (typeof window !== 'undefined') localStorage.setItem('hasSeenTour', 'true');
  };

  const fetchModels = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ollama-models`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setModels(data);
        if (data.length > 0) setSelectedModel(data[0].model);
      }
    } catch (err) {}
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
        if (data.systemPrompt) setSystemPrompt(data.systemPrompt);
      }
    } catch (err) {}
  };

  const deleteChat = async (sessionId, e) => {
    e.stopPropagation();
    if(!confirm("Delete this chat?")) return;
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/chat/${sessionId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user.token}` }
    });
    fetchChatHistory();
    if (uuid === sessionId) router.push('/chat/new');
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => setSelectedImage(reader.result);
        reader.readAsDataURL(file);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const promptToSend = typeof e === 'string' ? e : input;
    if ((!promptToSend.trim() && typeof e !== 'string') || !selectedModel) return;
    
    if (!user.apiKey) {
      alert("Generate API Key first");
      return;
    }

    const currentUuid = uuid === 'new' ? uuidv4() : uuid;
    if (uuid === 'new') router.replace(`/chat/${currentUuid}`, undefined, { shallow: true });

    const userMessage = { role: 'user', content: promptToSend, images: selectedImage ? [selectedImage] : [] };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    const imgToSend = selectedImage ? [selectedImage.split(',')[1]] : []; 
    setSelectedImage(null);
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
          model: selectedModel,
          prompt: promptToSend,
          sessionId: currentUuid,
          systemPrompt: canEditPersona ? systemPrompt : undefined,
          images: imgToSend
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setMessages(prev => [...prev, { role: 'ai', content: data.response }]);
      fetchChatHistory(); 
    } catch (err) {
      setMessages(prev => [...prev, { role: 'error', content: err.message }]);
    } finally {
      setIsTyping(false);
    }
  };

  if (!mounted || authLoading || !user || !router.isReady) return null;

  return (
    <div className="flex h-[calc(100vh-80px)] bg-[#020617] text-white overflow-hidden relative font-sans">
      
      <OnboardingTour isActive={runTour} onComplete={finishTour} />

      <div id="chat-history-sidebar" className={`fixed inset-y-0 left-0 transform ${showSidebar ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition duration-300 ease-in-out z-30 w-80 glass-panel flex flex-col border-r border-gray-700/50 shadow-[10px_0_30px_-5px_rgba(0,0,0,0.5)]`}>
        <div className="p-5 border-b border-gray-700/50 flex justify-between items-center bg-gray-900/80 backdrop-blur-md shadow-header">
          <h2 className="font-extrabold flex items-center text-lg text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 drop-shadow-sm">
            <FaHistory className="mr-2 text-purple-400"/> History
          </h2>
          <div className="flex gap-2">
            <button onClick={() => {router.push('/chat/new'); setShowSidebar(false);}} className="bg-gradient-to-r from-purple-600 to-pink-600 p-2.5 rounded-xl hover:shadow-glow transition-all shadow-lg text-white"><FaPlus/></button>
            <button onClick={() => setShowSidebar(false)} className="md:hidden bg-gray-700 p-2 rounded-lg hover:bg-gray-600 text-white"><FaTimes/></button>
          </div>
        </div>
        <div className="flex-grow overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {chatHistory.map(chat => (
            <div key={chat.sessionId} onClick={() => {router.push(`/chat/${chat.sessionId}`); setShowSidebar(false);}} className={`p-4 rounded-xl cursor-pointer hover:bg-gray-800/80 transition-all border border-transparent hover:border-purple-500/50 group relative overflow-hidden flex justify-between items-center ${uuid === chat.sessionId ? 'bg-gradient-to-r from-gray-800 to-gray-900 border-l-4 border-l-purple-500 shadow-lg' : 'bg-gray-900/40'}`}>
              <div className="truncate relative z-10 w-full pr-2">
                  <p className="truncate text-sm font-semibold text-gray-200 group-hover:text-white">{chat.title}</p>
                  <p className="text-[10px] text-gray-500 mt-1">{new Date(chat.updatedAt).toLocaleDateString()}</p>
              </div>
              <button onClick={(e) => deleteChat(chat.sessionId, e)} className="text-gray-500 hover:text-red-500 z-20"><FaTrash size={12}/></button>
              {uuid === chat.sessionId && <div className="absolute inset-0 bg-purple-500/5 blur-xl"></div>}
            </div>
          ))}
        </div>
      </div>

      <div className="flex-grow flex flex-col relative w-full bg-[#020617]">
        <div className="glass-panel shadow-header border-b border-gray-700/50 p-4 md:px-6 py-4 flex items-center justify-between z-20 sticky top-0">
          <div className="flex items-center">
            <button onClick={() => setShowSidebar(!showSidebar)} className="md:hidden mr-4 text-gray-300 hover:text-white"><FaHistory className="text-xl"/></button>
            <div className="flex items-center gap-4">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative bg-gray-900 p-2.5 rounded-xl flex items-center justify-center">
                  <FaRobot className="text-white text-2xl" />
                </div>
              </div>
              <div>
                <h1 className="font-extrabold text-xl leading-none text-rainbow tracking-tight">Rainbow Ruby</h1>
                <div className="flex items-center text-[10px] text-gray-400 font-bold tracking-widest mt-1 uppercase">
                  <FaMicrochip className="mr-1 text-purple-500"/> {isVisionModel ? 'Vision Enabled' : 'AI Copilot'}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3" id="model-selector">
            <div className="relative group shadow-lg">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur opacity-20 group-hover:opacity-60 transition duration-500"></div>
              <div className="relative bg-gray-900 rounded-xl flex items-center">
                <FaMicrochip className="absolute left-3 text-purple-400 z-10" />
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="bg-transparent text-white text-sm rounded-xl pl-10 p-2.5 w-32 sm:w-56 appearance-none focus:outline-none cursor-pointer font-semibold relative z-10"
                >
                  {models.map(m => <option key={m.model} value={m.model} className="bg-gray-900 text-gray-200">{m.model}</option>)}
                </select>
              </div>
            </div>
            
            {canEditPersona && (
              <button 
                onClick={() => setShowSettings(!showSettings)} 
                className="relative p-2.5 bg-gray-800 hover:bg-gray-700 rounded-xl border border-gray-700 transition-all shadow-lg group overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <FaCog className="text-gray-300 group-hover:text-white relative z-10"/>
              </button>
            )}
          </div>
        </div>

        {showSettings && canEditPersona && (
          <div className="absolute top-24 right-6 z-50 bg-[#1e1e2e]/95 backdrop-blur-2xl border border-purple-500/30 p-6 rounded-2xl shadow-glow w-96 animate-fade-in-up">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 flex items-center gap-2">
                {user.role === 'admin' ? <FaShieldAlt/> : user.role === 'demon' ? <FaSkull/> : <FaGem/>} 
                Persona Setting
              </h3>
              <button onClick={() => setShowSettings(false)} className="text-gray-500 hover:text-white"><FaTimes/></button>
            </div>
            <p className="text-xs text-gray-400 mb-3">Define the AI's personality strictly. It will follow this over default rules.</p>
            <textarea 
              value={systemPrompt} 
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="e.g. You are a Senior React Developer..."
              className="w-full bg-black/50 border border-gray-600 rounded-xl p-4 text-sm h-40 text-gray-200 mb-4 focus:border-purple-500 outline-none resize-none shadow-inner"
            />
            <button onClick={() => setShowSettings(false)} className="w-full bg-gradient-to-r from-purple-600 to-pink-600 py-3 rounded-xl text-sm font-bold text-white hover:shadow-glow transition-all shadow-lg">
              Save Persona Configuration
            </button>
          </div>
        )}

        <div className="flex-grow overflow-y-auto p-4 md:p-8 space-y-8 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
          {messages.length === 0 && (
             <div className="h-full flex flex-col items-center justify-center opacity-100 animate-fade-in-up">
               <div className="relative w-48 h-48 mb-8">
                 <div className="absolute inset-0 bg-purple-500/30 blur-[60px] rounded-full animate-pulse"></div>
                 <div className="relative z-10 w-full h-full">
                    <Lottie animationData={loadingAnimation} loop={true} />
                 </div>
               </div>
               <h2 className="text-3xl font-extrabold mb-3 text-white drop-shadow-lg text-center">{isVisionModel ? "Vision Mode Active" : "Start Building"}</h2>
               <p className="text-gray-400 mb-10 text-center max-w-md leading-relaxed">{isVisionModel ? "Upload an image to analyze." : "Choose a template to kickstart your journey."}</p>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full max-w-4xl px-4">
                 {templates.map((t, i) => (
                   <button 
                    key={i} 
                    onClick={() => {setInput(t.prompt); handleSend(t.prompt);}} 
                    className="bg-gray-800/60 backdrop-blur-sm border border-gray-700/50 p-5 rounded-2xl flex items-start gap-5 text-left group hover:bg-gray-800 transition-all hover:-translate-y-1 hover:shadow-glow hover:border-purple-500/50"
                   >
                     <div className="bg-gray-900 p-3.5 rounded-xl text-2xl text-purple-400 group-hover:text-white group-hover:bg-purple-600 transition-all border border-gray-700 group-hover:border-purple-500 shadow-md">
                       {t.icon}
                     </div>
                     <div>
                       <h3 className="font-bold text-gray-100 group-hover:text-purple-300 transition-colors text-lg">{t.title}</h3>
                       <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">{t.prompt}</p>
                     </div>
                   </button>
                 ))}
               </div>
             </div>
          )}

          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up group`}>
              <div className={`flex items-start max-w-[95%] md:max-w-[85%] lg:max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                
                <div className={`flex-shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center mt-1 shadow-[0_5px_15px_rgba(0,0,0,0.5)] border border-white/10 relative overflow-hidden ${msg.role === 'user' ? 'bg-gradient-to-br from-blue-600 to-indigo-600 ml-4' : 'bg-gradient-to-br from-purple-600 to-pink-600 mr-4'}`}>
                  {msg.role === 'user' ? <FaUser className="text-sm text-white"/> : <FaRobot className="text-lg text-white"/>}
                </div>

                <div className={`p-6 rounded-3xl text-sm md:text-base leading-7 shadow-xl backdrop-blur-sm transition-all duration-300 ${
                  msg.role === 'user' 
                    ? 'bg-gradient-to-br from-blue-600/90 to-indigo-700/90 text-white rounded-tr-sm shadow-[0_10px_20px_-5px_rgba(37,99,235,0.4)]' 
                    : 'bg-[#151b2b]/95 text-gray-100 rounded-tl-sm border border-gray-700/50 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)]'
                }`}>
                  {msg.images && msg.images.length > 0 && (
                    <img src={msg.images[0]} alt="Uploaded" className="max-w-full rounded-lg mb-4 border border-white/20"/>
                  )}
                  {msg.role === 'user' ? msg.content : <MarkdownRenderer content={msg.content} />}
                </div>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex items-center gap-4 ml-16 animate-pulse">
              <div className="bg-gray-800/80 px-5 py-4 rounded-3xl rounded-tl-sm border border-gray-700 shadow-lg">
                <PulseLoader color="#c084fc" size={8} speedMultiplier={0.6} />
              </div>
              <span className="text-xs text-purple-400 font-bold tracking-widest uppercase">Thinking...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="glass-panel p-5 md:p-6 border-t border-gray-700/50 z-20 shadow-[0_-10px_40px_-10px_rgba(0,0,0,0.8)]" id="chat-input-area">
          <form onSubmit={handleSend} className="max-w-4xl mx-auto relative flex items-center group gap-3">
            {isVisionModel && (
                <>
                    <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageUpload}/>
                    <button type="button" onClick={() => fileInputRef.current.click()} className="p-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-purple-400 transition shadow-lg border border-gray-600 relative">
                        <FaImage className="text-xl"/>
                        {selectedImage && <span className="absolute -top-1 -right-1 h-3 w-3 bg-green-500 rounded-full animate-pulse border border-black"></span>}
                    </button>
                </>
            )}
            <div className="relative flex-grow">
                <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isVisionModel ? "Ask about the image..." : "Type your command..."}
                className="w-full bg-[#0f172a] text-white rounded-2xl border border-gray-600 pl-6 pr-16 py-4 focus:border-purple-500 outline-none shadow-inner placeholder-gray-500 transition-all text-base font-medium"
                disabled={isTyping}
                />
                <button 
                type="submit" 
                disabled={!input.trim() || isTyping} 
                className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-2.5 rounded-xl text-white shadow-lg transition-all active:scale-95 ${!input.trim() || isTyping ? 'bg-gray-700 cursor-not-allowed text-gray-500' : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:shadow-glow'}`}
                >
                {isTyping ? <PulseLoader color="#fff" size={5}/> : <FaPaperPlane className="text-lg"/>}
                </button>
            </div>
          </form>
          <div className="text-center mt-4">
             <p className="text-[10px] text-gray-500 uppercase tracking-[0.2em] font-bold opacity-60">Rainbow Ruby AI Copilot • V2.0 Ultimate</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatSession;
