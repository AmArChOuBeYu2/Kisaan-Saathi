'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  Send, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle2, 
  ShieldAlert, 
  Paperclip, 
  X,
  Sparkles,
  User,
  Bot,
  Volume2,
  Trash2,
  Sprout
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { VoiceInputButton } from '@/components/VoiceInputButton';
import { FarmingAssistantResponse } from '@/types';
import { saveUserHistoryItem } from '@/lib/history';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  structured?: FarmingAssistantResponse;
  image_url?: string;
  timestamp: string;
}

interface ConversationalAssistantProps {
  initialTitle?: string;
  initialSubtitle?: string;
  compactHeader?: boolean;
}

export function ConversationalAssistant({
  initialTitle,
  initialSubtitle,
  compactHeader = false,
}: ConversationalAssistantProps) {
  const { t, language } = useLanguage();
  const { profile } = useAuth();
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastQuery, setLastQuery] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load unsent draft and previous messages from local storage
  useEffect(() => {
    try {
      const draft = localStorage.getItem('kisan_assistant_draft');
      if (draft) setInputValue(draft);

      const savedMsgs = localStorage.getItem('kisan_assistant_msgs');
      if (savedMsgs) {
        setMessages(JSON.parse(savedMsgs));
      } else {
        // Welcoming greeting
        const firstName = profile?.full_name ? profile.full_name.split(' ')[0] : (language === 'hi' ? 'किसान मित्र' : 'Farmer Friend');
        setMessages([
          {
            id: 'welcome-msg',
            sender: 'assistant',
            text: language === 'hi'
              ? `नमस्ते ${firstName}! मैं आपका डिजिटल कृषि साथी हूं। आप मुझसे फसल की बीमारी, मौसम, खाद की मात्रा, या सरकारी कृषि यंत्र सब्सिडी के बारे में बोलकर या लिखकर पूछ सकते हैं।`
              : `Welcome ${firstName}! I am your Kisan Saathi. Ask me about crop symptoms, weather protection, irrigation schedules, or farm machinery subsidies by voice or text.`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch {}
  }, [language, profile?.full_name]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setInputValue(val);
    try {
      localStorage.setItem('kisan_assistant_draft', val);
    } catch {}
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError(language === 'hi' ? "फोटो का आकार 5MB से कम होना चाहिए।" : "Image size exceeds 5MB limit.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSelectedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleClearChat = () => {
    const confirmText = language === 'hi' 
      ? 'क्या आप यह बातचीत साफ़ करना चाहते हैं?' 
      : 'Clear current conversation?';
    if (confirm(confirmText)) {
      const resetMsg: ChatMessage = {
        id: 'welcome-reset',
        sender: 'assistant',
        text: language === 'hi'
          ? 'बातचीत रीसेट हो गई है। आप कोई भी नया प्रश्न पूछ सकते हैं।'
          : 'Conversation cleared. Ask any new farming question.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([resetMsg]);
      try {
        localStorage.removeItem('kisan_assistant_msgs');
      } catch {}
    }
  };

  const speakText = (text: string, msgId: string) => {
    if (!window.speechSynthesis) return;

    if (isSpeaking === msgId) {
      window.speechSynthesis.cancel();
      setIsSpeaking(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(null);
    utterance.onerror = () => setIsSpeaking(null);

    setIsSpeaking(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (queryText?: string) => {
    const query = (queryText || inputValue).trim();
    if (!query && !selectedImage) return;

    setError(null);
    setLastQuery(query);

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query || (language === 'hi' ? 'संलग्न पौधे की फोटो का विश्लेषण करें' : 'Analyze attached crop leaf image'),
      image_url: selectedImage || undefined,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updated = [...messages, userMessage];
    setMessages(updated);
    setInputValue('');
    const sentImage = selectedImage;
    setSelectedImage(null);
    try {
      localStorage.removeItem('kisan_assistant_draft');
    } catch {}

    setIsLoading(true);

    try {
      // Build conversation history for multi-turn context
      const historyPayload = updated
        .filter(m => m.id !== 'welcome-msg' && m.id !== 'welcome-reset')
        .slice(-6)
        .map(m => ({
          role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
          content: m.structured?.interpreted_problem || m.text,
        }));

      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          language,
          profile: profile || undefined,
          image_url: sentImage || undefined,
          history: historyPayload,
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data: FarmingAssistantResponse = await response.json();

      const assistantMessage: ChatMessage = {
        id: `asst-${Date.now()}`,
        sender: 'assistant',
        text: data.interpreted_problem,
        structured: data,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      const finalMessages = [...updated, assistantMessage];
      setMessages(finalMessages);
      try {
        localStorage.setItem('kisan_assistant_msgs', JSON.stringify(finalMessages.slice(-20)));

        // Save to user records via unified history helper
        const historyItem = {
          id: `hist-${Date.now()}`,
          type: 'assistant_chat' as const,
          title: (query || 'Farming Consultation').slice(0, 50),
          summary: data.interpreted_problem,
          data: data,
          created_at: new Date().toISOString()
        };
        await saveUserHistoryItem(historyItem);
      } catch {}
    } catch (err: any) {
      console.error("Failed to query assistant:", err);
      setError(
        language === 'hi' 
          ? 'उत्तर प्राप्त करने में समस्या हुई। कृपया पुनः प्रयास करें।' 
          : 'Failed to retrieve response. Please check your connection and retry.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    if (lastQuery) {
      handleSend(lastQuery);
    }
  };

  const suggestedQuestions = [
    language === 'hi' ? 'गेहूं में पीलापन आ रहा है, क्या स्प्रे करें?' : 'Yellow spots appearing on wheat leaves, what should I spray?',
    language === 'hi' ? 'आज बारिश के अनुमान के अनुसार क्या सिंचाई करनी चाहिए?' : 'Should I irrigate today based on the weather forecast?',
    language === 'hi' ? 'सोलर ट्यूबवेल पंप के लिए क्या सरकारी सब्सिडी है?' : 'What government subsidies are available for solar tubewell pumps?',
    language === 'hi' ? 'टमाटर में फल छेदक कीट की रोकथाम कैसे करें?' : 'How to prevent fruit borer caterpillar on tomato plants?',
  ];

  return (
    <div className="space-y-6">
      
      {/* Header and Farmer Context Pill */}
      {!compactHeader && (
        <div className="border-b border-neutral-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-2">
              <Bot className="w-8 h-8 text-emerald-800" />
              <span>{initialTitle || t.assistant.title}</span>
            </h1>
            <p className="mt-1 text-sm text-neutral-600">
              {initialSubtitle || t.assistant.subtitle}
            </p>
          </div>

          {/* Active Context Banner */}
          <div className="flex items-center gap-2">
            {profile && (
              <Link
                href="/profile"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-300 text-xs font-semibold text-emerald-950 hover:bg-emerald-100 transition-colors"
                title="Edit farm details in profile"
              >
                <Sprout className="w-3.5 h-3.5 text-emerald-700" />
                <span>
                  {profile.crops?.[0]?.name ? `${profile.crops[0].name} (${profile.crops[0].stage})` : 'Farm'}{' '}
                  • {profile.district || profile.state || 'India'}
                </span>
              </Link>
            )}

            {messages.length > 2 && (
              <button
                type="button"
                onClick={handleClearChat}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-red-700 hover:bg-red-50 transition-colors"
                title="Clear chat"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Suggested Questions Pills */}
      {messages.length <= 2 && (
        <div className="bg-emerald-50/70 border border-emerald-200/90 rounded-2xl p-4 sm:p-5 space-y-3">
          <p className="text-xs font-bold text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-700" />
            <span>{t.assistant.suggested_title}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {suggestedQuestions.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setInputValue(q);
                  handleSend(q);
                }}
                className="text-left text-xs sm:text-sm px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-100/80 text-emerald-950 border border-emerald-300 font-medium transition-colors shadow-2xs"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Message Stream */}
      <div className="bg-white border border-neutral-200 rounded-3xl p-4 sm:p-6 min-h-[480px] max-h-[640px] overflow-y-auto space-y-6 shadow-xs">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${
              msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            {/* Avatar */}
            <div
              className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center font-bold text-xs ${
                msg.sender === 'user'
                  ? 'bg-neutral-800 text-white'
                  : 'bg-emerald-800 text-white shadow-xs'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-5 h-5" />}
            </div>

            {/* Bubble Content */}
            <div
              className={`max-w-[88%] sm:max-w-[82%] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3 ${
                msg.sender === 'user'
                  ? 'bg-neutral-900 text-white rounded-tr-none'
                  : 'bg-[#faf8f4] text-neutral-900 border border-[#e5dfd3] rounded-tl-none'
              }`}
            >
              {/* Optional user attached image */}
              {msg.image_url && (
                <div className="rounded-xl overflow-hidden max-h-56 mb-2 border border-neutral-700">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={msg.image_url} alt="Attached crop" className="w-full h-full object-cover" />
                </div>
              )}

              {/* Text message or structured answer */}
              {!msg.structured ? (
                <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                  {msg.text}
                </p>
              ) : (
                <div className="space-y-4">
                  
                  {/* AI Status / Provider Attribution Badge */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-neutral-200/60">
                    <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                      msg.structured.is_live_ai
                        ? 'text-emerald-800 bg-emerald-50 border-emerald-300'
                        : 'text-amber-800 bg-amber-50 border-amber-300'
                    }`}>
                      {msg.structured.is_live_ai ? 'Live Gemini 2.5 Flash' : 'ICAR Agronomic Knowledge Base'}
                    </span>

                    <button
                      type="button"
                      onClick={() => speakText(
                        `${msg.structured?.interpreted_problem}. ${msg.structured?.practical_next_steps?.join('. ')}`,
                        msg.id
                      )}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950 px-2.5 py-1 rounded-lg bg-emerald-100/50 hover:bg-emerald-100 transition-colors"
                      title="Listen aloud"
                    >
                      <Volume2 className={`w-3.5 h-3.5 ${isSpeaking === msg.id ? 'animate-pulse text-emerald-700' : ''}`} />
                      <span>{isSpeaking === msg.id ? (language === 'hi' ? 'रोकें' : 'Stop') : (language === 'hi' ? 'सुनें' : 'Listen')}</span>
                    </button>
                  </div>

                  {/* Interpreted Problem */}
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-emerald-950">
                      {msg.structured.interpreted_problem}
                    </h3>
                  </div>

                  {/* Possible Causes */}
                  {msg.structured.possible_causes?.length > 0 && (
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                        {t.assistant.structured.causes}
                      </h4>
                      <ul className="list-disc pl-5 text-xs sm:text-sm space-y-1 text-neutral-800">
                        {msg.structured.possible_causes.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Recommended Field Checks */}
                  {msg.structured.recommended_checks?.length > 0 && (
                    <div className="space-y-1 bg-white p-3.5 rounded-xl border border-neutral-200">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{t.assistant.structured.checks}</span>
                      </h4>
                      <ul className="list-disc pl-5 text-xs sm:text-sm space-y-1 text-neutral-800">
                        {msg.structured.recommended_checks.map((ck, i) => (
                          <li key={i}>{ck}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Practical Next Steps */}
                  {msg.structured.practical_next_steps?.length > 0 && (
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                        {t.assistant.structured.steps}
                      </h4>
                      <ol className="list-decimal pl-5 text-xs sm:text-sm space-y-1.5 text-neutral-800">
                        {msg.structured.practical_next_steps.map((st, i) => (
                          <li key={i}>{st}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* Preventive Measures */}
                  {msg.structured.preventive_measures?.length > 0 && (
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                        {t.assistant.structured.prevention}
                      </h4>
                      <ul className="list-disc pl-5 text-xs sm:text-sm space-y-1 text-neutral-800">
                        {msg.structured.preventive_measures.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Follow-up question chips */}
                  {msg.structured.follow_up_questions && msg.structured.follow_up_questions.length > 0 && (
                    <div className="pt-2 border-t border-neutral-200 space-y-1.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 block">
                        {language === 'hi' ? 'पूछें:' : 'Follow-up Questions:'}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.structured.follow_up_questions.map((fq, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => {
                              setInputValue(fq);
                              handleSend(fq);
                            }}
                            className="text-left text-xs px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 transition-colors"
                          >
                            {fq}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sources & Uncertainty */}
                  <div className="pt-2 border-t border-neutral-200/80 flex flex-wrap items-center justify-between text-xs text-neutral-600 gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold">{t.assistant.structured.uncertainty}:</span>
                      <span className="capitalize px-2 py-0.5 rounded-full bg-neutral-200 font-medium text-neutral-800 text-[11px]">
                        {msg.structured.uncertainty}
                      </span>
                    </div>

                    {msg.structured.sources && msg.structured.sources.length > 0 && (
                      <div className="text-neutral-500 italic text-[11px]">
                        {msg.structured.sources.join(" • ")}
                      </div>
                    )}
                  </div>

                  {/* Disclaimer */}
                  <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start gap-1.5">
                    <ShieldAlert className="w-4 h-4 shrink-0 text-amber-700 mt-0.5" />
                    <span>{msg.structured.disclaimer}</span>
                  </div>
                </div>
              )}

              <div
                className={`text-[10px] mt-1 ${
                  msg.sender === 'user' ? 'text-neutral-400 text-right' : 'text-neutral-500'
                }`}
              >
                {msg.timestamp}
              </div>
            </div>
          </div>
        ))}

        {/* Loading state */}
        {isLoading && (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-800 text-white flex items-center justify-center font-bold text-xs">
              <Bot className="w-5 h-5 animate-spin" />
            </div>
            <div className="bg-neutral-100 rounded-2xl p-4 text-xs sm:text-sm text-neutral-700 flex items-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-emerald-800" />
              <span>
                {language === 'hi' 
                  ? 'जेमिनी और कृषि नियमों द्वारा फसल का विश्लेषण किया जा रहा है...' 
                  : 'Analyzing agricultural guidelines and preparing field advice...'}
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Error state with retry */}
      {error && (
        <div 
          role="alert" 
          className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-xl text-sm flex items-center justify-between shadow-2xs"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 hover:bg-red-200 text-red-900 rounded-lg text-xs font-semibold transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{t.common.retry}</span>
          </button>
        </div>
      )}

      {/* Attachment Preview */}
      {selectedImage && (
        <div className="relative inline-flex items-center gap-2 p-2 bg-neutral-100 border border-neutral-300 rounded-xl">
          <div className="w-12 h-12 rounded-lg overflow-hidden bg-neutral-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={selectedImage} alt="Selected preview" className="w-full h-full object-cover" />
          </div>
          <span className="text-xs text-neutral-700 font-medium">Crop photo attached</span>
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            className="p-1 hover:bg-neutral-200 rounded-full text-neutral-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Input Box with Voice & Send */}
      <div className="bg-white border border-neutral-300 rounded-3xl p-3 shadow-xs focus-within:ring-2 focus-within:ring-emerald-700 transition-all">
        <textarea
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder={t.assistant.placeholder}
          rows={2}
          className="w-full resize-none border-0 bg-transparent text-sm sm:text-base text-neutral-900 placeholder:text-neutral-500 focus:outline-none px-1"
        />

        <div className="flex items-center justify-between pt-2 border-t border-neutral-100">
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Hidden file input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImagePick}
              accept="image/*"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Attach crop leaf photo"
              className="p-2.5 rounded-full text-neutral-600 hover:text-emerald-800 hover:bg-neutral-100 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <Paperclip className="w-5 h-5" />
            </button>

            {/* Voice input button */}
            <VoiceInputButton
              onTranscript={(transcript) => {
                setInputValue((prev) => (prev ? `${prev} ${transcript}` : transcript));
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => handleSend()}
            disabled={isLoading || (!inputValue.trim() && !selectedImage)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-800 text-white font-bold text-sm hover:bg-emerald-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <span>{t.assistant.send}</span>
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Safety & KVK Extension Footer Note */}
      <p className="text-center text-[11px] text-neutral-500">
        {language === 'hi'
          ? 'किसान साथी सलाह मार्गदर्शन हेतु है। गंभीर कीट प्रकोप में नजदीकी कृषि विज्ञान केंद्र (KVK) से संपर्क करें।'
          : 'Kisan Saathi recommendations are for guidance. Consult your nearest Krishi Vigyan Kendra (KVK) for critical field decisions.'}
      </p>

    </div>
  );
}
