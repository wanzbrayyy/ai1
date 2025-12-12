import React, { useState, useEffect } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/cjs/styles/prism';
import { FaFileCode, FaEye, FaCopy, FaCheck, FaChevronDown, FaChevronUp, FaMobileAlt, FaDesktop } from 'react-icons/fa';

const CodeBlock = ({ language, code }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deviceMode, setDeviceMode] = useState('desktop');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const lang = language ? language.toLowerCase() : 'text';
  const isWebCode = ['html', 'javascript', 'css', 'jsx', 'tsx'].includes(lang);

  const getFileName = () => {
    const extMap = { javascript: 'js', python: 'py', cplusplus: 'cpp', csharp: 'cs', typescript: 'ts', text: 'txt' };
    const ext = extMap[lang] || lang;
    return `solution.${ext}`;
  };

  const handleCopy = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Prevent hydration error by not rendering complex highlighter on server
  if (!mounted) return <div className="bg-gray-800 p-4 rounded-xl text-gray-400">Loading code...</div>;

  return (
    <div className="my-4 font-sans max-w-full">
      {!isExpanded ? (
        <div 
          onClick={() => setIsExpanded(true)}
          className="glass-card rounded-xl p-4 cursor-pointer group flex items-center justify-between border border-gray-700/50 hover:border-purple-500/50 transition-all duration-300"
        >
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-3 rounded-lg shadow-inner group-hover:shadow-glow transition-all duration-300 border border-gray-700">
              <FaFileCode className="text-2xl text-purple-400 group-hover:text-pink-400 transition-colors" />
            </div>
            <div>
              <h4 className="font-bold text-gray-200 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-pink-400 transition-all">
                {getFileName()}
              </h4>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mt-0.5">
                {lang} • Click to open
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <button onClick={handleCopy} className="p-2 text-gray-400 hover:text-white transition-colors z-10">
                {copied ? <FaCheck className="text-green-400"/> : <FaCopy/>}
             </button>
             <FaChevronDown className="text-gray-500 group-hover:text-white transition-transform duration-300 group-hover:translate-y-1" />
          </div>
        </div>
      ) : (
        <div className="bg-[#1e1e1e] border border-purple-500/30 rounded-xl overflow-hidden shadow-2xl animate-fade-in-up ring-1 ring-purple-500/20">
          <div className="bg-[#252526] p-2 flex items-center justify-between border-b border-gray-700">
            <div className="flex items-center gap-2 pl-2">
              <FaFileCode className="text-purple-400 text-sm" />
              <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">{lang}</span>
            </div>
            <div className="flex items-center gap-1">
              {isWebCode && (
                <button 
                  onClick={() => setShowPreview(!showPreview)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${showPreview ? 'bg-purple-600 text-white shadow-glow' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                >
                  <FaEye /> {showPreview ? 'Code' : 'Preview'}
                </button>
              )}
              <button 
                onClick={handleCopy}
                className="flex items-center gap-2 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-md text-xs font-bold text-gray-300 transition-all"
              >
                {copied ? <FaCheck className="text-green-400"/> : <FaCopy />}
              </button>
              <button 
                onClick={() => setIsExpanded(false)} 
                className="p-1.5 bg-gray-700 hover:bg-red-500/20 hover:text-red-400 text-gray-400 rounded-md transition-colors"
                title="Close File"
              >
                <FaChevronUp />
              </button>
            </div>
          </div>

          {showPreview && isWebCode ? (
            <div className="bg-gray-100 relative">
              <div className="absolute top-2 left-1/2 transform -translate-x-1/2 flex bg-gray-900/90 backdrop-blur-md rounded-full p-1 shadow-xl z-10 border border-gray-700">
                <button onClick={() => setDeviceMode('mobile')} className={`p-2 rounded-full transition-all ${deviceMode === 'mobile' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`}><FaMobileAlt/></button>
                <button onClick={() => setDeviceMode('desktop')} className={`p-2 rounded-full transition-all ${deviceMode === 'desktop' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`}><FaDesktop/></button>
              </div>
              <div className={`mx-auto transition-all duration-500 ease-in-out bg-white shadow-2xl ${deviceMode === 'mobile' ? 'w-[375px] h-[600px] my-4 border-[10px] border-gray-800 rounded-[30px]' : 'w-full h-[500px]'}`}>
                <iframe 
                  title="Live Preview"
                  className="code-preview-frame"
                  sandbox="allow-scripts"
                  srcDoc={`
                    <html>
                      <head>
                        <style>
                          body { font-family: 'Segoe UI', sans-serif; margin: 0; padding: 0; }
                          ::-webkit-scrollbar { width: 0px; }
                        </style>
                        ${lang === 'css' ? `<style>${code}</style>` : ''}
                      </head>
                      <body>
                        ${lang === 'html' ? code : '<div id="app"></div>'}
                        ${lang === 'javascript' ? `<script>${code}</script>` : ''}
                      </body>
                    </html>
                  `}
                />
              </div>
            </div>
          ) : (
            <div className="max-h-[500px] overflow-y-auto custom-scrollbar">
              <SyntaxHighlighter
                style={vscDarkPlus}
                language={lang}
                PreTag="div"
                customStyle={{ margin: 0, padding: '1.5rem', background: '#1e1e1e', fontSize: '13px', lineHeight: '1.5' }}
                showLineNumbers={true}
                wrapLines={true}
              >
                {code}
              </SyntaxHighlighter>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CodeBlock;
