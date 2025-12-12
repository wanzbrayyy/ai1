import { useEffect, useState } from 'react';
import { useAuth } from '../components/AuthContext';
import { useRouter } from 'next/router';
import { FaUserCircle, FaKey, FaShieldAlt, FaSave, FaQrcode, FaChartLine, FaEnvelope, FaLock, FaCopy, FaCheck, FaCode, FaTerminal } from 'react-icons/fa';
import { PulseLoader } from 'react-spinners';

const ProfilePage = () => {
  const { user, loading, updateApiKey } = useAuth();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [editForm, setEditForm] = useState({ fullName: '', email: '', password: '' });
  const [twoFaSetup, setTwoFaSetup] = useState(null);
  const [otpCode, setOtpCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
    if (user) fetchProfile();
  }, [user, loading]);

  const fetchProfile = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (res.ok) {
        const json = await res.json();
        setData(json.user);
        setEditForm({ fullName: json.user.fullName || '', email: json.user.email || '', password: '' });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/update-profile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
      body: JSON.stringify(editForm)
    });
    if (res.ok) {
        alert("Profile Updated Successfully");
        fetchProfile();
    }
  };

  const setup2FA = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/setup-2fa`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${user.token}` }
    });
    const json = await res.json();
    setTwoFaSetup(json);
  };

  const verify2FA = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/enable-2fa`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
      body: JSON.stringify({ token: otpCode, secret: twoFaSetup.secret })
    });
    if (res.ok) {
      alert("Two-Factor Authentication Enabled!");
      setTwoFaSetup(null);
      fetchProfile();
    } else {
      alert("Invalid OTP Code. Please try again.");
    }
  };

  const generateKey = async () => {
    setIsGenerating(true);
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/generate-apikey`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${user.token}` }
    });
    const json = await res.json();
    setData(prev => ({ ...prev, apiKey: json.apiKey }));
    updateApiKey(json.apiKey);
    setIsGenerating(false);
  };

  const copyToClipboard = (text) => {
    if (!text) return;
    
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }).catch(err => {
            console.error('Failed to copy: ', err);
            fallbackCopyTextToClipboard(text);
        });
    } else {
        fallbackCopyTextToClipboard(text);
    }
  };

  const fallbackCopyTextToClipboard = (text) => {
    var textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.top = "0";
    textArea.style.left = "0";
    textArea.style.position = "fixed";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      var successful = document.execCommand('copy');
      if (successful) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.error('Fallback: Oops, unable to copy', err);
    }
    document.body.removeChild(textArea);
  };

  if (!data) return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <PulseLoader color="#a855f7" size={15} />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020617] text-white p-4 md:p-8 font-sans overflow-x-hidden">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-8 text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 drop-shadow-lg">
          Command Center
        </h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-3 space-y-6">
            <div className="glass-panel p-6 rounded-3xl text-center border-t border-purple-500/30 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-600 to-pink-600"></div>
                <div className="relative inline-block mb-4">
                    <img src={data.profilePic} alt="Profile" className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-purple-500/50 shadow-[0_0_30px_rgba(168,85,247,0.4)] object-cover" />
                    <div className={`absolute bottom-2 right-2 w-5 h-5 md:w-6 md:h-6 rounded-full border-4 border-[#0f172a] ${data.isBanned ? 'bg-red-500' : 'bg-green-500'}`}></div>
                </div>
                <h2 className="text-xl md:text-2xl font-bold text-white mb-1 truncate">{data.fullName || data.username}</h2>
                <p className="text-purple-400 font-mono text-sm mb-4 truncate">@{data.username}</p>
                <div className={`inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border ${
                    data.role === 'admin' ? 'bg-red-900/30 border-red-500 text-red-400' :
                    data.role === 'demon' ? 'bg-black border-red-600 text-red-600 shadow-glow' :
                    data.role === 'premium' ? 'bg-purple-900/30 border-purple-500 text-purple-400' :
                    'bg-gray-800 border-gray-600 text-gray-400'
                }`}>
                    {data.role} ACCOUNT
                </div>
            </div>

            <div className="glass-panel p-3 rounded-2xl flex flex-col gap-2">
                <button onClick={() => setActiveTab('overview')} className={`p-3 rounded-xl text-left font-bold transition-all flex items-center gap-3 ${activeTab === 'overview' ? 'bg-purple-600 text-white shadow-lg' : 'hover:bg-gray-800 text-gray-400'}`}>
                    <FaChartLine className="text-lg"/> Overview
                </button>
                <button onClick={() => setActiveTab('developer')} className={`p-3 rounded-xl text-left font-bold transition-all flex items-center gap-3 ${activeTab === 'developer' ? 'bg-purple-600 text-white shadow-lg' : 'hover:bg-gray-800 text-gray-400'}`}>
                    <FaCode className="text-lg"/> Developer API
                </button>
                <button onClick={() => setActiveTab('settings')} className={`p-3 rounded-xl text-left font-bold transition-all flex items-center gap-3 ${activeTab === 'settings' ? 'bg-purple-600 text-white shadow-lg' : 'hover:bg-gray-800 text-gray-400'}`}>
                    <FaUserCircle className="text-lg"/> Edit Profile
                </button>
                <button onClick={() => setActiveTab('security')} className={`p-3 rounded-xl text-left font-bold transition-all flex items-center gap-3 ${activeTab === 'security' ? 'bg-purple-600 text-white shadow-lg' : 'hover:bg-gray-800 text-gray-400'}`}>
                    <FaShieldAlt className="text-lg"/> Security & 2FA
                </button>
            </div>
          </div>

          <div className="lg:col-span-9">
            <div className="glass-panel p-6 md:p-8 rounded-3xl min-h-[500px] relative">
                
                {activeTab === 'overview' && (
                    <div className="space-y-8 animate-fade-in-up">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-6 rounded-2xl border border-gray-700 shadow-lg relative overflow-hidden">
                                <h3 className="text-gray-400 text-xs uppercase font-bold tracking-widest mb-2">Total Requests</h3>
                                <div className="text-4xl font-extrabold text-white flex items-baseline gap-2">
                                    {data.apiUsage} <span className="text-sm text-gray-500 font-normal">/ {data.role === 'free' ? '100' : '∞'}</span>
                                </div>
                                <div className="absolute right-4 top-4 text-purple-500/20 text-6xl"><FaChartLine/></div>
                            </div>
                            <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-6 rounded-2xl border border-gray-700 shadow-lg relative overflow-hidden">
                                <h3 className="text-gray-400 text-xs uppercase font-bold tracking-widest mb-2">Account Status</h3>
                                <div className="text-4xl font-extrabold text-green-400 flex items-center gap-2">
                                    Active <div className="w-3 h-3 bg-green-500 rounded-full animate-ping"></div>
                                </div>
                                <p className="text-gray-500 text-sm mt-2">System Operational</p>
                                <div className="absolute right-4 top-4 text-green-500/20 text-6xl"><FaCheck/></div>
                            </div>
                        </div>

                        <div className="bg-gray-900/50 p-6 rounded-2xl border border-purple-500/30">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
                                <h3 className="text-purple-300 font-bold flex items-center gap-2"><FaKey/> SECRET API KEY</h3>
                                <button onClick={() => copyToClipboard(data.apiKey)} className="text-xs bg-gray-800 px-3 py-1.5 rounded-lg text-gray-300 hover:text-white transition flex items-center gap-2 border border-gray-700">
                                    {copied ? <FaCheck className="text-green-400"/> : <FaCopy/>} {copied ? "Copied" : "Copy Key"}
                                </button>
                            </div>
                            <div className="bg-black/60 p-4 rounded-xl border border-gray-800 font-mono text-sm break-all text-green-400 shadow-inner overflow-x-auto">
                                {data.apiKey || "NO API KEY GENERATED"}
                            </div>
                            <button 
                                onClick={generateKey} 
                                disabled={isGenerating}
                                className="mt-4 w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-bold text-white hover:shadow-glow transition-all active:scale-95 disabled:opacity-50"
                            >
                                {isGenerating ? "Generating..." : "Generate New Secret Key"}
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'developer' && (
                    <div className="space-y-6 animate-fade-in-up">
                        <div className="flex items-center gap-3 border-b border-gray-700 pb-4">
                            <FaTerminal className="text-3xl text-purple-500" />
                            <div>
                                <h2 className="text-2xl font-bold">Developer API</h2>
                                <p className="text-sm text-gray-400">Integrate Rainbow Ruby models into your own applications.</p>
                            </div>
                        </div>

                        <div className="grid gap-6">
                            <div className="bg-[#1e1e1e] rounded-xl border border-gray-700 overflow-hidden">
                                <div className="bg-[#2d2d2d] px-4 py-2 text-xs font-bold text-gray-400 flex justify-between items-center">
                                    <span>cURL Example</span>
                                    <button onClick={() => copyToClipboard(`curl -X POST ${process.env.NEXT_PUBLIC_API_URL}/chat \\\n-H "Content-Type: application/json" \\\n-H "x-api-key: ${data.apiKey}" \\\n-d '{"model": "qwen:latest", "prompt": "Hello World"}'`)} className="hover:text-white"><FaCopy/></button>
                                </div>
                                <pre className="p-4 text-green-400 font-mono text-sm overflow-x-auto">
                                    {`curl -X POST ${process.env.NEXT_PUBLIC_API_URL}/chat \\
-H "Content-Type: application/json" \\
-H "x-api-key: ${data.apiKey}" \\
-d '{"model": "qwen:latest", "prompt": "Hello World"}'`}
                                </pre>
                            </div>

                            <div className="bg-[#1e1e1e] rounded-xl border border-gray-700 overflow-hidden">
                                <div className="bg-[#2d2d2d] px-4 py-2 text-xs font-bold text-gray-400 flex justify-between items-center">
                                    <span>Node.js Example</span>
                                    <button onClick={() => copyToClipboard(`const response = await fetch('${process.env.NEXT_PUBLIC_API_URL}/chat', {\n  method: 'POST',\n  headers: {\n    'Content-Type': 'application/json',\n    'x-api-key': '${data.apiKey}'\n  },\n  body: JSON.stringify({ model: 'llama3', prompt: 'Hi AI' })\n});`)} className="hover:text-white"><FaCopy/></button>
                                </div>
                                <pre className="p-4 text-blue-300 font-mono text-sm overflow-x-auto">
{`const response = await fetch('${process.env.NEXT_PUBLIC_API_URL}/chat', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': '${data.apiKey}'
  },
  body: JSON.stringify({ 
    model: 'llama3', 
    prompt: 'Explain Quantum Physics' 
  })
});
const data = await response.json();
console.log(data.response);`}
                                </pre>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'settings' && (
                    <form onSubmit={handleUpdate} className="space-y-6 animate-fade-in-up max-w-lg mx-auto">
                        <h2 className="text-2xl font-bold mb-6 border-b border-gray-700 pb-4">Edit Profile Information</h2>
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400 ml-1">Full Name</label>
                            <div className="relative">
                                <FaUserCircle className="absolute left-4 top-3.5 text-gray-500"/>
                                <input type="text" value={editForm.fullName} onChange={e=>setEditForm({...editForm, fullName: e.target.value})} className="w-full bg-gray-800/50 border border-gray-600 rounded-xl py-3 pl-12 pr-4 text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-all"/>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400 ml-1">Email Address</label>
                            <div className="relative">
                                <FaEnvelope className="absolute left-4 top-3.5 text-gray-500"/>
                                <input type="email" value={editForm.email} onChange={e=>setEditForm({...editForm, email: e.target.value})} className="w-full bg-gray-800/50 border border-gray-600 rounded-xl py-3 pl-12 pr-4 text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-all"/>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400 ml-1">New Password (Leave blank to keep)</label>
                            <div className="relative">
                                <FaLock className="absolute left-4 top-3.5 text-gray-500"/>
                                <input type="password" value={editForm.password} onChange={e=>setEditForm({...editForm, password: e.target.value})} className="w-full bg-gray-800/50 border border-gray-600 rounded-xl py-3 pl-12 pr-4 text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-all"/>
                            </div>
                        </div>
                        <button type="submit" className="w-full py-4 bg-green-600 hover:bg-green-500 rounded-xl font-bold text-white shadow-lg transition-all transform hover:translate-y-[-2px] flex items-center justify-center gap-2">
                            <FaSave/> Save Changes
                        </button>
                    </form>
                )}

                {activeTab === 'security' && (
                    <div className="animate-fade-in-up">
                        <h2 className="text-2xl font-bold mb-6 border-b border-gray-700 pb-4 flex items-center gap-2"><FaShieldAlt className="text-purple-500"/> Two-Factor Authentication</h2>
                        
                        {data.isTwoFactorEnabled ? (
                            <div className="bg-green-900/20 border border-green-500 p-6 rounded-2xl flex items-center gap-4">
                                <div className="bg-green-500/20 p-4 rounded-full">
                                    <FaShieldAlt className="text-3xl text-green-500"/>
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-green-400">2FA is Enabled</h3>
                                    <p className="text-gray-400 text-sm">Your account is secure. Authentication codes are required for login.</p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <p className="text-gray-300">Secure your account by adding an extra layer of protection using Google Authenticator or Authy.</p>
                                
                                {!twoFaSetup ? (
                                    <button onClick={setup2FA} className="py-3 px-6 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-white shadow-lg transition-all flex items-center gap-2">
                                        <FaQrcode/> Setup 2FA Now
                                    </button>
                                ) : (
                                    <div className="bg-gray-800 border border-gray-700 p-6 rounded-2xl flex flex-col items-center text-center space-y-4 animate-fade-in-up">
                                        <h3 className="font-bold text-lg">Scan QR Code</h3>
                                        <div className="bg-white p-3 rounded-xl shadow-lg">
                                            <img src={twoFaSetup.qrCodeUrl} alt="QR Code" className="w-48 h-48"/>
                                        </div>
                                        <div className="w-full max-w-sm">
                                            <p className="text-xs text-gray-500 uppercase font-bold mb-2">Or enter manual key</p>
                                            <code className="block bg-black p-3 rounded-lg text-yellow-400 font-mono text-sm tracking-wider select-all cursor-pointer border border-gray-700 break-all" onClick={(e)=>copyToClipboard(e.target.innerText)}>
                                                {twoFaSetup.secret}
                                            </code>
                                        </div>
                                        <div className="w-full max-w-sm pt-4 border-t border-gray-700 mt-4">
                                            <p className="text-sm text-gray-300 mb-3">Enter the 6-digit code from your app to verify:</p>
                                            <div className="flex gap-2 justify-center">
                                                <input 
                                                    type="text" 
                                                    placeholder="000000" 
                                                    maxLength={6}
                                                    value={otpCode} 
                                                    onChange={e=>setOtpCode(e.target.value)} 
                                                    className="bg-gray-700 border border-gray-600 rounded-xl py-3 px-4 text-white text-center font-mono text-xl tracking-[0.5em] w-full focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
                                                />
                                                <button onClick={verify2FA} className="bg-green-600 hover:bg-green-500 px-6 rounded-xl font-bold shadow-lg">Verify</button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
