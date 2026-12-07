'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, AlertCircle } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void;
  className?: string;
  disabled?: boolean;
  showLabel?: boolean;
}

export function VoiceInputButton({ 
  onTranscript, 
  className = "", 
  disabled = false,
  showLabel = true 
}: VoiceInputButtonProps) {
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
          setErrorMessage("Could not capture speech. Please speak closer or type your query.");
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
        aria-label={isListening ? "Stop voice recording" : "Start voice input"}
        className={`relative inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] min-h-[44px] ${
          isListening 
            ? "bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-200 border border-red-300 dark:border-red-800/60 animate-pulse" 
            : "bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] hover:bg-[#EDF4E9]/60 dark:hover:bg-[#263C2C] border border-[#E2E6DF] dark:border-[#2C3D30]"
        } ${className} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        {isListening ? (
          <MicOff className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
        ) : (
          <Mic className="w-4 h-4 text-[#1E4D2B] dark:text-[#7AD692] shrink-0" />
        )}
        {showLabel && (
          <span>
            {isListening 
              ? (language === 'hi' ? 'सुन रहे हैं...' : 'Listening...') 
              : (language === 'hi' ? 'बोलकर पूछें' : 'Voice')}
          </span>
        )}
      </button>

      {errorMessage && (
        <div 
          role="alert" 
          className="absolute bottom-full mb-2 left-0 z-30 w-64 p-2 bg-red-50 dark:bg-red-950 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800/60 rounded-lg text-xs shadow-md flex items-start gap-1.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
