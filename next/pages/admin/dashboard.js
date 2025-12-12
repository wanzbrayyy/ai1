import { useEffect, useState } from 'react';
import { useAuth } from '../../components/AuthContext';
import { useRouter } from 'next/router';
import { FaUsers, FaComments, FaTools, FaTrash, FaShieldAlt, FaSave, FaIndustry, FaKey, FaCopy, FaCheck, FaPowerOff, FaBell, FaPaperPlane } from 'react-icons/fa';

const AdminDashboard = () => {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  const [stats, setStats] = useState(null);
  const [standardPersona, setStandardPersona] = useState("");
  const [premiumPersona, setPremiumPersona] = useState("");
  
  const [centralForm, setCentralForm] = useState({ accountName: '', aiName: 'CentralGPT', devName: 'XdpzQ' });
  const [generatedKey, setGeneratedKey] = useState('');
  const [isGeneratingKey, setIsGeneratingKey] = useState(false);
  const [copied, setCopied] = useState(false);

  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [broadcastType, setBroadcastType] = useState('info');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user || !user.isAdmin) router.push('/login');
      else fetchStats();
    }
  }, [user, loading]);

  const fetchStats = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/stats`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      const data = await res.json();
      setStats(data);
      setStandardPersona(data.standardPersona || "");
      setPremiumPersona(data.premiumPersona || "");
    } catch (e) {
      console.error(e);
    }
  };

  const toggleMaintenance = async () => {
    if(!stats) return;
    const newState = !stats.maintenanceMode;
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/maintenance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
      body: JSON.stringify({ enabled: newState })
    });
    if (res.ok) {
        setStats(prev => ({ ...prev, maintenanceMode: newState }));
    }
  };

  const sendBroadcast = async (e) => {
    e.preventDefault();
    if(!broadcastMsg) return;
    setIsSending(true);
    
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/notify-all`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify({ message: broadcastMsg, type: broadcastType })
    });

    if(res.ok) {
        alert("Broadcast Sent!");
        setBroadcastMsg('');
    }
    setIsSending(false);
  };

  const generateCentralKey = async () => {
    if (!centralForm.accountName.trim()) {
        alert("Account Name is required!");
        return;
    }

    setIsGeneratingKey(true);
    setGeneratedKey('');

    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/generate-central-key`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
            body: JSON.stringify(centralForm)
        });
        const data = await res.json();
        
        if(data.success) {
            setGeneratedKey(data.accessKey);
            fetchStats();
        } else {
            alert("Error: " + (data.error || "Unknown"));
        }
    } catch (e) {
        alert("Connection Error");
    } finally {
        setIsGeneratingKey(false);
    }
  };

  const updateRole = async (userId, newRole) => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/update-role`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
      body: JSON.stringify({ userId, role: newRole })
    });
    if (res.ok) fetchStats();
  };

  const savePersona = async (type, personaContent) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/system-persona`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
      body: JSON.stringify({ type, persona: personaContent })
    });
    alert(`${type.toUpperCase()} Persona Updated`);
  };

  const deleteUser = async (userId) => {
    if(!confirm("Delete user? This action cannot be undone.")) return;
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/delete-user`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
      body: JSON.stringify({ userId })
    });
    if (res.ok) fetchStats();
  };

  const copyToClipboard = (text) => {
    if (!text) return;
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    } else {
        let textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
            document.execCommand('copy');
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {}
        document.body.removeChild(textArea);
    }
  };

  if (!stats) return <div className="p-10 text-white flex justify-center h-screen items-center text-xl font-bold">Loading Dashboard...</div>;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8 pb-20 font-sans">
      <h1 className="text-4xl font-bold mb-8 text-red-500 flex items-center border-b border-gray-800 pb-4">
        <FaShieldAlt className="mr-3"/> Admin Dashboard
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gray-800 p-6 rounded-xl border-l-4 border-blue-500 shadow-lg flex items-center justify-between transition hover:bg-gray-750">
            <div>
              <p className="text-gray-400 text-sm font-bold uppercase">Total Users</p>
              <h2 className="text-4xl font-extrabold text-white">{stats.userCount}</h2>
            </div>
            <FaUsers className="text-5xl text-blue-500 opacity-30"/>
        </div>
        
        <div className="bg-gray-800 p-6 rounded-xl border-l-4 border-purple-500 shadow-lg flex items-center justify-between transition hover:bg-gray-750">
            <div>
              <p className="text-gray-400 text-sm font-bold uppercase">Total Chats</p>
              <h2 className="text-4xl font-extrabold text-white">{stats.chatCount}</h2>
            </div>
            <FaComments className="text-5xl text-purple-500 opacity-30"/>
        </div>

        <div 
            onClick={toggleMaintenance}
            className={`cursor-pointer p-6 rounded-xl border-l-4 shadow-lg flex items-center justify-between transition-all transform hover:scale-[1.02] ${stats.maintenanceMode ? 'bg-red-900/20 border-red-500' : 'bg-gray-800 border-green-500'}`}
        >
            <div>
              <p className={`text-sm font-bold uppercase ${stats.maintenanceMode ? 'text-red-400' : 'text-green-400'}`}>Maintenance Mode</p>
              <h2 className={`text-3xl font-extrabold ${stats.maintenanceMode ? 'text-red-500' : 'text-green-500'}`}>
                {stats.maintenanceMode ? 'ACTIVE' : 'INACTIVE'}
              </h2>
              <p className="text-xs text-gray-500 mt-1">Click to Toggle</p>
            </div>
            <FaPowerOff className={`text-5xl opacity-50 ${stats.maintenanceMode ? 'text-red-500 animate-pulse' : 'text-green-500'}`}/>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg">
            <h2 className="text-xl font-bold mb-4 text-blue-400 flex items-center"><FaBell className="mr-2"/> System Broadcast</h2>
            <form onSubmit={sendBroadcast} className="space-y-4">
                <div>
                    <label className="text-xs text-gray-400 uppercase font-bold">Notification Type</label>
                    <div className="flex gap-2 mt-2">
                        {['info', 'success', 'warning', 'error'].map(type => (
                            <button 
                                key={type}
                                type="button"
                                onClick={() => setBroadcastType(type)}
                                className={`px-3 py-1 rounded text-xs font-bold uppercase border ${broadcastType === type ? `bg-${type === 'error' ? 'red' : type === 'warning' ? 'yellow' : type === 'success' ? 'green' : 'blue'}-600 border-transparent text-white` : 'border-gray-600 text-gray-400'}`}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <label className="text-xs text-gray-400 uppercase font-bold">Message</label>
                    <input 
                        type="text" 
                        value={broadcastMsg}
                        onChange={e=>setBroadcastMsg(e.target.value)}
                        placeholder="Type notification message..."
                        className="w-full bg-gray-900 border border-gray-600 rounded p-3 text-white focus:outline-none focus:border-blue-500 mt-1"
                    />
                </div>
                <button disabled={isSending} className="w-full bg-blue-600 hover:bg-blue-500 py-3 rounded font-bold flex items-center justify-center gap-2 transition disabled:opacity-50">
                    {isSending ? "Sending..." : <><FaPaperPlane/> Send Broadcast</>}
                </button>
            </form>
          </div>

          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg flex flex-col gap-4">
            <div>
                <h2 className="text-xl font-bold mb-2 text-gray-300 flex items-center"><FaTools className="mr-2"/> Standard Persona (Free)</h2>
                <textarea 
                value={standardPersona}
                onChange={(e) => setStandardPersona(e.target.value)}
                className="w-full bg-gray-900 border border-gray-600 rounded p-3 text-sm h-24 text-white focus:outline-none mb-2"
                placeholder="System prompt for free users..."
                />
                <button onClick={() => savePersona('standard', standardPersona)} className="w-full bg-gray-700 hover:bg-gray-600 py-2 rounded font-bold transition">Save Standard</button>
            </div>
            <div className="border-t border-gray-700 pt-4">
                <h2 className="text-xl font-bold mb-2 text-purple-400 flex items-center"><FaSave className="mr-2"/> Premium Persona</h2>
                <textarea 
                value={premiumPersona}
                onChange={(e) => setPremiumPersona(e.target.value)}
                className="w-full bg-gray-900 border border-purple-500/30 rounded p-3 text-sm h-24 text-white focus:outline-none mb-2"
                placeholder="System prompt for Premium/Demon/Central/Admin..."
                />
                <button onClick={() => savePersona('premium', premiumPersona)} className="w-full bg-purple-600 hover:bg-purple-500 py-2 rounded font-bold transition">Save Premium</button>
            </div>
          </div>
      </div>

      <div className="bg-[#0a0a0a] border-2 border-red-900 p-6 rounded-xl mb-10 shadow-[0_0_30px_rgba(220,38,38,0.2)] font-mono relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
            <FaIndustry className="text-9xl text-red-600"/>
        </div>
        <h2 className="text-2xl font-bold mb-6 text-red-600 flex items-center tracking-widest relative z-10"><FaKey className="mr-3"/> TEMPLATE FACTORY</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 relative z-10">
            <div>
                <label className="text-xs text-red-800 uppercase font-bold block mb-2">User Account Name (Required)</label>
                <input type="text" placeholder="e.g. ShadowHunter" className="w-full bg-black border border-red-900 p-3 text-red-500 focus:outline-none focus:border-red-500 placeholder-red-900/50" value={centralForm.accountName} onChange={e=>setCentralForm({...centralForm, accountName: e.target.value})} />
            </div>
            <div>
                <label className="text-xs text-red-800 uppercase font-bold block mb-2">Custom AI Name</label>
                <input type="text" placeholder="Default: CentralGPT" className="w-full bg-black border border-red-900 p-3 text-red-500 focus:outline-none focus:border-red-500 placeholder-red-900/50" value={centralForm.aiName} onChange={e=>setCentralForm({...centralForm, aiName: e.target.value})} />
            </div>
            <div>
                <label className="text-xs text-red-800 uppercase font-bold block mb-2">Custom Developer Name</label>
                <input type="text" placeholder="Default: XdpzQ" className="w-full bg-black border border-red-900 p-3 text-red-500 focus:outline-none focus:border-red-500 placeholder-red-900/50" value={centralForm.devName} onChange={e=>setCentralForm({...centralForm, devName: e.target.value})} />
            </div>
        </div>

        <button 
            onClick={generateCentralKey} 
            disabled={isGeneratingKey}
            className={`w-full text-white font-bold py-3 uppercase tracking-widest transition shadow-lg relative z-10 ${isGeneratingKey ? 'bg-red-900/50 cursor-not-allowed' : 'bg-red-900 hover:bg-red-800'}`}
        >
            {isGeneratingKey ? "GENERATING ACCESS KEY..." : "GENERATE ACCESS KEY"}
        </button>

        {generatedKey && (
            <div className="mt-6 p-4 bg-red-950/30 border border-red-500/50 rounded flex items-center justify-between relative z-10 animate-fade-in-up">
                <div className="overflow-hidden">
                    <p className="text-xs text-red-400 uppercase font-bold mb-1">Access Key Generated Successfully:</p>
                    <code className="text-xl font-bold text-white tracking-wider break-all">{generatedKey}</code>
                </div>
                <button onClick={() => copyToClipboard(generatedKey)} className="text-red-400 hover:text-white ml-4 p-2 bg-red-900/20 rounded hover:bg-red-900 transition">
                    {copied ? <FaCheck size={20}/> : <FaCopy size={20}/>}
                </button>
            </div>
        )}
      </div>

      <div className="bg-gray-800 rounded-xl overflow-hidden shadow-xl border border-gray-700">
        <div className="p-4 bg-gray-700 font-bold flex justify-between items-center">
            <span>User Management</span>
            <span className="text-xs bg-gray-600 px-2 py-1 rounded">{stats.users.length} Users</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-900 text-gray-400 border-b border-gray-700">
              <tr>
                <th className="p-4">User</th>
                <th className="p-4">Role</th>
                <th className="p-4">Central ID</th>
                <th className="p-4">Usage</th>
                <th className="p-4">Status</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {stats.users.map(u => (
                <tr key={u._id} className="hover:bg-gray-700/50 transition">
                  <td className="p-4 font-bold text-white">{u.username}</td>
                  <td className="p-4">
                    <select 
                      value={u.role}
                      onChange={(e) => updateRole(u._id, e.target.value)}
                      className={`bg-gray-900 border border-gray-600 rounded px-2 py-1 text-sm font-bold outline-none cursor-pointer ${
                          u.role === 'admin' ? 'text-red-400' :
                          u.role === 'demon' ? 'text-red-600' :
                          u.role === 'central' ? 'text-purple-400' :
                          u.role === 'premium' ? 'text-yellow-400' : 'text-gray-300'
                      }`}
                      disabled={u.username === 'wanzofc' || u.username === user.username}
                    >
                      <option value="free">Free</option>
                      <option value="premium">Premium</option>
                      <option value="demon">Demon</option>
                      <option value="central">Central</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="p-4 text-xs text-gray-400 font-mono">{u.centralAccountName || '-'}</td>
                  <td className="p-4 text-sm text-gray-300">{u.apiUsage}</td>
                  <td className="p-4">
                      {u.isBanned ? <span className="bg-red-900 text-white text-xs px-2 py-1 rounded font-bold">BANNED</span> : <span className="text-green-400 text-xs font-bold">Active</span>}
                  </td>
                  <td className="p-4">
                    {u.username !== 'wanzofc' && user.username !== u.username && (
                      <button onClick={() => deleteUser(u._id)} className="text-red-400 hover:text-white bg-red-900/20 p-2 rounded hover:bg-red-600 transition">
                        <FaTrash/>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
