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
        const firstName = profile?.full_name ? profile.full_name.split(' ')[0] : '';
        setMessages([
          {
            id: 'welcome-msg',
            sender: 'assistant',
            text: language === 'hi'
              ? `नमस्ते${firstName ? ' ' + firstName : ' किसान मित्र'}! मैं आपका डिजिटल कृषि साथी हूं। आप मुझसे फसल की बीमारी, मौसम, खाद की मात्रा, या सरकारी कृषि यंत्र सब्सिडी के बारे में बोलकर या लिखकर पूछ सकते हैं।`
              : `Welcome${firstName ? ' ' + firstName : ' Farmer Friend'}! I am your Kisan Saathi. Ask me about crop symptoms, weather protection, irrigation schedules, or farm machinery subsidies by voice or text.`,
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
      setError(language === 'hi' ? "फोटो 5MB से कम होनी चाहिए।" : "Image size must be under 5MB.");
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
      setMessages([]);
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
      const historyPayload = updated
        .filter(m => m.id !== 'welcome-msg')
        .slice(-6)
        .map(m => ({
          role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
          content: m.structured?.interpreted_problem || m.text,
        }));

      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: query || 'Analyze attached crop leaf image',
          language,
          profile: profile || undefined,
          image_url: sentImage || undefined,
          history: historyPayload,
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server returned ${response.status}`);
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
          : 'Could not retrieve response. Please check your connection and retry.'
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
    <div className="space-y-5">
      
      {/* Header and Farmer Context */}
      {!compactHeader && (
        <div className="border-b border-[#E5E7EB] dark:border-[#2C3D30] pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1C221D] dark:text-[#EFF5EE] tracking-tight">
              {initialTitle || t.assistant.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#556358] dark:text-[#AFC0B0]">
              {initialSubtitle || t.assistant.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {profile && (
              <Link
                href="/profile"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EDF4E9] dark:bg-[#1E3325] text-xs font-medium text-[#1C221D] dark:text-[#EFF5EE] hover:bg-[#EDF4E9]/80 dark:hover:bg-[#263C2C] border border-[#4A7C59]/30 dark:border-[#2C3D30] transition-colors"
                title="Edit farm details in profile"
              >
                <Sprout className="w-3.5 h-3.5 text-[#1E4D2B] dark:text-[#7AD692]" />
                <span>
                  {profile.crops?.[0]?.name ? `${profile.crops[0].name}` : 'Farm'}{' '}
                  • {profile.district || profile.state || 'India'}
                </span>
              </Link>
            )}

            {messages.length > 1 && (
              <button
                type="button"
                onClick={handleClearChat}
                className="min-h-[36px] p-2 rounded-xl text-[#556358] dark:text-[#AFC0B0] hover:text-[#DC2626] dark:hover:text-red-400 hover:bg-neutral-100 dark:hover:bg-[#1E2A22] transition-colors"
                title="Clear chat"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Suggested Questions Chips */}
      {messages.length <= 1 && (
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#556358] dark:text-[#AFC0B0]">
            {t.assistant.suggested_title}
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
                className="text-left text-xs px-3.5 py-2 rounded-xl bg-white dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] hover:bg-[#EDF4E9] dark:hover:bg-[#1E3325] hover:border-[#4A7C59]/40 dark:hover:border-[#66BA7E]/40 text-[#1C221D] dark:text-[#EFF5EE] transition-colors shadow-2xs"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Message Stream */}
      <div className="bg-white dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-2xl p-3 sm:p-5 min-h-[380px] max-h-[580px] overflow-y-auto space-y-4 shadow-xs">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-2.5 ${
              msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            {/* Avatar */}
            <div
              className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center font-bold text-xs shadow-2xs ${
                msg.sender === 'user'
                  ? 'bg-[#1E4D2B] dark:bg-[#236335] text-white'
                  : 'bg-[#EDF4E9] dark:bg-[#1E3325] text-[#1E4D2B] dark:text-[#7AD692] border border-[#4A7C59]/30 dark:border-[#2C3D30]'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            {/* Bubble Content */}
            <div
              className={`max-w-[88%] sm:max-w-[82%] rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm space-y-2.5 ${
                msg.sender === 'user'
                  ? 'bg-[#EDF4E9]/60 dark:bg-[#1D2D24] border border-[#4A7C59]/30 dark:border-[#2C3D30] text-[#1C221D] dark:text-[#EFF5EE]'
                  : 'bg-white dark:bg-[#1E2A22] border border-[#DCE4D8] dark:border-[#2C3D30] text-[#1C221D] dark:text-[#EFF5EE] shadow-2xs'
              }`}
            >
              {msg.image_url && (
                <div className="rounded-xl overflow-hidden max-h-48 mb-2 border border-[#DCE4D8] dark:border-[#2C3D30]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={msg.image_url} alt="Attached crop" className="w-full h-full object-cover" />
                </div>
              )}

              {!msg.structured ? (
                <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              ) : (
                <div className="space-y-3">
                  
                  {/* Status & Audio */}
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5E7EB] dark:border-[#2C3D30]">
                    <span className="text-[11px] font-semibold text-[#1E4D2B] dark:text-[#7AD692] bg-[#EDF4E9] dark:bg-[#1E3325] px-2.5 py-0.5 rounded-full border border-[#4A7C59]/30 dark:border-[#2C3D30] flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-[#1E4D2B] dark:text-[#7AD692]" />
                      <span>{msg.structured.is_live_ai ? 'Live AI Advisory' : 'ICAR Agronomic Rules'}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => speakText(
                        `${msg.structured?.interpreted_problem}. ${msg.structured?.practical_next_steps?.join('. ')}`,
                        msg.id
                      )}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1E4D2B] dark:text-[#7AD692] hover:text-[#163920] dark:hover:text-[#8CE0A0] px-2.5 py-1 rounded-lg hover:bg-[#EDF4E9] dark:hover:bg-[#1E3325] transition-colors"
                      title="Listen aloud"
                    >
                      <Volume2 className={`w-3.5 h-3.5 ${isSpeaking === msg.id ? 'animate-pulse text-[#1E4D2B] dark:text-[#7AD692]' : ''}`} />
                      <span>{isSpeaking === msg.id ? (language === 'hi' ? 'रोकें' : 'Stop') : (language === 'hi' ? 'सुनें' : 'Listen')}</span>
                    </button>
                  </div>

                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-[#1C221D] dark:text-[#EFF5EE]">
                      {msg.structured.interpreted_problem}
                    </h3>
                  </div>

                  {msg.structured.possible_causes?.length > 0 && (
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#556358] dark:text-[#AFC0B0]">
                        {t.assistant.structured.causes}
                      </h4>
                      <ul className="list-disc pl-4 text-xs space-y-0.5 text-[#1C221D] dark:text-[#EFF5EE]">
                        {msg.structured.possible_causes.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {msg.structured.recommended_checks?.length > 0 && (
                    <div className="p-3 rounded-xl bg-[#EDF4E9] dark:bg-[#1E3325] border border-[#4A7C59]/30 dark:border-[#2C3D30] space-y-0.5">
                      <h4 className="text-xs font-semibold text-[#1E4D2B] dark:text-[#7AD692] flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#4A7C59] dark:text-[#66BA7E]" />
                        <span>{t.assistant.structured.checks}</span>
                      </h4>
                      <ul className="list-disc pl-4 text-xs space-y-0.5 text-[#1C221D] dark:text-[#EFF5EE]">
                        {msg.structured.recommended_checks.map((ck, i) => (
                          <li key={i}>{ck}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {msg.structured.practical_next_steps?.length > 0 && (
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#1E4D2B] dark:text-[#7AD692]">
                        {t.assistant.structured.steps}
                      </h4>
                      <ol className="list-decimal pl-4 text-xs space-y-0.5 text-[#1C221D] dark:text-[#EFF5EE]">
                        {msg.structured.practical_next_steps.map((st, i) => (
                          <li key={i}>{st}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {msg.structured.preventive_measures?.length > 0 && (
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#556358] dark:text-[#AFC0B0]">
                        {t.assistant.structured.prevention}
                      </h4>
                      <ul className="list-disc pl-4 text-xs text-[#556358] dark:text-[#AFC0B0] space-y-0.5">
                        {msg.structured.preventive_measures.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Follow-up chips */}
                  {msg.structured.follow_up_questions && msg.structured.follow_up_questions.length > 0 && (
                    <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#2C3D30] space-y-1">
                      <span className="text-[11px] font-medium text-[#556358] dark:text-[#AFC0B0] block">
                        {language === 'hi' ? 'संबंधित प्रश्न:' : 'Related questions:'}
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
                            className="text-left text-xs px-2.5 py-1 rounded-lg bg-[#F7F8F5] dark:bg-[#17201A] hover:bg-[#EDF4E9] dark:hover:bg-[#263C2C] text-[#1C221D] dark:text-[#EFF5EE] border border-[#DCE4D8] dark:border-[#2C3D30] transition-colors"
                          >
                            {fq}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Calm Disclaimer */}
                  <div className="bg-[#FFFBEB] dark:bg-amber-950/45 p-2.5 rounded-xl border border-[#FDE68A] dark:border-amber-700/50 text-[11px] text-[#92400E] dark:text-amber-100 flex items-start gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-[#B45309] dark:text-amber-400 mt-0.5" />
                    <span>{msg.structured.disclaimer}</span>
                  </div>
                </div>
              )}

              <div className="text-[10px] text-[#556358] dark:text-[#849686] text-right mt-1">
                {msg.timestamp}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="p-3 bg-white dark:bg-[#1E2A22] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-xl flex items-center gap-2 text-xs text-[#556358] dark:text-[#AFC0B0]">
            <RefreshCw className="w-3.5 h-3.5 text-[#1E4D2B] dark:text-[#7AD692] animate-spin" />
            <span>{language === 'hi' ? 'कृषि सलाह तैयार की जा रही है...' : 'Preparing advice...'}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Calm Error Banner */}
      {error && (
        <div 
          role="alert" 
          className="p-3 bg-[#FEF2F2] dark:bg-red-950/45 border border-[#FCA5A5]/60 dark:border-red-800/50 rounded-xl text-xs text-[#991B1B] dark:text-red-200 flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#DC2626] dark:text-red-400" />
            <span className="truncate">{error}</span>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="shrink-0 px-2.5 py-1.5 min-h-[36px] bg-white dark:bg-[#1E2A22] border border-[#FCA5A5] dark:border-red-800/60 hover:bg-[#FEE2E2] dark:hover:bg-red-950/70 text-[#991B1B] dark:text-red-200 rounded-lg text-xs font-medium transition-colors"
          >
            {language === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
          </button>
        </div>
      )}

      {/* Attachment Preview */}
      {selectedImage && (
        <div className="flex items-center gap-2 p-2 bg-white dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-xl">
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-neutral-200 dark:bg-[#2C3D30] shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={selectedImage} alt="Crop preview" className="w-full h-full object-cover" />
          </div>
          <span className="text-xs text-[#1C221D] dark:text-[#EFF5EE] truncate flex-1 font-medium">Image attached</span>
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            className="p-1.5 hover:bg-neutral-100 dark:hover:bg-[#1E2A22] rounded-lg text-[#556358] dark:text-[#AFC0B0]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Input Box with Voice & Send */}
      <div className="bg-white dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-2xl p-3 shadow-xs space-y-2 focus-within:ring-2 focus-within:ring-[#1E4D2B] dark:focus-within:ring-[#7AD692] focus-within:border-[#1E4D2B] dark:focus-within:border-[#7AD692] transition-all">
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
          className="w-full resize-none border-0 bg-transparent text-base sm:text-sm text-[#1C221D] dark:text-[#EFF5EE] placeholder:text-[#9CA3AF] dark:placeholder:text-[#849686] focus:outline-none"
        />

        <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB] dark:border-[#2C3D30]">
          <div className="flex items-center gap-1.5 sm:gap-2">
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
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] hover:bg-[#EDF4E9]/50 dark:hover:bg-[#263C2C] text-xs font-medium"
            >
              <Paperclip className="w-4 h-4 text-[#556358] dark:text-[#AFC0B0]" />
              <span className="hidden sm:inline">{language === 'hi' ? 'फोटो' : 'Photo'}</span>
            </button>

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
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E4D2B] dark:bg-[#236335] text-white font-medium text-xs sm:text-sm hover:bg-[#163920] dark:hover:bg-[#2C7841] transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
          >
            <span>{t.assistant.send}</span>
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
}
