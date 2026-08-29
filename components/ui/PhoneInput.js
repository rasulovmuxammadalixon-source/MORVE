'use client';

function formatDigits(digits) {
  // digits — строка максимум из 9 цифр: XX XXX XX XX -> (XX) XXX-XX-XX
  let out = '';
  if (digits.length > 0) out += '(' + digits.slice(0, 2);
  if (digits.length >= 2) out += ') ';
  if (digits.length > 2) out += digits.slice(2, 5);
  if (digits.length > 5) out += '-' + digits.slice(5, 7);
  if (digits.length > 7) out += '-' + digits.slice(7, 9);
  return out;
}

export function digitsFromPhone(phone) {
  // Убираем всё, кроме цифр, и код страны 998, если он есть
  const onlyDigits = (phone || '').replace(/\D/g, '');
  return onlyDigits.startsWith('998') ? onlyDigits.slice(3, 12) : onlyDigits.slice(0, 9);
}

export function PhoneInput({ value, onChange, className = '', placeholder = '(90) 123-00-00', required = true }) {
  const digits = digitsFromPhone(value);

  const handleChange = (e) => {
    const rawDigits = e.target.value.replace(/\D/g, '').slice(0, 9);
    onChange('+998' + rawDigits);
  };

  return (
    <div
      className={`flex items-center rounded-lg bg-[var(--muted)] border border-[var(--border)] focus-within:border-[var(--gold)] transition-colors ${className}`}
    >
      <span className="pl-4 pr-1 py-2.5 text-sm text-[var(--muted-foreground)] select-none shrink-0">
        +998
      </span>
      <input
        type="tel"
        inputMode="numeric"
        required={required}
        value={formatDigits(digits)}
        onChange={handleChange}
        placeholder={placeholder}
        className="flex-1 min-w-0 px-2 py-2.5 pr-4 bg-transparent text-sm focus:outline-none placeholder:text-[var(--muted-foreground)]"
      />
    </div>
  );
}
