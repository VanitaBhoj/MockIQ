'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type RecognitionEvent = Event & { resultIndex: number; results: ArrayLike<{ 0: { transcript: string } }> };
type RecognitionErrorEvent = Event & { error: string };
type Recognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type RecognitionConstructor = new () => Recognition;
type SpeechWindow = Window & {
  SpeechRecognition?: RecognitionConstructor;
  webkitSpeechRecognition?: RecognitionConstructor;
};

export function useWebSpeech(onTranscript: (transcript: string) => void) {
  const recognitionRef = useRef<Recognition | null>(null);
  const [recognitionSupported, setRecognitionSupported] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [recognitionError, setRecognitionError] = useState<string | null>(null);

  useEffect(() => {
    const speechWindow = window as SpeechWindow;
    const RecognitionApi = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    setRecognitionSupported(Boolean(RecognitionApi));
    if (!RecognitionApi) return;

    const recognition = new RecognitionApi();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = navigator.language || 'en-US';
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .slice(event.resultIndex)
        .map((result) => result[0].transcript)
        .join(' ')
        .trim();
      if (transcript) onTranscript(transcript);
    };
    recognition.onerror = (event) => {
      setRecognitionError(event.error === 'not-allowed' ? 'Microphone permission was denied.' : 'Voice input stopped unexpectedly.');
      setIsListening(false);
    };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    return () => {
      try {
        recognition.stop();
      } catch {
        // Some implementations throw when stopping an idle recognizer.
      }
      recognitionRef.current = null;
    };
  }, [onTranscript]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current || isListening) return;
    window.speechSynthesis?.cancel();
    setRecognitionError(null);
    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch {
      setRecognitionError('Unable to start voice input. Please try again.');
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const speak = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = navigator.language || 'en-US';
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  }, []);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  return { recognitionSupported, isListening, recognitionError, startListening, stopListening, speak };
}
