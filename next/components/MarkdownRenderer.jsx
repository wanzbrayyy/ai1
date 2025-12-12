import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import CodeBlock from './CodeBlock';
import { FaDownload } from 'react-icons/fa';

const MarkdownRenderer = ({ content }) => {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw]}
      components={{
        code({ node, inline, className, children, ...props }) {
          const match = /language-(\w+)/.exec(className || '');
          const codeString = String(children).replace(/\n$/, '');
          
          if (!inline && match) {
            return <CodeBlock language={match[1]} code={codeString} />;
          }
          
          return (
            <code className="bg-gray-800 border border-purple-500/30 text-purple-300 px-1.5 py-0.5 rounded font-mono text-xs shadow-sm" {...props}>
              {children}
            </code>
          );
        },
        img: ({ src, alt }) => (
          <div className="relative group my-6 rounded-2xl overflow-hidden shadow-[0_10px_30px_-5px_rgba(0,0,0,0.5)] border border-gray-700 max-w-lg mx-auto transition-transform hover:scale-[1.01]">
            <img src={src} alt={alt} className="w-full h-auto object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4">
                <span className="text-xs text-white/80 truncate max-w-[70%] font-mono">{alt || 'Generated Image'}</span>
                <a href={src} download={`rainbow-ruby-${Date.now()}.jpg`} className="bg-purple-600 hover:bg-purple-500 text-white p-2.5 rounded-full shadow-glow transition-all transform hover:scale-110 active:scale-95" title="Download Image">
                    <FaDownload/>
                </a>
            </div>
          </div>
        ),
        p: ({ children }) => <p className="mb-4 leading-7 text-gray-200 last:mb-0">{children}</p>,
        ul: ({ children }) => <ul className="list-disc list-outside ml-5 mb-4 space-y-2 text-gray-300">{children}</ul>,
        ol: ({ children }) => <ol className="list-decimal list-outside ml-5 mb-4 space-y-2 text-gray-300">{children}</ol>,
        li: ({ children }) => <li className="pl-1 marker:text-purple-500">{children}</li>,
        a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 hover:text-white font-bold transition-all underline decoration-purple-500/50">{children}</a>,
        h1: ({ children }) => <h1 className="text-3xl font-extrabold mb-6 mt-8 pb-3 border-b border-gray-700/50 text-white drop-shadow-md">{children}</h1>,
        h2: ({ children }) => <h2 className="text-2xl font-bold mb-4 mt-6 text-white flex items-center gap-3"><span className="w-2 h-8 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full shadow-glow"></span>{children}</h2>,
        h3: ({ children }) => <h3 className="text-xl font-bold mb-3 mt-5 text-purple-200">{children}</h3>,
        blockquote: ({ children }) => <blockquote className="border-l-4 border-pink-500 pl-4 py-3 my-4 bg-gradient-to-r from-gray-800/50 to-transparent rounded-r-xl text-gray-300 italic shadow-lg">{children}</blockquote>,
        table: ({ children }) => <div className="overflow-x-auto my-6 rounded-xl border border-gray-700 shadow-xl"><table className="min-w-full divide-y divide-gray-700 bg-gray-800/50">{children}</table></div>,
        thead: ({ children }) => <thead className="bg-gray-900 text-gray-200 uppercase text-xs tracking-wider">{children}</thead>,
        tbody: ({ children }) => <tbody className="divide-y divide-gray-700/50">{children}</tbody>,
        tr: ({ children }) => <tr className="hover:bg-purple-900/10 transition-colors">{children}</tr>,
        th: ({ children }) => <th className="px-6 py-4 font-bold">{children}</th>,
        td: ({ children }) => <td className="px-6 py-4 text-sm text-gray-300 whitespace-nowrap">{children}</td>,
      }}
    >
      {content}
    </ReactMarkdown>
  );
};

export default MarkdownRenderer;
