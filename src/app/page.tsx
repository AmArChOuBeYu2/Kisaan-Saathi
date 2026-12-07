'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  Send, 
  Paperclip, 
  X, 
  Sparkles, 
  ScanLine, 
  CloudSun, 
  Cpu, 
  BookOpen, 
  Volume2, 
  CheckCircle2, 
  ShieldAlert, 
  RefreshCw, 
  AlertCircle,
  Trash2,
  ArrowRight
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

export default function HomePage() {
  const { language } = useLanguage();
  const { profile, user } = useAuth();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastQuery, setLastQuery] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const responseEndRef = useRef<HTMLDivElement>(null);

  // Load unsent draft and previous messages from local storage
  useEffect(() => {
    try {
      const draft = localStorage.getItem('kisan_assistant_draft');
      if (draft) setInputValue(draft);

      const savedMsgs = localStorage.getItem('kisan_assistant_msgs');
      if (savedMsgs) {
        setMessages(JSON.parse(savedMsgs));
      }
    } catch {}
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setInputValue(val);
    try {
      localStorage.setItem('kisan_assistant_draft', val);
    } catch {}
  };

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
      ? 'क्या आप पिछली बातचीत साफ़ करना चाहते हैं?' 
      : 'Clear previous conversation?';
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
      text: query || (language === 'hi' ? 'संलग्न फोटो का विश्लेषण करें' : 'Analyze attached crop photo'),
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

    // Scroll down to responses smoothly
    setTimeout(() => {
      responseEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);

    try {
      const historyPayload = updated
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
        throw new Error(errData.error || `Server responded with code ${response.status}`);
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
          ? 'सलाह प्राप्त करने में समस्या हुई। कृपया पुनः प्रयास करें।' 
          : 'Could not retrieve advice. Please check your connection and retry.'
      );
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        responseEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const handleRetry = () => {
    if (lastQuery) {
      handleSend(lastQuery);
    }
  };

  const suggestedQuestions = [
    language === 'hi' ? 'गेहूं में पीली पत्तियां और रतुआ रोकथाम' : 'Yellow rust prevention on wheat',
    language === 'hi' ? 'क्या आज बारिश से पहले खेत में पानी दें?' : 'Should I irrigate before today\'s rain?',
    language === 'hi' ? 'सोलर ट्यूबवेल पंप पर सरकारी सब्सिडी' : 'PM-KUSUM solar pump subsidy rates',
    language === 'hi' ? 'टमाटर में फल छेदक कीट का जैविक उपचार' : 'Organic control for tomato fruit borer',
  ];

  const firstName = (isMounted && user && profile?.full_name && profile.id !== 'guest-farmer' && !profile.full_name.startsWith('Guest'))
    ? profile.full_name.split(' ')[0]
    : '';

  return (
    <div className="space-y-6">
      
      {/* 2. Simple Greeting and Short Description */}
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold text-[#292D32] dark:text-[#EFF5EE] tracking-tight">
          {language === 'hi' 
            ? `नमस्ते${firstName ? ' ' + firstName : ' किसान मित्र'}! आपका डिजिटल कृषि साथी`
            : `Welcome${firstName ? ' ' + firstName : ' Farmer Friend'}! Your Farming Assistant`}
        </h1>
        <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#AFC0B0]">
          {language === 'hi'
            ? 'फसल की बीमारी, मौसम, खाद की मात्रा या कृषि यंत्र सब्सिडी के बारे में सीधे पूछें।'
            : 'Ask any question about crop health, weather protection, fertilizers, or farm machinery subsidies.'}
        </p>
      </div>

      {/* 3 & 4. Prominent Question Input Card with Microphone & Ask Button */}
      <div className="bg-white dark:bg-[#17201A] border border-[#E2E6DF] dark:border-[#2C3D30] rounded-2xl p-3.5 sm:p-4 shadow-xs space-y-3 focus-within:ring-2 focus-within:ring-[#1E4D2B] dark:focus-within:ring-[#7AD692] focus-within:border-[#1E4D2B] dark:focus-within:border-[#7AD692] transition-all">
        <label htmlFor="farmer-question-input" className="block text-xs font-semibold text-[#1C221D] dark:text-[#EFF5EE]">
          {language === 'hi' ? 'अपना प्रश्न लिखें या बोलकर पूछें:' : 'Ask a farming question:'}
        </label>

        <textarea
          id="farmer-question-input"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder={
            language === 'hi'
              ? 'उदा. गेहूं में पीलापन आ रहा है, क्या स्प्रे करें? या आज बारिश होगी क्या?'
              : 'e.g., Yellow spots on wheat leaves, what should I spray? Or should I water crops today?'
          }
          rows={3}
          className="w-full resize-none border border-[#E2E6DF] dark:border-[#2C3D30] rounded-xl p-3 bg-white dark:bg-[#1E2A22] text-base sm:text-sm text-[#1C221D] dark:text-[#EFF5EE] placeholder:text-[#9CA3AF] dark:placeholder:text-[#849686] focus:outline-none transition-all leading-relaxed"
        />

        {/* Attachment preview if an image was picked */}
        {selectedImage && (
          <div className="flex items-center gap-2 p-2 bg-[#F7F8F5] dark:bg-[#1E2A22] border border-[#E2E6DF] dark:border-[#2C3D30] rounded-xl">
            <div className="w-10 h-10 rounded-lg overflow-hidden bg-neutral-200 dark:bg-[#2C3D30] shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={selectedImage} alt="Crop preview" className="w-full h-full object-cover" />
            </div>
            <span className="text-xs text-[#1C221D] dark:text-[#EFF5EE] truncate flex-1 font-medium">
              {language === 'hi' ? 'पौधे की फोटो संलग्न है' : 'Crop photo attached'}
            </span>
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              className="p-1.5 hover:bg-neutral-200 dark:hover:bg-[#2C3D30] rounded-lg text-[#5E665D] dark:text-[#AFC0B0] min-h-[36px] min-w-[36px] flex items-center justify-center"
              aria-label="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Controls row: Photo Attachment, Microphone, Forest Green Ask Button */}
        <div className="flex items-center justify-between pt-2 border-t border-[#E2E6DF] dark:border-[#2C3D30] gap-2">
          <div className="flex items-center gap-2">
            
            {/* Hidden file input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImagePick}
              accept="image/*"
              className="hidden"
            />
            
            {/* Attachment Button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Attach crop leaf photo"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#E2E6DF] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] hover:bg-[#EDF4E9]/60 dark:hover:bg-[#263C2C] text-xs font-medium transition-colors min-h-[44px]"
            >
              <Paperclip className="w-4 h-4 text-[#5E665D] dark:text-[#AFC0B0]" />
              <span className="hidden sm:inline">{language === 'hi' ? 'फोटो जोड़ें' : 'Photo'}</span>
            </button>

            {/* Microphone Button with clear label */}
            <VoiceInputButton
              onTranscript={(transcript) => {
                setInputValue((prev) => (prev ? `${prev} ${transcript}` : transcript));
              }}
            />
          </div>

          {/* Primary Forest Green Button */}
          <button
            type="button"
            onClick={() => handleSend()}
            disabled={isLoading || (!inputValue.trim() && !selectedImage)}
            className="inline-flex items-center justify-center gap-1.5 px-4 sm:px-6 py-2.5 rounded-xl bg-[#1E4D2B] dark:bg-[#236335] hover:bg-[#163A20] dark:hover:bg-[#2C7841] active:bg-[#122E1A] text-white font-medium text-xs sm:text-sm transition-colors shadow-xs disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] min-h-[44px]"
          >
            <span>{language === 'hi' ? 'पूछें' : 'Ask'}</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Compact, Calm Error Banner if error occurred */}
      {error && (
        <div 
          role="alert" 
          className="p-2.5 bg-[#FEF2F2] dark:bg-red-950/45 border border-[#FCA5A5]/60 dark:border-red-800/50 rounded-lg text-xs text-[#991B1B] dark:text-red-200 flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#DC2626] dark:text-red-400" />
            <span className="truncate">{error}</span>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="shrink-0 px-2 py-1 bg-white dark:bg-[#1E2A22] border border-[#FCA5A5] dark:border-red-800/60 hover:bg-[#FEE2E2] dark:hover:bg-red-950/70 text-[#991B1B] dark:text-red-200 rounded-md text-xs font-medium transition-colors"
          >
            {language === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
          </button>
        </div>
      )}

      {/* 5. Suggested Questions as Comfortable Touch Chips */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5E665D] dark:text-[#AFC0B0]">
          {language === 'hi' ? 'सुझाए गए प्रश्न:' : 'Suggested Questions:'}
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
              className="text-left text-xs px-3.5 py-2 rounded-xl bg-white dark:bg-[#17201A] border border-[#E2E6DF] dark:border-[#2C3D30] hover:bg-[#EDF4E9] dark:hover:bg-[#1E3325] hover:border-[#4A7C59]/40 dark:hover:border-[#66BA7E]/40 text-[#1C221D] dark:text-[#EFF5EE] transition-colors shadow-2xs min-h-[40px] flex items-center font-medium"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* 6. Compact Row of Useful Shortcuts */}
      <div className="space-y-2 pt-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5E665D] dark:text-[#AFC0B0]">
          {language === 'hi' ? 'त्वरित साधन:' : 'Quick Tools:'}
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          
          <Link
            href="/scan"
            className="flex items-center gap-2.5 p-3 rounded-2xl bg-white dark:bg-[#17201A] border border-[#E2E6DF] dark:border-[#2C3D30] hover:border-[#1E4D2B]/50 dark:hover:border-[#7AD692]/50 hover:bg-[#EDF4E9]/30 dark:hover:bg-[#1E3325]/60 transition-colors shadow-2xs group min-h-[54px]"
          >
            <div className="w-8 h-8 rounded-xl bg-[#EDF4E9] dark:bg-[#1E3325] text-[#1E4D2B] dark:text-[#7AD692] flex items-center justify-center shrink-0">
              <ScanLine className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs sm:text-sm font-semibold text-[#1C221D] dark:text-[#EFF5EE] block truncate">
                {language === 'hi' ? 'फसल जांचें' : 'Check Crop'}
              </span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#9CA3AF] dark:text-[#849686] group-hover:text-[#1E4D2B] dark:group-hover:text-[#7AD692] shrink-0 transition-colors" />
          </Link>

          <Link
            href="/weather"
            className="flex items-center gap-2.5 p-3 rounded-2xl bg-white dark:bg-[#17201A] border border-[#E2E6DF] dark:border-[#2C3D30] hover:border-[#1E4D2B]/50 dark:hover:border-[#7AD692]/50 hover:bg-[#EDF4E9]/30 dark:hover:bg-[#1E3325]/60 transition-colors shadow-2xs group min-h-[54px]"
          >
            <div className="w-8 h-8 rounded-xl bg-[#EDF4E9] dark:bg-[#1E3325] text-[#1E4D2B] dark:text-[#7AD692] flex items-center justify-center shrink-0">
              <CloudSun className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs sm:text-sm font-semibold text-[#1C221D] dark:text-[#EFF5EE] block truncate">
                {language === 'hi' ? 'मौसम सलाह' : 'Weather'}
              </span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#9CA3AF] dark:text-[#849686] group-hover:text-[#1E4D2B] dark:group-hover:text-[#7AD692] shrink-0 transition-colors" />
          </Link>

          <Link
            href="/technology"
            className="flex items-center gap-2.5 p-3 rounded-2xl bg-white dark:bg-[#17201A] border border-[#E2E6DF] dark:border-[#2C3D30] hover:border-[#1E4D2B]/50 dark:hover:border-[#7AD692]/50 hover:bg-[#EDF4E9]/30 dark:hover:bg-[#1E3325]/60 transition-colors shadow-2xs group min-h-[54px]"
          >
            <div className="w-8 h-8 rounded-xl bg-[#EDF4E9] dark:bg-[#1E3325] text-[#1E4D2B] dark:text-[#7AD692] flex items-center justify-center shrink-0">
              <Cpu className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs sm:text-sm font-semibold text-[#1C221D] dark:text-[#EFF5EE] block truncate">
                {language === 'hi' ? 'कृषि यंत्र' : 'Machines'}
              </span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#9CA3AF] dark:text-[#849686] group-hover:text-[#1E4D2B] dark:group-hover:text-[#7AD692] shrink-0 transition-colors" />
          </Link>

          <Link
            href="/learn"
            className="flex items-center gap-2.5 p-3 rounded-2xl bg-white dark:bg-[#17201A] border border-[#E2E6DF] dark:border-[#2C3D30] hover:border-[#1E4D2B]/50 dark:hover:border-[#7AD692]/50 hover:bg-[#EDF4E9]/30 dark:hover:bg-[#1E3325]/60 transition-colors shadow-2xs group min-h-[54px]"
          >
            <div className="w-8 h-8 rounded-xl bg-[#EDF4E9] dark:bg-[#1E3325] text-[#1E4D2B] dark:text-[#7AD692] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs sm:text-sm font-semibold text-[#1C221D] dark:text-[#EFF5EE] block truncate">
                {language === 'hi' ? 'ज्ञान केंद्र' : 'Learning'}
              </span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#9CA3AF] dark:text-[#849686] group-hover:text-[#1E4D2B] dark:group-hover:text-[#7AD692] shrink-0 transition-colors" />
          </Link>

        </div>
      </div>

      {/* 7. Existing Conversation or Response Content Below the Input */}
      {messages.length > 0 && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#2C3D30] pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B7280] dark:text-[#AFC0B0]">
              {language === 'hi' ? 'सलाह व बातचीत' : 'Consultation History'}
            </span>
            <button
              type="button"
              onClick={handleClearChat}
              className="text-xs text-[#6B7280] dark:text-[#AFC0B0] hover:text-[#DC2626] dark:hover:text-red-400 inline-flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3 h-3" />
              <span>{language === 'hi' ? 'साफ़ करें' : 'Clear'}</span>
            </button>
          </div>

          <div className="space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className="space-y-2">
                
                {/* User query bubble */}
                {msg.sender === 'user' ? (
                  <div className="flex justify-end">
                    <div className="max-w-[85%] bg-[#F0F5FA] dark:bg-[#1D2D24] border border-[#E5E7EB] dark:border-[#2C3D30] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#292D32] dark:text-[#EFF5EE] shadow-2xs">
                      {msg.image_url && (
                        <div className="rounded-lg overflow-hidden max-h-40 mb-1.5 border border-[#E5E7EB] dark:border-[#2C3D30]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={msg.image_url} alt="Crop leaf" className="w-full h-full object-cover" />
                        </div>
                      )}
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                      <span className="text-[10px] text-[#9CA3AF] dark:text-[#849686] block text-right mt-1">{msg.timestamp}</span>
                    </div>
                  </div>
                ) : (
                  /* Assistant Structured Answer Card */
                  <div className="bg-white dark:bg-[#17201A] border border-[#E2E6DF] dark:border-[#2C3D30] rounded-2xl p-4 sm:p-5 shadow-xs space-y-3.5">
                    
                    {/* Top Row: Tag & Audio Read Aloud */}
                    <div className="flex items-center justify-between gap-2 border-b border-[#E2E6DF] dark:border-[#2C3D30] pb-2.5">
                      <span className="text-[11px] font-semibold text-[#1E4D2B] dark:text-[#7AD692] bg-[#EDF4E9] dark:bg-[#1E3325] px-2.5 py-1 rounded-lg border border-[#4A7C59]/20 dark:border-[#2C3D30] flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-[#1E4D2B] dark:text-[#7AD692]" />
                        <span>
                          {msg.structured?.is_live_ai ? 'Live Agricultural Advisory' : 'ICAR Agronomic Knowledge Base'}
                        </span>
                      </span>

                      <button
                        type="button"
                        onClick={() => speakText(
                          `${msg.structured?.interpreted_problem || msg.text}. ${msg.structured?.practical_next_steps?.join('. ') || ''}`,
                          msg.id
                        )}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E4D2B] dark:text-[#7AD692] hover:text-[#163A20] dark:hover:text-[#8CE0A0] px-2.5 py-1.5 rounded-lg hover:bg-[#EDF4E9] dark:hover:bg-[#1E3325] transition-colors min-h-[36px]"
                        title="Listen to advice"
                      >
                        <Volume2 className={`w-3.5 h-3.5 ${isSpeaking === msg.id ? 'animate-pulse text-[#1E4D2B] dark:text-[#7AD692]' : ''}`} />
                        <span>{isSpeaking === msg.id ? (language === 'hi' ? 'रोकें' : 'Stop') : (language === 'hi' ? 'सुनें' : 'Listen')}</span>
                      </button>
                    </div>

                    {!msg.structured ? (
                      <p className="text-sm text-[#1C221D] dark:text-[#EFF5EE] whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                    ) : (
                      <div className="space-y-3.5 text-xs sm:text-sm text-[#1C221D] dark:text-[#EFF5EE]">
                        
                        {/* Interpreted Problem */}
                        <div>
                          <h2 className="text-sm sm:text-base font-bold text-[#1C221D] dark:text-[#EFF5EE]">
                            {msg.structured.interpreted_problem}
                          </h2>
                        </div>

                        {/* Possible Causes */}
                        {msg.structured.possible_causes?.length > 0 && (
                          <div className="space-y-1">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5E665D] dark:text-[#AFC0B0]">
                              {language === 'hi' ? 'संभावित कारण:' : 'Possible Causes:'}
                            </h3>
                            <ul className="list-disc pl-4 text-xs text-[#1C221D] dark:text-[#EFF5EE] space-y-0.5">
                              {msg.structured.possible_causes.map((c, i) => (
                                <li key={i}>{c}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Field Checks */}
                        {msg.structured.recommended_checks?.length > 0 && (
                          <div className="p-3 rounded-xl bg-[#EDF4E9]/60 dark:bg-[#1E3325] border border-[#4A7C59]/20 dark:border-[#2C3D30] space-y-1">
                            <h3 className="text-xs font-semibold text-[#1E4D2B] dark:text-[#7AD692] flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#1E4D2B] dark:text-[#7AD692]" />
                              <span>{language === 'hi' ? 'खेत में जांच करें:' : 'Field Checks to Verify:'}</span>
                            </h3>
                            <ul className="list-disc pl-4 text-xs text-[#1C221D] dark:text-[#EFF5EE] space-y-0.5">
                              {msg.structured.recommended_checks.map((ck, i) => (
                                <li key={i}>{ck}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Practical Next Steps */}
                        {msg.structured.practical_next_steps?.length > 0 && (
                          <div className="space-y-1">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1E4D2B] dark:text-[#7AD692]">
                              {language === 'hi' ? 'तुरंत करने योग्य उपाय:' : 'Recommended Steps to Take:'}
                            </h3>
                            <ol className="list-decimal pl-4 text-xs text-[#1C221D] dark:text-[#EFF5EE] space-y-1">
                              {msg.structured.practical_next_steps.map((st, i) => (
                                <li key={i}>{st}</li>
                              ))}
                            </ol>
                          </div>
                        )}

                        {/* Preventive Measures */}
                        {msg.structured.preventive_measures?.length > 0 && (
                          <div className="space-y-1">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5E665D] dark:text-[#AFC0B0]">
                              {language === 'hi' ? 'भविष्य से बचाव:' : 'Preventive Cultural Practices:'}
                            </h3>
                            <ul className="list-disc pl-4 text-xs text-[#5E665D] dark:text-[#AFC0B0] space-y-0.5">
                              {msg.structured.preventive_measures.map((p, i) => (
                                <li key={i}>{p}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Follow-up question chips */}
                        {msg.structured.follow_up_questions && msg.structured.follow_up_questions.length > 0 && (
                          <div className="pt-2 border-t border-[#E2E6DF] dark:border-[#2C3D30] space-y-1.5">
                            <span className="text-[11px] font-medium text-[#5E665D] dark:text-[#AFC0B0] block">
                              {language === 'hi' ? 'संबंधित प्रश्न पूछें:' : 'Related Questions:'}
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
                                  className="text-left text-xs px-2.5 py-1.5 rounded-lg bg-[#F7F8F5] dark:bg-[#1E2A22] hover:bg-[#EDF4E9] dark:hover:bg-[#263C2C] text-[#1C221D] dark:text-[#EFF5EE] border border-[#E2E6DF] dark:border-[#2C3D30] transition-colors min-h-[36px]"
                                >
                                  {fq}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Calm Safety Disclaimer */}
                        <div className="bg-[#FFFBEB] dark:bg-amber-950/45 p-2.5 rounded-xl border border-[#FDE68A] dark:border-amber-700/50 text-[11px] text-[#92400E] dark:text-amber-100 flex items-start gap-1.5">
                          <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-[#B45309] dark:text-amber-400 mt-0.5" />
                          <span>{msg.structured.disclaimer}</span>
                        </div>

                      </div>
                    )}

                    <span className="text-[10px] text-[#9CA3AF] dark:text-[#849686] block mt-1">{msg.timestamp}</span>
                  </div>
                )}

              </div>
            ))}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="p-3 bg-white dark:bg-[#17201A] border border-[#E2E6DF] dark:border-[#2C3D30] rounded-2xl flex items-center gap-2 text-xs text-[#5E665D] dark:text-[#AFC0B0]">
                <RefreshCw className="w-4 h-4 text-[#1E4D2B] dark:text-[#7AD692] animate-spin" />
                <span>
                  {language === 'hi' ? 'सलाह तैयार की जा रही है...' : 'Preparing agricultural advice...'}
                </span>
              </div>
            )}

            <div ref={responseEndRef} />
          </div>
        </div>
      )}

    </div>
  );
}
