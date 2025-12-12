import { FaCode, FaBook, FaLink, FaClipboard, FaCheckCircle, FaExclamationCircle, FaKey } from 'react-icons/fa';
import { useState } from 'react';
import { useAuth } from '../components/AuthContext';
import { useRouter } from 'next/router';
import Lottie from 'lottie-react';
import loadingAnimation from '../public/loading-animation.json';

const DocsPage = () => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [apiKeyCopied, setApiKeyCopied] = useState(false);

  const gradientText = (text) => (
    <span className="bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 text-transparent bg-clip-text">
      {text}
    </span>
  );

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setApiKeyCopied(true);
    setTimeout(() => setApiKeyCopied(false), 2000);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white">
        <div className="w-40 h-40">
           <Lottie animationData={loadingAnimation} loop={true} />
        </div>
        <h2 className="mt-4 text-3xl font-bold bg-gradient-to-r from-blue-400 to-green-400 text-transparent bg-clip-text">Loading Docs...</h2>
      </div>
    );
  }

  if (!user) {
    router.push('/login');
    return null;
  }

  const userApiKey = user.apiKey || "YOUR_API_KEY_HERE";
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;

  return (
    <div className="container mx-auto p-8 min-h-[calc(100vh-160px)]">
      <h1 className="text-5xl font-extrabold mb-8 text-center bg-gradient-to-r from-blue-400 via-green-400 to-yellow-400 text-transparent bg-clip-text" data-aos="fade-down">
        API {gradientText("Documentation")}
      </h1>

      <div className="max-w-4xl mx-auto space-y-12">

        <section className="bg-gray-800 p-8 rounded-xl shadow-2xl border-l-4 border-purple-500" data-aos="fade-right">
          <h2 className="text-3xl font-bold mb-4 flex items-center bg-gradient-to-r from-purple-400 to-pink-400 text-transparent bg-clip-text">
            <FaKey className="mr-3 text-purple-400" /> Your API Key
          </h2>
          <p className="text-gray-300 mb-4">
            Use this key to authenticate your requests to the Rainbow Ruby API. Keep it secure!
          </p>
          <div className="flex items-center bg-gray-900 p-4 rounded-lg border border-gray-700 shadow-inner">
            <code className="flex-grow font-mono text-lg text-green-400 overflow-x-auto pr-4 break-all">
              {userApiKey}
            </code>
            <button
              onClick={() => copyToClipboard(userApiKey)}
              className="ml-4 px-4 py-2 bg-gradient-to-r from-blue-500 to-teal-500 text-white rounded-md shadow-md hover:scale-105 transition-all duration-200 flex items-center"
            >
              {apiKeyCopied ? <FaCheckCircle className="mr-2" /> : <FaClipboard className="mr-2" />}
              {apiKeyCopied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <p className="text-sm text-gray-400 mt-2">
            You can generate a new API key from your <a href="/profile" className="underline text-blue-400">Profile page</a>.
            Remember, there's a limit of 100 requests per API key per day.
          </p>
        </section>

        <section className="bg-gray-800 p-8 rounded-xl shadow-2xl border-l-4 border-green-500" data-aos="fade-left">
          <h2 className="text-3xl font-bold mb-4 flex items-center bg-gradient-to-r from-green-400 to-yellow-400 text-transparent bg-clip-text">
            <FaLink className="mr-3 text-green-400" /> Base API URL
          </h2>
          <div className="bg-gray-900 p-4 rounded-lg border border-gray-700 shadow-inner">
            <code className="font-mono text-lg text-yellow-400 break-all">{apiBaseUrl}</code>
          </div>
        </section>

        <section className="bg-gray-800 p-8 rounded-xl shadow-2xl border-l-4 border-blue-500" data-aos="fade-up">
          <h2 className="text-3xl font-bold mb-6 flex items-center bg-gradient-to-r from-blue-400 to-cyan-400 text-transparent bg-clip-text">
            <FaCode className="mr-3 text-blue-400" /> Endpoints
          </h2>

          <div className="mb-8 border-b border-gray-700 pb-6">
            <h3 className="text-2xl font-bold mb-3 text-blue-300 flex items-center">
              <span className="bg-gradient-to-r from-blue-400 to-cyan-400 text-transparent bg-clip-text">POST /chat</span>
            </h3>
            <p className="text-gray-400 mb-2">Engage with various AI models.</p>
            <p className="text-gray-400 mb-4">
              <span className="font-semibold text-white">Headers:</span> <code className="font-mono bg-gray-700 p-1 rounded">X-API-KEY: {userApiKey}</code>
            </p>
            <p className="text-gray-400 mb-2">
              <span className="font-semibold text-white">Request Body:</span>
            </p>
            <pre className="bg-gray-900 p-4 rounded-lg overflow-x-auto text-sm text-gray-100 border border-gray-700 shadow-inner">
              <code className="language-json">
                {`{
  "model": "qwen:latest", // e.g., llama3:latest, qwen:latest
  "prompt": "Tell me a short story about a brave knight."
}`}
              </code>
            </pre>
            <p className="text-gray-400 mt-4">
              <span className="font-semibold text-white">Response:</span>
            </p>
            <pre className="bg-gray-900 p-4 rounded-lg overflow-x-auto text-sm text-gray-100 border border-gray-700 shadow-inner">
              <code className="language-json">
                {`{
  "response": "In a kingdom shrouded by mist, Sir Kael rode...",
  "duration": {
    "total": 123456789,
    "load": 123456,
    "eval": 7890
  }
}`}
              </code>
            </pre>
          </div>

          <div className="mb-8">
            <h3 className="text-2xl font-bold mb-3 text-cyan-300 flex items-center">
              <span className="bg-gradient-to-r from-cyan-400 to-teal-400 text-transparent bg-clip-text">GET /api/ollama-models</span>
            </h3>
            <p className="text-gray-400 mb-2">Retrieve a list of available Ollama models.</p>
            <p className="text-gray-400 mb-4">
              <span className="font-semibold text-white">Headers:</span> <code className="font-mono bg-gray-700 p-1 rounded">Authorization: Bearer YOUR_AUTH_TOKEN</code>
            </p>
            <p className="text-gray-400 mt-4">
              <span className="font-semibold text-white">Response:</span>
            </p>
            <pre className="bg-gray-900 p-4 rounded-lg overflow-x-auto text-sm text-gray-100 border border-gray-700 shadow-inner">
              <code className="language-json">
                {`[
  {
    "name": "qwen:latest",
    "model": "qwen:latest",
    "size": 2300000000,
    "modified_at": "2025-11-20T10:00:00Z"
  },
  {
    "name": "llama3:latest",
    "model": "llama3:latest",
    "size": 4700000000,
    "modified_at": "2025-11-19T15:30:00Z"
  }
]`}
              </code>
            </pre>
          </div>

        </section>
      </div>
    </div>
  );
};

export default DocsPage;
