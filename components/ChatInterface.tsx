import React, { useEffect, useRef, useState } from 'react';
import { Message } from '../types';
import ReactMarkdown from 'react-markdown';
import { Copy, Download, Volume2, Square, Check, RefreshCw, StopCircle } from 'lucide-react';

interface ChatInterfaceProps {
  messages: Message[];
  isLoading: boolean;
}

// Sub-component to handle individual message logic (Speech, Copy, Download)
const AiMessageBubble = ({ text }: { text: string }) => {
  const [isCopied, setIsCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // Handle Copy
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  // Handle Download
  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([text], { type: 'text/markdown' });
    element.href = URL.createObjectURL(file);
    element.download = "medo-response.md";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Handle Speech
  const handleSpeak = () => {
    if ('speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      } else {
        // Stop any current speech first
        window.speechSynthesis.cancel(); 
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        
        // Try to select a natural voice
        const voices = window.speechSynthesis.getVoices();
        // Prefer Google US English or standard English
        const preferredVoice = voices.find(v => v.name.includes('Google US English')) || voices.find(v => v.lang.startsWith('en'));
        if (preferredVoice) utterance.voice = preferredVoice;

        window.speechSynthesis.speak(utterance);
        setIsSpeaking(true);
      }
    } else {
      alert("Text-to-speech not supported in this browser.");
    }
  };

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <div className="bg-white border border-slate-200 text-slate-700 rounded-2xl rounded-bl-none shadow-sm overflow-hidden group">
      {/* Content Area */}
      <div className="p-4 sm:p-6 prose prose-sm sm:prose-base max-w-none break-words">
        <ReactMarkdown>{text}</ReactMarkdown>
      </div>

      {/* Action Toolbar */}
      <div className="bg-slate-50 border-t border-slate-100 px-4 py-2 flex items-center justify-end gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
        
        <button 
          onClick={handleSpeak}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${isSpeaking ? 'bg-indigo-100 text-indigo-700' : 'hover:bg-slate-200 text-slate-600'}`}
          title={isSpeaking ? "Stop Speaking" : "Read Aloud"}
        >
          {isSpeaking ? <StopCircle size={14} /> : <Volume2 size={14} />}
          <span>{isSpeaking ? 'Stop' : 'Listen'}</span>
        </button>

        <button 
          onClick={handleDownload}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-slate-200 text-slate-600 transition-colors"
          title="Download as File"
        >
          <Download size={14} />
          <span>Save</span>
        </button>

        <button 
          onClick={handleCopy}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${isCopied ? 'bg-green-100 text-green-700' : 'hover:bg-slate-200 text-slate-600'}`}
          title="Copy to Clipboard"
        >
          {isCopied ? <Check size={14} /> : <Copy size={14} />}
          <span>{isCopied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
    </div>
  );
};

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, isLoading }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto px-4 pb-32 pt-24 max-w-4xl mx-auto w-full scrollbar-hide">
      {messages.map((msg) => (
        <div 
          key={msg.id} 
          className={`flex mb-8 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          <div className={`max-w-[95%] sm:max-w-[85%] flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            
            {/* Avatar for Assistant */}
            {msg.role === 'model' && (
              <div className="mb-2 flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-md">
                  AI
                </div>
                <span className="text-sm font-medium text-slate-500">MeDo</span>
              </div>
            )}

            {/* Message Bubble */}
            {msg.role === 'user' ? (
              <div className="bg-indigo-600 text-white rounded-2xl rounded-br-none p-4 sm:p-6 shadow-md max-w-full">
                {msg.image && (
                  <img 
                    src={msg.image} 
                    alt="User uploaded" 
                    className="max-w-full h-auto rounded-lg mb-3 border border-white/20" 
                    style={{ maxHeight: '300px'}}
                  />
                )}
                <p className="whitespace-pre-wrap text-sm sm:text-base">{msg.text}</p>
              </div>
            ) : (
              // AI Message with Toolbar
              <div className="w-full">
                 <AiMessageBubble text={msg.text} />
              </div>
            )}

          </div>
        </div>
      ))}

      {isLoading && (
        <div className="flex justify-start mb-8">
           <div className="flex flex-col items-start max-w-[75%]">
             <div className="mb-2 flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-md">
                  AI
                </div>
                <span className="text-sm font-medium text-slate-500">MeDo</span>
              </div>
              <div className="bg-white border border-slate-100 p-6 rounded-2xl rounded-bl-none shadow-sm flex items-center gap-2">
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
           </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
};
