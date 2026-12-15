const VALID_KZ_OPERATOR_PREFIXES = new Set([
  '700',
  '701',
  '702',
  '705',
  '706',
  '707',
  '708',
  '747',
  '771',
  '775',
  '776',
  '777',
  '778',
]);

export const extractKzDigits = (raw: string): string => {
  let digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('8')) {
    digits = '7' + digits.slice(1);
  } else if (!digits.startsWith('7')) {
    digits = '7' + digits;
  }
  return digits.slice(0, 11);
};

export const formatKzPhone = (raw: string): string => {
  const digits = extractKzDigits(raw);
  if (!digits) return '';
  if (digits.length <= 1) return '+7';
  const p1 = digits.slice(1, 4);
  const p2 = digits.slice(4, 7);
  const p3 = digits.slice(7, 9);
  const p4 = digits.slice(9, 11);

  let out = `+7 (${p1}`;
  if (digits.length >= 4) out += ')';
  if (p2) out += ` ${p2}`;
  if (p3) out += `-${p3}`;
  if (p4) out += `-${p4}`;
  return out;
};

export const validateKzPhone = (
  input: string
): { valid: boolean; digits: string; formatted: string; error?: string } => {
  const digits = extractKzDigits(input);
  const formatted = formatKzPhone(digits);

  if (digits.length !== 11) {
    return {
      valid: false,
      digits,
      formatted,
      error: 'Введите полный номер телефона из 11 цифр (+7 7XX XXX-XX-XX)',
    };
  }

  const operatorCode = digits.slice(1, 4);
  if (!VALID_KZ_OPERATOR_PREFIXES.has(operatorCode)) {
    return {
      valid: false,
      digits,
      formatted,
      error: `Некорректный код оператора Казахстана (${operatorCode}). Используйте 700, 701, 702, 705, 707, 708, 747, 771, 775, 776, 777, 778.`,
    };
  }

  const subscriber = digits.slice(4);
  if (/^(\d)\1{6}$/.test(subscriber) || subscriber === '1234567' || subscriber === '0000000') {
    return {
      valid: false,
      digits,
      formatted,
      error: 'Укажите настоящий действующий номер телефона',
    };
  }

  return { valid: true, digits, formatted };
};
