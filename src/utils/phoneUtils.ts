const KZ_OPERATORS: Record<string, string> = {
  '700': 'Altel',
  '701': 'Activ / Kcell',
  '702': 'Activ / Kcell',
  '705': 'Beeline',
  '706': 'Izi',
  '707': 'Tele2',
  '708': 'Altel',
  '747': 'Tele2',
  '771': 'Beeline',
  '775': 'Activ / Kcell',
  '776': 'Beeline',
  '777': 'Beeline',
  '778': 'Activ / Kcell',
};

const FAKE_SUBSCRIBER_PATTERNS = new Set([
  '1234567',
  '2345678',
  '3456789',
  '0123456',
  '7654321',
  '6543210',
  '9876543',
  '8765432',
  '1231231',
  '1234321',
  '0000001',
  '1000000',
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

export interface PhoneValidationResult {
  valid: boolean;
  digits: string;
  formatted: string;
  operator?: string;
  error?: string;
}

export const validateKzPhone = (input: string): PhoneValidationResult => {
  const digits = extractKzDigits(input);
  const formatted = formatKzPhone(digits);

  if (digits.length !== 11) {
    return {
      valid: false,
      digits,
      formatted,
      error: 'Введите полный номер из 11 цифр: +7 (7XX) XXX-XX-XX',
    };
  }

  const prefix = digits.slice(1, 4);
  const operator = KZ_OPERATORS[prefix];
  if (!operator) {
    return {
      valid: false,
      digits,
      formatted,
      error: `Код (${prefix}) не принадлежит мобильным операторам Казахстана`,
    };
  }

  const subscriber = digits.slice(4); // 7 digits

  // 1. Reject all identical digits (0000000 .. 9999999) or known sequential fakes
  if (/^(\d)\1{6}$/.test(subscriber) || FAKE_SUBSCRIBER_PATTERNS.has(subscriber)) {
    return {
      valid: false,
      digits,
      formatted,
      error: 'Похоже на вымышленный номер. Укажите действующий телефон для связи',
    };
  }

  // 2. Reject alternating 2-digit spam like 1212121, 7070707, 2323232
  if (/^(\d)(\d)\1\2\1\2\1$/.test(subscriber)) {
    return {
      valid: false,
      digits,
      formatted,
      error: 'Похоже на ненастоящий номер. Проверьте правильность ввода',
    };
  }

  // 3. Reject low-entropy numbers where 6 out of 7 digits are identical (e.g. 555-55-51, 000-00-09)
  const freq: Record<string, number> = {};
  for (const ch of subscriber) {
    freq[ch] = (freq[ch] || 0) + 1;
    if (freq[ch] >= 6) {
      return {
        valid: false,
        digits,
        formatted,
        error: 'Слишком много повторяющихся цифр. Укажите реальный номер',
      };
    }
  }

  // 4. Reject subscriber numbers starting with 000 (unassigned block in KZ mobile numbering)
  if (subscriber.startsWith('000')) {
    return {
      valid: false,
      digits,
      formatted,
      error: 'Несуществующий диапазон номера. Проверьте введённые цифры',
    };
  }

  return {
    valid: true,
    digits,
    formatted,
    operator,
  };
};
