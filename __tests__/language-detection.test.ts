import { detectLanguage } from '@/lib/sanitize';

describe('Language Detection', () => {
  it('test 1: "Where is the bathroom?" → "en"', () => {
    expect(detectLanguage('Where is the bathroom?')).toBe('en');
  });

  it('test 2: "¿Dónde está la salida?" → "es"', () => {
    expect(detectLanguage('¿Dónde está la salida?')).toBe('es');
  });

  it('test 3: "Où sont les toilettes?" → "fr"', () => {
    expect(detectLanguage('Où sont les toilettes?')).toBe('fr');
  });

  it('test 4: "أين المدخل الرئيسي؟" → "ar"', () => {
    expect(detectLanguage('أين المدخل الرئيسي؟')).toBe('ar');
  });

  it('test 5: "Onde fica o banheiro?" → "pt"', () => {
    expect(detectLanguage('Onde fica o banheiro?')).toBe('pt');
  });

  it('test 6: "" (empty) → "en" (default fallback)', () => {
    expect(detectLanguage('')).toBe('en');
  });

  it('test 7: "   " (whitespace only) → "en" (default)', () => {
    expect(detectLanguage('   ')).toBe('en');
  });

  it('test 8: "Hallo, wo ist der Ausgang?" → "en" (unsupported → default)', () => {
    expect(detectLanguage('Hallo, wo ist der Ausgang?')).toBe('en');
  });
});
