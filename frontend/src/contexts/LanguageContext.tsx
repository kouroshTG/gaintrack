import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import {
  translations,
  type Language,
  type TranslationKey,
} from '../constants/translations';

const LANGUAGE_STORAGE_KEY = '@gaintrack/language';

interface LanguageContextType {
  language: Language;
  isRTL: boolean;
  direction: 'rtl' | 'ltr';
  textAlign: 'right' | 'left';
  isReady: boolean;
  t: (key: TranslationKey) => string;
  setLanguage: (language: Language) => Promise<void>;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

interface LanguageProviderProps {
  children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguageState] = useState<Language>('fa');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadLanguage() {
      try {
        const savedLanguage = await AsyncStorage.getItem(
          LANGUAGE_STORAGE_KEY,
        );

        if (!isMounted) return;

        if (savedLanguage === 'fa' || savedLanguage === 'en') {
          setLanguageState(savedLanguage);
        } else {
          const deviceLanguage = getLocales()[0]?.languageCode;

          setLanguageState(deviceLanguage === 'fa' ? 'fa' : 'en');
        }
      } catch {
        if (isMounted) {
          setLanguageState('fa');
        }
      } finally {
        if (isMounted) {
          setIsReady(true);
        }
      }
    }

    loadLanguage();

    return () => {
      isMounted = false;
    };
  }, []);

  const setLanguage = useCallback(async (nextLanguage: Language) => {
    setLanguageState(nextLanguage);

    try {
      await AsyncStorage.setItem(
        LANGUAGE_STORAGE_KEY,
        nextLanguage,
      );
    } catch (error) {
      console.error('Failed to save language:', error);
    }
  }, []);

  const isRTL = language === 'fa';

  const t = useCallback(
    (key: TranslationKey) => translations[language][key],
    [language],
  );

  const value = useMemo(
    () => ({
      language,
      isRTL,
      direction: isRTL ? 'rtl' as const : 'ltr' as const,
      textAlign: isRTL ? 'right' as const : 'left' as const,
      isReady,
      t,
      setLanguage,
    }),
    [language, isRTL, isReady, t, setLanguage],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error(
      'useLanguage must be used inside LanguageProvider',
    );
  }

  return context;
}
