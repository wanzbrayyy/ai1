import { useState, useEffect } from 'react';
import { useAuth } from '../components/AuthContext';
import { useRouter } from 'next/router';
import { FaCode, FaTerminal, FaPlug, FaBook, FaCopy, FaCheck } from 'react-icons/fa';
import CodeBlock from '../components/CodeBlock';

export default function DeveloperPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('api');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!loading) {
        if (!user) router.push('/login');
        else if (user.webhookUrl) setWebhookUrl(user.webhookUrl);
    }
  }, [user, loading]);

  const saveWebhook = async () => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/dev/webhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify({ url: webhookUrl })
    });
    alert("Webhook Saved");
  };

  const testWebhook = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/dev/test-webhook`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${user.token}` }
    });
    alert((await res.json()).message);
  };

  const copyKey = () => {
    navigator.clipboard.writeText(user.apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if(!user) return null;

  return (
    <div className="min-h-screen bg-[#020617] text-white p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-extrabold mb-8 bg-gradient-to-r from-blue-400 to-cyan-400 text-transparent bg-clip-text">Developer Hub</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-2">
                <button onClick={() => setActiveTab('api')} className={`w-full text-left p-4 rounded-xl font-bold flex items-center gap-3 ${activeTab === 'api' ? 'bg-blue-600' : 'bg-gray-800 hover:bg-gray-700'}`}><FaCode/> API Playground</button>
                <button onClick={() => setActiveTab('webhooks')} className={`w-full text-left p-4 rounded-xl font-bold flex items-center gap-3 ${activeTab === 'webhooks' ? 'bg-blue-600' : 'bg-gray-800 hover:bg-gray-700'}`}><FaPlug/> Webhooks</button>
                <button onClick={() => setActiveTab('docs')} className={`w-full text-left p-4 rounded-xl font-bold flex items-center gap-3 ${activeTab === 'docs' ? 'bg-blue-600' : 'bg-gray-800 hover:bg-gray-700'}`}><FaBook/> Documentation</button>
                <button onClick={() => setActiveTab('cli')} className={`w-full text-left p-4 rounded-xl font-bold flex items-center gap-3 ${activeTab === 'cli' ? 'bg-blue-600' : 'bg-gray-800 hover:bg-gray-700'}`}><FaTerminal/> Rainbow CLI</button>
            </div>

            <div className="md:col-span-3 bg-gray-800/50 border border-gray-700 p-8 rounded-2xl min-h-[500px]">
                {activeTab === 'api' && (
                    <div className="space-y-6">
                        <div className="bg-gray-900 p-4 rounded-xl border border-gray-600 flex justify-between items-center">
                            <div>
                                <p className="text-xs text-gray-400 uppercase font-bold">Your API Key</p>
                                <code className="text-blue-400 font-mono">{user.apiKey}</code>
                            </div>
                            <button onClick={copyKey} className="text-gray-400 hover:text-white">{copied ? <FaCheck/> : <FaCopy/>}</button>
                        </div>
                        <h3 className="text-xl font-bold">Request Example (cURL)</h3>
                        <CodeBlock language="bash" code={`curl -X POST ${process.env.NEXT_PUBLIC_API_URL}/chat \\
-H "Content-Type: application/json" \\
-H "x-api-key: ${user.apiKey}" \\
-d '{"model": "qwen:latest", "prompt": "Hello World"}'`} />
                    </div>
                )}

                {activeTab === 'webhooks' && (
                    <div className="space-y-6">
                        <h3 className="text-xl font-bold">Webhook Configuration</h3>
                        <p className="text-gray-400">Receive JSON payloads whenever AI generates a response.</p>
                        <input type="url" value={webhookUrl} onChange={e=>setWebhookUrl(e.target.value)} placeholder="https://your-domain.com/webhook" className="w-full bg-gray-900 border border-gray-600 p-3 rounded-xl text-white focus:border-blue-500 outline-none" />
                        <div className="flex gap-4">
                            <button onClick={saveWebhook} className="bg-green-600 px-6 py-2 rounded-lg font-bold hover:bg-green-500">Save URL</button>
                            <button onClick={testWebhook} className="bg-blue-600 px-6 py-2 rounded-lg font-bold hover:bg-blue-500">Test Payload</button>
                        </div>
                    </div>
                )}

                {activeTab === 'docs' && (
                    <div className="prose prose-invert max-w-none">
                        <h2>API Documentation</h2>
                        <p>Welcome to the Rainbow Ruby API. You can use our endpoints to integrate AI into your apps.</p>
                        <h3>Endpoints</h3>
                        <ul>
                            <li><code>POST /chat</code> - Send prompts and get responses.</li>
                            <li><code>GET /api/ollama-models</code> - List available models.</li>
                        </ul>
                    </div>
                )}

                {activeTab === 'cli' && (
                    <div className="text-center py-20">
                        <FaTerminal className="text-6xl mx-auto text-gray-600 mb-4"/>
                        <h3 className="text-2xl font-bold text-gray-400">Coming Soon</h3>
                        <p className="text-gray-500">Rainbow CLI and VS Code Extension are under development.</p>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
}
