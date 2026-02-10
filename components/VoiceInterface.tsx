
import React, { useState, useEffect, useRef } from 'react';
import { GeminiService, encodePCM, decodeBase64, decodeAudioData } from '../services/geminiService';
import { Visualizer } from './Visualizer';
import { Mic, MicOff, Volume2, X } from 'lucide-react';

interface VoiceInterfaceProps {
  onClose: () => void;
}

export const VoiceInterface: React.FC<VoiceInterfaceProps> = ({ onClose }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const geminiRef = useRef(new GeminiService());
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);

  useEffect(() => {
    const initVoice = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        audioContextRef.current = outputCtx;

        const sessionPromise = geminiRef.current.connectLive({
          onopen: () => {
            setIsConnected(true);
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmData = encodePCM(inputData);
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: { data: pcmData, mimeType: 'audio/pcm;rate=16000' } });
              });
              setIsListening(true);
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (msg) => {
            if (msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data) {
              setIsSpeaking(true);
              const base64Audio = msg.serverContent.modelTurn.parts[0].inlineData.data;
              const bytes = decodeBase64(base64Audio);
              const buffer = await decodeAudioData(bytes, outputCtx);
              
              const source = outputCtx.createBufferSource();
              source.buffer = buffer;
              source.connect(outputCtx.destination);
              
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              
              sourcesRef.current.add(source);
              source.onended = () => {
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0) setIsSpeaking(false);
              };
            }

            if (msg.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              setIsSpeaking(false);
            }
          },
          onerror: (e) => setError("Connection Error"),
          onclose: () => setIsConnected(false)
        });

        sessionRef.current = await sessionPromise;

      } catch (err: any) {
        setError(err.message || "Microphone access denied");
      }
    };

    initVoice();
    return () => {
      if (sessionRef.current) sessionRef.current.close();
      sourcesRef.current.forEach(s => s.stop());
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="p-6 flex flex-col items-center text-center space-y-6">
          <div className="w-full flex justify-between items-center mb-4">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">Live Voice Assistant</span>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>

          <div className="relative">
            <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 ${isSpeaking ? 'bg-blue-600 scale-110 shadow-lg shadow-blue-200' : 'bg-slate-100'}`}>
              {isSpeaking ? (
                <Volume2 className="w-12 h-12 text-white animate-pulse" />
              ) : isListening ? (
                <Mic className="w-12 h-12 text-blue-600" />
              ) : (
                <MicOff className="w-12 h-12 text-slate-400" />
              )}
            </div>
            {isSpeaking && (
              <div className="absolute -inset-4 border-2 border-blue-400 rounded-full animate-ping opacity-25" />
            )}
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-slate-800">
              {isSpeaking ? "Assistant is Speaking..." : isConnected ? "I'm Listening..." : "Connecting..."}
            </h2>
            <p className="text-slate-500 text-sm">
              Ask about ACET admissions, departments, or campus facilities.
            </p>
          </div>

          <div className="h-10 flex items-center justify-center">
            <Visualizer isActive={isListening || isSpeaking} />
          </div>

          {error && (
            <div className="text-red-500 text-sm bg-red-50 px-4 py-2 rounded-lg border border-red-100">
              {error}
            </div>
          )}

          <button 
            onClick={onClose}
            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-semibold hover:bg-slate-800 transition-colors"
          >
            End Conversation
          </button>
        </div>
      </div>
    </div>
  );
};
