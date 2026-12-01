import { useCallback, useEffect, useRef, useState } from 'react';

// Tipos mínimos de la Web Speech API (no vienen en lib.dom de TypeScript)
interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionErrorEventLike {
  error: string;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

const ERROR_MESSAGES: Record<string, string> = {
  'not-allowed': 'Permite el acceso al micrófono para buscar por voz.',
  'service-not-allowed': 'Permite el acceso al micrófono para buscar por voz.',
  'audio-capture': 'No encontramos un micrófono en tu dispositivo.',
  network: 'No pudimos conectar con el reconocimiento de voz. Intenta de nuevo.',
  'no-speech': 'No te escuchamos. Toca el micrófono e intenta de nuevo.',
};

interface Options {
  /** Texto parcial mientras el usuario habla. */
  onInterim: (text: string) => void;
  /** Texto final reconocido. */
  onFinal: (text: string) => void;
  lang?: string;
}

/**
 * Búsqueda por voz con la Web Speech API.
 * `supported` es false en el servidor y en navegadores sin soporte (p. ej. Firefox).
 */
export function useVoiceSearch({ onInterim, onFinal, lang = 'es-CO' }: Options) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const callbacksRef = useRef({ onInterim, onFinal });
  callbacksRef.current = { onInterim, onFinal };

  // Detectar soporte solo en el cliente, para no romper la hidratación
  useEffect(() => {
    setSupported(getRecognitionCtor() !== null);
    return () => recognitionRef.current?.abort();
  }, []);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;
    recognitionRef.current?.abort();

    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    let finalText = '';
    recognition.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i];
        if (result.isFinal) finalText += result[0].transcript;
        else interim += result[0].transcript;
      }
      callbacksRef.current.onInterim((finalText + interim).trim());
    };
    recognition.onerror = (e) => {
      if (e.error === 'aborted') return;
      setError(ERROR_MESSAGES[e.error] || 'No pudimos usar el micrófono. Intenta de nuevo.');
    };
    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
      const text = finalText.trim();
      if (text) callbacksRef.current.onFinal(text);
    };

    recognitionRef.current = recognition;
    setError(null);
    setListening(true);
    try {
      recognition.start();
    } catch {
      setListening(false);
      setError('No pudimos usar el micrófono. Intenta de nuevo.');
    }
  }, [lang]);

  const toggle = useCallback(() => (listening ? stop() : start()), [listening, start, stop]);

  return { supported, listening, error, toggle };
}
