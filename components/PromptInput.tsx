import React, { useState, useRef, useEffect } from 'react';
import { Image as ImageIcon, Folder, SlidersHorizontal, Mic, Send, X, Loader2 } from 'lucide-react';

interface PromptInputProps {
  onSend: (text: string, image: string | null) => void;
  isLoading: boolean;
  compactMode?: boolean;
}

export const PromptInput: React.FC<PromptInputProps> = ({ onSend, isLoading, compactMode = false }) => {
  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 160) + 'px';
    }
  }, [inputText]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = () => {
    if ((inputText.trim() || selectedImage) && !isLoading) {
      onSend(inputText, selectedImage);
      setInputText('');
      setSelectedImage(null);
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleSpeech = () => {
    // Simple browser-based speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      if (isListening) {
        // We rely on the user to stop speaking or manual stop (simulated by toggle)
        setIsListening(false);
        // Note: Actual API stop would be needed if we held the instance ref, 
        // but for this simple implementation we just rely on the 'end' event 
        // or let the user click to visually stop while the engine times out.
        return; 
      }
      
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText(prev => prev + (prev ? ' ' : '') + transcript);
      };
      
      try {
        recognition.start();
      } catch (e) {
        console.error("Speech recognition error", e);
        setIsListening(false);
      }
    } else {
      alert("Speech recognition is not supported in this browser.");
    }
  };

  return (
    <div className={`w-full max-w-3xl mx-auto transition-all duration-500 ease-in-out ${compactMode ? 'mb-2' : ''}`}>
      <div className={`
        relative bg-white rounded-[2rem] 
        shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]
        border border-slate-100 backdrop-blur-xl p-4 transition-all duration-300
        focus-within:ring-2 focus-within:ring-indigo-100 focus-within:border-indigo-200
      `}>
        
        {/* Image Preview Area */}
        {selectedImage && (
          <div className="relative mb-4 inline-block animate-fade-in">
            <img src={selectedImage} alt="Upload" className="h-24 w-auto rounded-xl border border-slate-200 shadow-sm object-cover" />
            <button 
              onClick={() => setSelectedImage(null)}
              className="absolute -top-2 -right-2 bg-slate-800 text-white rounded-full p-1 hover:bg-red-500 transition-colors shadow-md"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* Text Input */}
        <textarea
          ref={textareaRef}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Share your ideas, and I'll make it happen..."
          rows={1}
          className="w-full bg-transparent text-slate-800 placeholder-slate-400 text-lg outline-none resize-none overflow-y-auto px-1"
          style={{ minHeight: '3rem' }}
        />

        {/* Toolbar */}
        <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-50">
          
          <div className="flex items-center gap-1">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
              title="Upload Image"
            >
              <ImageIcon size={20} />
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
              />
            </button>
            <button className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
              <Folder size={20} />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
              <SlidersHorizontal size={20} />
            </button>
            
            <button 
              onClick={toggleSpeech}
              className={`p-2.5 rounded-xl transition-all ${isListening ? 'text-red-500 bg-red-50 animate-pulse' : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'}`}
            >
              <Mic size={20} />
            </button>

            <button 
              onClick={handleSend}
              disabled={isLoading || (!inputText.trim() && !selectedImage)}
              className={`
                ml-1 p-3 rounded-2xl flex items-center justify-center transition-all duration-300
                ${(inputText.trim() || selectedImage) && !isLoading
                  ? 'bg-slate-900 text-white shadow-lg hover:shadow-xl hover:bg-indigo-600 scale-100' 
                  : 'bg-slate-100 text-slate-300 cursor-not-allowed scale-95'}
              `}
            >
              {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} fill="currentColor" className="ml-0.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};