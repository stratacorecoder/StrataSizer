import React, { useState } from 'react';

export interface NumericInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: string | number;
}

function clampValue(num: number, min?: number, max?: number): number {
  let result = num;
  if (min !== undefined && Number.isFinite(min)) {
    result = Math.max(min, result);
  }
  if (max !== undefined && Number.isFinite(max)) {
    result = Math.min(max, result);
  }
  return result;
}

export const NumericInput: React.FC<NumericInputProps> = ({
  value,
  onChange,
  min,
  max,
  step,
  onFocus,
  onBlur,
  ...rest
}) => {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState('');

  const displayValue = focused
    ? draft
    : Number.isFinite(value)
      ? String(value)
      : '0';

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setFocused(true);
    setDraft(Number.isFinite(value) ? String(value) : '');
    onFocus?.(e);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    // Allow empty, minus sign, or valid partial decimal/numeric input
    if (next !== '' && !/^-?\d*\.?\d*$/.test(next)) {
      return;
    }
    setDraft(next);

    if (next === '' || next === '-' || next === '.' || next === '-.') {
      return;
    }
    if (next.endsWith('.')) {
      const parsed = Number(next.slice(0, -1));
      if (Number.isFinite(parsed)) {
        onChange(clampValue(parsed, min, max));
      }
      return;
    }
    const parsed = Number(next);
    if (Number.isFinite(parsed)) {
      onChange(clampValue(parsed, min, max));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setFocused(false);
    const trimmed = draft.trim();
    if (trimmed === '' || trimmed === '-' || trimmed === '.' || trimmed === '-.') {
      onChange(clampValue(0, min, max));
    } else {
      const parsed = Number(trimmed);
      if (Number.isFinite(parsed)) {
        onChange(clampValue(parsed, min, max));
      }
    }
    onBlur?.(e);
  };

  return (
    <input
      {...rest}
      type="text"
      inputMode={step === '1' || step === 1 ? 'numeric' : 'decimal'}
      value={displayValue}
      onFocus={handleFocus}
      onChange={handleChange}
      onBlur={handleBlur}
    />
  );
};
