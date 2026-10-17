import { en } from './en';
import { hi } from './hi';
import { SupportedLanguage } from '@/types';

export const translations = {
  en,
  hi,
};

export function getDictionary(lang: SupportedLanguage = 'en') {
  return translations[lang] || translations.en;
}

export { en, hi };
