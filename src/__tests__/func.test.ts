import { setlang, t } from '../utils/func';

// We need to mock the dependencies that func.ts imports
jest.mock('../src/index', () => ({}));
jest.mock('boxen', () => jest.fn(() => ''));
jest.mock('../index', () => ({
  rl: { question: jest.fn() },
  translations: {
    en: {
      hello: 'Hello',
      menuText: 'Menu text',
      optionPrompt: 'Choose option',
      nosvr: 'No server found',
    },
    pt: {
      hello: 'Olá',
      menuText: 'Texto do menu',
      optionPrompt: 'Escolha opção',
      nosvr: 'Servidor não encontrado',
    },
  },
}));
jest.mock('gradient-string', () => {
  const fn = (colors: string[]) => (text: string) => text;
  fn.rainbow = (text: string) => text;
  return fn;
});
jest.mock('chalk', () => ({
  red: (text: string) => text,
  blue: (text: string) => text,
  green: (text: string) => text,
  yellow: (text: string) => text,
}));

describe('func module', () => {
  describe('setlang', () => {
    it('should set language to English', () => {
      setlang('en');
      expect(t('hello')).toBe('Hello');
    });

    it('should set language to Portuguese', () => {
      setlang('pt');
      expect(t('hello')).toBe('Olá');
    });

    it('should switch between languages', () => {
      setlang('en');
      expect(t('menuText')).toBe('Menu text');

      setlang('pt');
      expect(t('menuText')).toBe('Texto do menu');
    });
  });

  describe('t (translation function)', () => {
    it('should return the translated string for a known key', () => {
      setlang('en');
      expect(t('hello')).toBe('Hello');
    });

    it('should return the key itself when translation is not found', () => {
      setlang('en');
      expect(t('unknownKey')).toBe('unknownKey');
    });

    it('should return English translations when lang is "en"', () => {
      setlang('en');
      expect(t('optionPrompt')).toBe('Choose option');
      expect(t('nosvr')).toBe('No server found');
    });

    it('should return Portuguese translations when lang is "pt"', () => {
      setlang('pt');
      expect(t('optionPrompt')).toBe('Escolha opção');
      expect(t('nosvr')).toBe('Servidor não encontrado');
    });
  });
});
