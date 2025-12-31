import { useState, useCallback, useEffect } from 'react';
import { geminiService } from '../services/gemini';
import type { OBDData } from '../types/bluetooth';

export function useGemini() {
  const [apiKey, setApiKey] = useState<string>('');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('gemini_api_key');
    if (saved) {
      setApiKey(saved);
      geminiService.initialize(saved);
      setIsInitialized(true);
    }
  }, []);

  const initialize = useCallback((key: string) => {
    geminiService.initialize(key);
    localStorage.setItem('gemini_api_key', key);
    setApiKey(key);
    setIsInitialized(true);
  }, []);

  const chat = useCallback(async (
    message: string,
    context?: { obdData?: OBDData; dtcs?: string[] }
  ) => {
    return await geminiService.chat(message, context);
  }, []);

  const evaluateDeal = useCallback(async (params: {
    year: number;
    make: string;
    model: string;
    mileage: number;
    askingPrice: number;
    obdData?: OBDData;
    dtcs?: string[];
  }) => {
    return await geminiService.evaluateDeal(params);
  }, []);

  const explainDTC = useCallback(async (code: string) => {
    return await geminiService.explainDTC(code);
  }, []);

  return {
    apiKey,
    isInitialized,
    initialize,
    chat,
    evaluateDeal,
    explainDTC,
  };
}
