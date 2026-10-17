'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, AlertCircle } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void;
  className?: string;
  disabled?: boolean;
}

export function VoiceInputButton({ onTranscript, className = "", disabled = false }: VoiceInputButtonProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const { language, t } = useLanguage();

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
    }
  }, []);

  const toggleListening = () => {
    if (!isSupported) {
      setErrorMessage(t.assistant.voice_not_supported);
      setTimeout(() => setErrorMessage(null), 4000);
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;

      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';

      recognition.onstart = () => {
        setIsListening(true);
        setErrorMessage(null);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          onTranscript(transcript);
        }
        setIsListening(false);
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setErrorMessage("Microphone access denied. Please allow microphone permissions.");
        } else {
          setErrorMessage("Could not capture speech. Please try speaking closer or type your query.");
        }
        setTimeout(() => setErrorMessage(null), 5000);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err: any) {
      console.error("Speech recognition startup error:", err);
      setIsListening(false);
      setErrorMessage("Voice input failed to start. Please type instead.");
      setTimeout(() => setErrorMessage(null), 4000);
    }
  };

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={toggleListening}
        disabled={disabled}
        aria-label={isListening ? "Stop voice recording" : "Start speaking question"}
        className={`relative inline-flex items-center justify-center p-2.5 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
          isListening 
            ? "bg-red-600 text-white animate-pulse shadow-md" 
            : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
        } ${className} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        {isListening ? (
          <MicOff className="w-5 h-5 shrink-0" />
        ) : (
          <Mic className="w-5 h-5 shrink-0" />
        )}
      </button>

      {isListening && (
        <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-neutral-900 text-white text-xs px-2 py-0.5 rounded whitespace-nowrap shadow-sm pointer-events-none">
          {t.assistant.listening}
        </span>
      )}

      {errorMessage && (
        <div 
          role="alert" 
          className="absolute bottom-full mb-2 left-0 z-20 w-64 p-2 bg-red-50 text-red-800 border border-red-200 rounded text-xs shadow-md flex items-start gap-1.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
