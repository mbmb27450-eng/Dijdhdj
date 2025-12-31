import React, { useState } from 'react';
import { Header } from './components/Header';
import { PromptInput } from './components/PromptInput';
import { ChatInterface } from './components/ChatInterface';
import { generateGeminiResponse } from './services/geminiService';
import { ChatState, Message } from './types';
import { Sparkles, Rocket } from 'lucide-react';

export default function App() {
  const [chatState, setChatState] = useState<ChatState>({
    messages: [],
    isLoading: false,
    hasStarted: false,
  });

  const handleSend = async (text: string, image: string | null) => {
    if (!text && !image) return;

    const newUserMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: text,
      image: image || undefined,
      timestamp: Date.now(),
    };

    // Update UI immediately with user message
    setChatState((prev) => ({
      ...prev,
      hasStarted: true,
      isLoading: true,
      messages: [...prev.messages, newUserMessage],
    }));

    // Call API
    const responseText = await generateGeminiResponse(text, image);

    const newModelMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText,
      timestamp: Date.now(),
    };

    setChatState((prev) => ({
      ...prev,
      isLoading: false,
      messages: [...prev.messages, newModelMessage],
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-700">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
         {/* Top Gradient */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-200/40 rounded-full blur-[120px]" />
        <div className="absolute top-[-5%] right-[-10%] w-[40%] h-[40%] bg-blue-200/40 rounded-full blur-[100px]" />
        
        {/* Dot Pattern Overlay */}
        <div className="absolute inset-0 opacity-[0.4]" style={{
            backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
            backgroundSize: '24px 24px'
        }}></div>
      </div>

      <Header />

      <main className="relative z-10 h-screen flex flex-col">
        {/* Hero Section - Only shown when no chat has started */}
        {!chatState.hasStarted ? (
          <div className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 transition-all duration-500">
            
            <div className="text-center mb-8 space-y-4 max-w-2xl animate-fade-in-up">
               <div className="inline-flex items-center justify-center p-4 mb-2 bg-white/50 backdrop-blur-sm rounded-3xl border border-white shadow-sm">
                  <div className="text-6xl sm:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-slate-200 to-slate-400 opacity-30 select-none">MeDo</div>
               </div>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-slate-900 drop-shadow-sm">
                Prompt Your Next App
              </h1>
              <p className="text-lg text-slate-600 max-w-lg mx-auto leading-relaxed">
                Transform your ideas into reality. Describe what you want to build, analyze, or create.
              </p>
              
              {/* Launch Button */}
              <div className="flex justify-center pt-4">
                <button 
                    onClick={() => handleSend("Suggest a unique, high-potential SaaS idea combining AI and sustainability.", null)}
                    className="group flex items-center gap-2 bg-white px-6 py-2.5 rounded-full shadow-md hover:shadow-lg border border-purple-50 transition-all duration-300 transform hover:-translate-y-0.5 active:scale-95 active:translate-y-0"
                >
                    <Rocket size={18} className="text-purple-600 group-hover:rotate-12 transition-transform" />
                    <span className="font-semibold text-slate-700 group-hover:text-purple-700">Launch!</span>
                </button>
              </div>
            </div>

            <div className="w-full max-w-3xl animate-fade-in-up delay-100 z-20">
              <PromptInput onSend={handleSend} isLoading={chatState.isLoading} />
              
              {/* Suggestion Pill */}
              <div className="flex justify-center mt-8">
                 <button 
                   onClick={() => handleSend("Create a comprehensive survey for Electric Vehicle preferences suitable for a market research app.", null)}
                   className="group flex items-center gap-2 bg-white/40 backdrop-blur-sm px-5 py-2 rounded-full border border-white/60 shadow-sm hover:bg-white/60 hover:shadow transition-all duration-300 text-slate-600"
                 >
                   <Sparkles size={16} className="text-indigo-500 group-hover:text-indigo-600" />
                   <span className="text-sm font-medium">EV Preference Survey</span>
                 </button>
              </div>
            </div>

          </div>
        ) : (
          /* Chat Interface - Shown after first message */
          <>
            <ChatInterface messages={chatState.messages} isLoading={chatState.isLoading} />
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-slate-50 via-slate-50/95 to-transparent pt-12 z-30">
               <PromptInput onSend={handleSend} isLoading={chatState.isLoading} compactMode={true} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}