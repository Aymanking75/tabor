
import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  MessageSquare, 
  Bug, 
  HelpCircle, 
  Send, 
  CheckCircle2, 
  ChevronRight, 
  Mic, 
  HelpCircle as HelpIcon, 
  Loader2, 
  AlertTriangle, 
  Bot,
  User as UserIcon,
  Sparkles,
  MicOff,
  Waves,
  Eraser,
  Trophy,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { GoogleGenAI, Modality } from "@google/genai";

interface Message {
  role: 'user' | 'model';
  text: string;
}

const SupportView: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<'chat' | 'feedback'>('chat');
  const [submitted, setSubmitted] = useState(false);
  const [isRecording, setIsRecording] = useState<'subject' | 'message' | 'chat' | null>(null);
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);
  const [error, setError] = useState<{ type: string; message: string } | null>(null);
  
  const isAr = i18n.language === 'ar';

  // Feedback Form State
  const [formData, setFormData] = useState({
    type: 'bug',
    subject: '',
    message: ''
  });

  // Chatbot State
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'model', 
      text: isAr 
        ? "أهلاً بك في طابور! أنا مساعدك الذكي المتخصص. كيف يمكنني مساعدتك اليوم بخصوص حجز المواعيد، تفعيل عضوية VIP، أو التعرف على ميزاتنا؟" 
        : "Welcome to Tabor! I am your dedicated AI assistant. How can I help you today with bookings, VIP membership, or exploring our features?"
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const clearChat = () => {
    setMessages([messages[0]]);
  };

  const decodeBase64 = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const decodeAudioData = async (
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const playSuccessChime = () => {
    const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    
    const audioCtx = new AudioContextClass();
    const playTone = (freq: number, startTime: number, duration: number) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.15, startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    const now = audioCtx.currentTime;
    playTone(523.25, now, 0.4);
    playTone(659.25, now + 0.08, 0.4);
    playTone(783.99, now + 0.16, 0.4);
    playTone(1046.50, now + 0.24, 0.6);
  };

  const playVoiceConfirmation = async () => {
    setIsGeneratingVoice(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = isAr 
        ? "قل بلهجة ودودة: شكراً لك، تم استلام ملاحظاتك بنجاح وسنعمل عليها قريباً."
        : "Say warmly: Thank you, your feedback has been received successfully and we will work on it soon.";

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: isAr ? 'Kore' : 'Zephyr' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const audioBuffer = await decodeAudioData(
          decodeBase64(base64Audio),
          audioCtx,
          24000,
          1
        );
        const source = audioCtx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioCtx.destination);
        source.start();
      }
    } catch (e) {
      console.error("TTS generation failed:", e);
    } finally {
      setIsGeneratingVoice(false);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || isTyping) return;

    const userMessage = chatInput;
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setChatInput('');
    setIsTyping(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const systemInstruction = `
        You are "Tabor Expert", the official support AI for the Tabor Smart Queue app.
        
        App Features to mention if asked:
        1. Virtual Queueing: Join from home via app or map.
        2. Live Tracking: Real-time wait time updates and ticket status.
        3. AI Voice: Automatic calling of names and turn reminders.
        4. Map Integration: Find the least busy branch nearby.
        
        Queue Management:
        - We use smart predictions to estimate wait times.
        - "Fast Flow" (Green) means < 15 mins. "Moderate" (Amber) < 30 mins. "Busy" (Red) > 30 mins.
        
        VIP Benefits:
        - Priority 2x: You move twice as fast in the queue.
        - Free Bookings: No service fees for VIP members.
        - Plans: $9.99/mo or $89.99/year.
        
        Style Guide:
        - Tone: Professional, helpful, and empathetic.
        - Language: Respond in ${isAr ? 'Arabic' : 'English'}.
        - Be concise. Use bullet points for lists.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: userMessage,
        config: { systemInstruction }
      });

      const botText = response.text || (isAr ? "عذراً، لم أتمكن من معالجة طلبك حالياً." : "Sorry, I couldn't process your request right now.");
      
      setMessages(prev => [...prev, { role: 'model', text: botText }]);
    } catch (err) {
      console.error("Chatbot Error:", err);
      setError({
        type: 'api',
        message: isAr ? "فشل الاتصال بالمساعد الذكي" : "Failed to connect to AI assistant"
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    playSuccessChime();
    setTimeout(async () => {
      setSubmitted(true);
      await playVoiceConfirmation();
    }, 600);
  };

  const handleVoiceInput = async (field: 'subject' | 'message' | 'chat') => {
    if (isRecording) {
      if (recognitionRef.current) recognitionRef.current.stop();
      return;
    }

    setError(null);
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setError({
        type: 'unsupported',
        message: isAr ? "متصفحك لا يدعم الإدخال الصوتي" : "Browser does not support voice input"
      });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
    } catch (e: any) {
      setError({
        type: 'not-allowed',
        message: isAr 
          ? "تم رفض الوصول للميكروفون. يرجى تفعيل الأذونات." 
          : "Microphone access denied. Please enable permissions."
      });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = isAr ? 'ar-SA' : 'en-US';
    recognition.interimResults = false;
    recognitionRef.current = recognition;
    
    recognition.onstart = () => setIsRecording(field);
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (field === 'chat') {
        setChatInput(prev => prev ? `${prev} ${transcript}` : transcript);
      } else {
        setFormData(prev => ({
          ...prev,
          [field]: prev[field] ? `${prev[field]} ${transcript}` : transcript
        }));
      }
    };

    recognition.onerror = (event: any) => {
      setIsRecording(null);
    };

    recognition.onend = () => setIsRecording(null);

    try {
      recognition.start();
    } catch (e) {
      setIsRecording(null);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-in zoom-in duration-500">
        <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-emerald-50 relative">
          <CheckCircle2 size={48} />
          <div className="absolute inset-0 bg-emerald-400 rounded-full animate-ping opacity-20"></div>
        </div>
        <h2 className="text-2xl font-black text-gray-900 mb-2">{t('feedbackSuccess')}</h2>
        {isGeneratingVoice && (
          <div className="flex items-center gap-2 text-blue-500 font-bold text-sm animate-pulse mt-4 bg-blue-50 px-4 py-2 rounded-full">
            <Loader2 size={16} className="animate-spin" />
            <span>{isAr ? 'جاري تشغيل التأكيد الصوتي...' : 'Playing voice confirmation...'}</span>
          </div>
        )}
        <button 
          onClick={() => setSubmitted(false)}
          className="mt-12 py-4 px-10 bg-gray-900 text-white rounded-full font-black flex items-center gap-2 hover:bg-black transition-all shadow-lg active:scale-95"
        >
          {t('home')} <ChevronRight size={18} className={i18n.dir() === 'rtl' ? 'rotate-180' : ''} />
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-700 pb-10">
      <section className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-extrabold text-blue-900 tracking-tight mb-2">
            {t('feedbackTitle')}
          </h2>
          <p className="text-gray-500 font-medium leading-relaxed">
            {t('feedbackSubtitle')}
          </p>
        </div>
        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0">
          <HelpIcon size={24} />
        </div>
      </section>

      {/* Tabs */}
      <div className="flex bg-gray-100 p-1.5 rounded-[1.75rem] gap-1">
        <button 
          onClick={() => setActiveTab('chat')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-black text-sm transition-all ${activeTab === 'chat' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <Bot size={18} />
          {isAr ? 'خبير طابور' : 'Tabor Expert'}
        </button>
        <button 
          onClick={() => setActiveTab('feedback')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-black text-sm transition-all ${activeTab === 'feedback' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <MessageSquare size={18} />
          {isAr ? 'إرسال ملاحظة' : 'Send Feedback'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 text-red-600 text-xs font-bold animate-in slide-in-from-top-2">
          <AlertTriangle size={16} className="shrink-0" />
          <span>{error.message}</span>
        </div>
      )}

      {activeTab === 'chat' ? (
        <div className="flex-1 flex flex-col bg-white rounded-[2.5rem] card-shadow border border-gray-50 overflow-hidden min-h-[500px] relative">
          
          <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10 pointer-events-none">
             <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-lg pointer-events-auto">
               <Sparkles size={10} />
               {isAr ? 'مدعوم بالذكاء الاصطناعي' : 'AI POWERED'}
             </div>
             <button 
               onClick={clearChat}
               className="bg-white/80 backdrop-blur-md p-2 rounded-xl text-gray-400 border border-gray-100 hover:text-red-500 hover:bg-red-50 transition-all pointer-events-auto shadow-sm"
               title={isAr ? 'مسح المحادثة' : 'Clear Chat'}
             >
               <Eraser size={16} />
             </button>
          </div>

          {/* Visual Feedback during recording */}
          {isRecording === 'chat' && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-md z-40 flex flex-col items-center justify-center animate-in fade-in duration-300">
              <div className="w-24 h-24 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-2xl animate-pulse mb-6">
                <Waves size={40} className="animate-bounce" />
              </div>
              <p className="text-blue-600 font-black text-lg animate-pulse tracking-widest uppercase">
                {isAr ? 'جاري الاستماع...' : 'Listening...'}
              </p>
            </div>
          )}

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-6 pt-16 space-y-6 custom-scrollbar">
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''} animate-in fade-in slide-in-from-bottom-2 duration-500`}
              >
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'model' ? 'bg-blue-600 text-white' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}>
                  {msg.role === 'model' ? <Bot size={20} /> : <UserIcon size={20} />}
                </div>
                <div className={`max-w-[85%] p-4 rounded-[1.75rem] text-sm font-bold leading-relaxed shadow-sm ${
                  msg.role === 'model' 
                    ? 'bg-gray-100 text-gray-800 rounded-tl-none' 
                    : 'bg-[#10B981] text-white rounded-tr-none'
                }`}>
                  <div className="whitespace-pre-wrap">{msg.text}</div>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex items-start gap-3 animate-in fade-in">
                <div className="w-10 h-10 bg-blue-600 text-white rounded-2xl flex items-center justify-center shrink-0">
                  <Bot size={20} />
                </div>
                <div className="bg-gray-100 p-5 rounded-[1.75rem] rounded-tl-none flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Input */}
          <form onSubmit={handleSendMessage} className="p-4 bg-gray-50/50 border-t border-gray-100 flex items-center gap-3">
            <button 
              type="button" 
              onClick={() => handleVoiceInput('chat')}
              className={`p-4 rounded-2xl transition-all shrink-0 ${isRecording === 'chat' ? 'bg-red-500 text-white scale-110 shadow-lg' : 'bg-white text-gray-400 border border-gray-100 hover:text-blue-600 hover:border-blue-200'}`}
              title={isAr ? 'تحدث' : 'Speak'}
            >
              {isRecording === 'chat' ? <Waves size={20} /> : <Mic size={20} />}
            </button>
            <input 
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={isAr ? 'اسألني عن ميزات طابور...' : 'Ask me about Tabor features...'}
              className="flex-1 bg-white px-6 py-4 rounded-2xl border border-gray-100 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-300 font-bold text-sm text-gray-800 transition-all shadow-inner"
            />
            <button 
              type="submit"
              disabled={!chatInput.trim() || isTyping}
              className="p-4 bg-blue-600 text-white rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
            >
              {isTyping ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} className={i18n.dir() === 'rtl' ? 'rotate-180' : ''} />}
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-white rounded-[2.5rem] p-8 card-shadow border border-gray-50">
          <form onSubmit={handleFeedbackSubmit} className="space-y-6">
            <div className="space-y-3">
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest px-1">
                {t('feedbackType')}
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'bug', icon: Bug, label: t('bugReport') },
                  { id: 'suggestion', icon: MessageSquare, label: t('suggestion') },
                  { id: 'question', icon: HelpCircle, label: t('question') }
                ].map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, type: type.id })}
                    className={`flex flex-col items-center gap-2 p-4 rounded-3xl border-2 transition-all ${
                      formData.type === type.id 
                        ? 'border-blue-600 bg-blue-50/50 text-blue-600 shadow-md' 
                        : 'border-gray-50 bg-gray-50 text-gray-400 hover:border-gray-200'
                    }`}
                  >
                    <type.icon size={20} />
                    <span className="text-[10px] font-bold text-center leading-tight">{type.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">
                  {t('feedbackSubject')}
                </label>
                <button 
                  type="button" 
                  onClick={() => handleVoiceInput('subject')}
                  className={`p-2.5 rounded-full transition-all ${isRecording === 'subject' ? 'bg-red-500 text-white animate-pulse scale-110 shadow-lg' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
                >
                  <Mic size={18} />
                </button>
              </div>
              <input 
                required
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({...formData, subject: e.target.value})}
                className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-300 outline-none transition-all font-bold text-gray-800"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">
                  {t('feedbackMessage')}
                </label>
                <button 
                  type="button" 
                  onClick={() => handleVoiceInput('message')}
                  className={`p-2.5 rounded-full transition-all ${isRecording === 'message' ? 'bg-red-500 text-white animate-pulse scale-110 shadow-lg' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
                >
                  <Mic size={18} />
                </button>
              </div>
              <textarea 
                required
                rows={4}
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-300 outline-none transition-all font-bold text-gray-800 resize-none"
              />
            </div>

            <button 
              type="submit"
              className="w-full py-5 tabor-green-gradient text-white rounded-[2rem] font-black text-lg shadow-xl shadow-emerald-100 flex items-center justify-center gap-3 active:scale-95 transition-transform"
            >
              <Send size={20} />
              <span>{t('feedbackSubmit')}</span>
            </button>
          </form>
        </div>
      )}

      {/* Benefits Highlight */}
      <div className="grid grid-cols-2 gap-3">
         <div className="bg-emerald-50 p-4 rounded-3xl border border-emerald-100 flex flex-col items-center text-center gap-2">
            <Trophy size={20} className="text-emerald-600" />
            <p className="text-[10px] font-black text-emerald-800 uppercase tracking-widest leading-tight">{isAr ? 'الأولوية القصوى' : 'TOP PRIORITY'}</p>
         </div>
         <div className="bg-blue-50 p-4 rounded-3xl border border-blue-100 flex flex-col items-center text-center gap-2">
            <Zap size={20} className="text-blue-600" />
            <p className="text-[10px] font-black text-blue-800 uppercase tracking-widest leading-tight">{isAr ? 'توفير الوقت' : 'SAVE TIME'}</p>
         </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #E2E8F0;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};

export default SupportView;
