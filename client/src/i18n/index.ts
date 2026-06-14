import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import arTranslations from './locales/ar.json';
import enTranslations from './locales/en.json';
import urTranslations from './locales/ur.json';

// RTL languages
export const rtlLanguages = ['ar', 'ur'];

// Language names for display
export const languageNames: Record<string, string> = {
    ar: 'العربية',
    en: 'English',
    ur: 'اردو'
};

// Check if current language is RTL
export const isRTL = (lang: string): boolean => rtlLanguages.includes(lang);

// Get stored language preference
const getStoredLanguage = (): string => {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('driverLanguage') || 'ar';
    }
    return 'ar';
};

// Initialize i18n
i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: {
            ar: { translation: arTranslations },
            en: { translation: enTranslations },
            ur: { translation: urTranslations }
        },
        lng: getStoredLanguage(),
        fallbackLng: 'ar',
        interpolation: {
            escapeValue: false
        },
        detection: {
            order: ['localStorage', 'navigator'],
            lookupLocalStorage: 'driverLanguage',
            caches: ['localStorage']
        }
    });

// Function to change language and apply RTL
export const changeLanguage = (lang: string): void => {
    i18n.changeLanguage(lang);
    localStorage.setItem('driverLanguage', lang);

    // Apply RTL/LTR direction
    if (typeof document !== 'undefined') {
        document.documentElement.dir = isRTL(lang) ? 'rtl' : 'ltr';
        document.documentElement.lang = lang;
    }
};

// Apply initial direction
if (typeof document !== 'undefined') {
    const currentLang = i18n.language || 'ar';
    document.documentElement.dir = isRTL(currentLang) ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLang;
}

export default i18n;
