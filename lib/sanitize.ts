export function sanitizeInput(input: string, maxLength: number = 500): string {
  if (!input) return '';
  const noHtml = input.replace(/<[^>]*>/g, '');
  const trimmed = noHtml.trim();
  if (trimmed.length > maxLength) {
    return trimmed.substring(0, maxLength);
  }
  return trimmed;
}

export function validateCsvFile(file: { size: number; type: string; name: string }): { valid: boolean; error?: string } {
  const MAX_SIZE = 2 * 1024 * 1024; // 2MB
  if (file.size > MAX_SIZE) {
    return { valid: false, error: 'File too large. Max size is 2MB.' };
  }

  if (file.type !== 'text/csv' && !file.name.toLowerCase().endsWith('.csv')) {
    return { valid: false, error: 'Only .csv files are accepted.' };
  }

  return { valid: true };
}

export function isNonEmpty(str: string): boolean {
  return str !== undefined && str !== null && str.trim().length > 0;
}

export function detectLanguage(text: string): string {
  if (!text || text.trim().length === 0) {
    return 'en';
  }

  // Arabic Unicode range
  if (/[\u0600-\u06FF]/.test(text)) {
    return 'ar';
  }

  const lower = text.toLowerCase();

  // Spanish - check for inverted punctuation and common words
  if (/[¿¡ñ]/.test(text) || /\b(dónde|está|cómo|hola|gracias|estadio|salida)\b/.test(lower)) {
    return 'es';
  }

  // French
  if (/\b(où|sont|les|toilettes|bonjour|merci|est-ce)\b/.test(lower) || /[àâêëîïôûùüçœæ]/.test(text)) {
    return 'fr';
  }

  // Portuguese
  if (/\b(onde|fica|banheiro|você|olá|obrigado)\b/.test(lower) || /[ãõ]/.test(text)) {
    return 'pt';
  }

  // Default to English for everything else (including unsupported languages)
  return 'en';
}
