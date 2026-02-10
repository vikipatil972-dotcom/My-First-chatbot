
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Mic, Sparkles, Phone, Mail, MapPin, GraduationCap, Users, BookOpen } from 'lucide-react';
import { GeminiService } from './services/geminiService';
import { Message, AssistantMode } from './types';
import { ACET_DATA } from './constants';
import { VoiceInterface } from './components/VoiceInterface';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: "Hello! I'm your ACET Smart Assistant. How can I help you learn more about Anuradha College of Engineering and Technology today?",
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<AssistantMode>(AssistantMode.TEXT);
  const [showVoice, setShowVoice] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const geminiService = useRef(new GeminiService());

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      role: 'user',
      text: inputText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const response = await geminiService.current.sendMessage(inputText, history);
      const modelText = response.text || "I'm sorry, I couldn't process that. Please try again.";

      setMessages(prev => [...prev, {
        role: 'model',
        text: modelText,
        timestamp: new Date()
      }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, {
        role: 'model',
        text: "I'm having trouble connecting to my brain right now. Please check your internet connection.",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (action: string) => {
    setInputText(action);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 acet-gradient rounded-xl flex items-center justify-center text-white font-bold text-2xl shadow-lg">
              A
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-tight">ACET Chikhali</h1>
              <p className="text-xs text-slate-500 font-medium">Smart AI Assistant</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setShowVoice(true)}
              className="p-3 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 transition-colors flex items-center gap-2 group"
            >
              <Mic className="w-5 h-5" />
              <span className="hidden md:inline font-semibold text-sm">Voice Mode</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full flex flex-col md:flex-row gap-6 p-4 md:p-6 overflow-hidden">
        {/* Sidebar - Desktop Info */}
        <div className="hidden lg:flex flex-col gap-4 w-80 shrink-0">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Quick Info
            </h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <p className="text-sm text-slate-600 leading-relaxed">{ACET_DATA.location}</p>
              </div>
              <div className="flex items-center gap-3">
                <GraduationCap className="w-5 h-5 text-blue-500" />
                <p className="text-sm text-slate-600">Est. {ACET_DATA.established}</p>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-blue-500" />
                <p className="text-sm text-slate-600">+91-7264-242063</p>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-blue-500" />
                <p className="text-sm text-slate-600">principalacet@rediffmail.com</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex-1 overflow-auto">
            <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-500" />
              Departments
            </h2>
            <div className="space-y-2">
              {ACET_DATA.departments.map((dept, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 text-xs font-semibold text-slate-700 border border-slate-100">
                  {dept}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col overflow-hidden relative">
          {/* Message Thread */}
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scroll-smooth"
          >
            {messages.map((msg, i) => (
              <div 
                key={i} 
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''} animate-in fade-in slide-in-from-bottom-2 duration-300`}
              >
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                  msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}>
                  {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>
                <div className={`max-w-[85%] md:max-w-[70%] space-y-1`}>
                  <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-slate-100 text-slate-800 rounded-tl-none'
                  }`}>
                    {msg.text}
                  </div>
                  <p className={`text-[10px] text-slate-400 font-medium px-2 ${msg.role === 'user' ? 'text-right' : ''}`}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-3 animate-pulse">
                <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-slate-400" />
                </div>
                <div className="bg-slate-100 h-12 w-32 rounded-2xl rounded-tl-none"></div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 border-t bg-slate-50/50">
            {/* Quick Suggestions */}
            <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide no-scrollbar">
              {["Admissions 2024", "Course Fees", "Placement Record", "CSE Department", "Hostel Fees"].map((q) => (
                <button 
                  key={q}
                  onClick={() => handleQuickAction(q)}
                  className="whitespace-nowrap px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-600 hover:border-blue-300 hover:text-blue-600 transition-all shadow-sm"
                >
                  {q}
                </button>
              ))}
            </div>

            <div className="relative group">
              <input 
                type="text" 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask me anything about ACET..."
                className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-6 pr-24 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm text-sm"
              />
              <div className="absolute right-2 top-2 flex gap-1">
                <button 
                  onClick={() => setShowVoice(true)}
                  className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                >
                  <Mic className="w-5 h-5" />
                </button>
                <button 
                  onClick={handleSend}
                  disabled={!inputText.trim() || isLoading}
                  className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-all shadow-md shadow-blue-200"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
            <p className="mt-2 text-[10px] text-center text-slate-400 font-medium">
              Powered by Advanced Gemini AI &bull; ACET Smart Assistant v1.0
            </p>
          </div>
        </div>
      </main>

      {/* Voice Assistant Modal */}
      {showVoice && <VoiceInterface onClose={() => setShowVoice(false)} />}

      <footer className="md:hidden bg-white border-t p-4">
        <div className="flex justify-around items-center">
           <div className="flex flex-col items-center gap-1 text-blue-600">
             <Bot className="w-5 h-5" />
             <span className="text-[10px] font-bold">Chat</span>
           </div>
           <button onClick={() => setShowVoice(true)} className="flex flex-col items-center gap-1 text-slate-400">
             <Mic className="w-5 h-5" />
             <span className="text-[10px] font-bold">Voice</span>
           </button>
           <div className="flex flex-col items-center gap-1 text-slate-400">
             <MapPin className="w-5 h-5" />
             <span className="text-[10px] font-bold">Location</span>
           </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
