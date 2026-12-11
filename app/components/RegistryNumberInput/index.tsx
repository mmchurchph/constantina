'use client';

import { ChangeEvent, ClipboardEvent, KeyboardEvent, Ref, useRef } from 'react';

import styles from './RegistryNumberInput.module.scss';

interface RegistryNumberInputProps {
  autoFocus?: boolean;
  className?: string;
  /** Receives "YYYY-N", a partial value, or '' when both inputs are empty. */
  onChange: (value: string) => void;
  /** Points to the year input. */
  ref?: Ref<HTMLInputElement>;
  value: string;
}

const MAX_NUMBER_LENGTH = 7;

const getDigits = (value: string) => value.replace(/\D/g, '');

const joinParts = (year: string, number: string) =>
  year || number ? `${year}-${number}` : '';

/** A registry number split into a year input and a number input. */
export const RegistryNumberInput = ({
  autoFocus,
  className,
  onChange,
  ref,
  value,
}: RegistryNumberInputProps) => {
  const numberRef = useRef<HTMLInputElement>(null);

  const [year = '', number = ''] = value.split('-');

  const updateYear = (e: ChangeEvent<HTMLInputElement>) => {
    const newYear = getDigits(e.target.value).slice(0, 4);

    onChange(joinParts(newYear, number));

    if (newYear.length === 4) numberRef.current?.focus();
  };

  const updateNumber = (e: ChangeEvent<HTMLInputElement>) => {
    onChange(joinParts(year, getDigits(e.target.value)));
  };

  const handleYearKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== '-') return;

    e.preventDefault();
    numberRef.current?.focus();
  };

  // A pasted full registry number fills both inputs
  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const match = e.clipboardData
      .getData('text')
      .trim()
      .match(/^(\d{4})-(\d+)$/);

    if (!match) return;

    e.preventDefault();

    // Ignored rather than cut short, which would give a different number
    if (match[2].length > MAX_NUMBER_LENGTH) return;

    onChange(joinParts(match[1], match[2]));
  };

  return (
    <div
      className={[styles.registryNumber, className].filter(Boolean).join(' ')}>
      <input
        ref={ref}
        className={styles.year}
        type="text"
        inputMode="numeric"
        placeholder="YYYY"
        aria-label="Registry year"
        autoFocus={autoFocus}
        value={year}
        onChange={updateYear}
        onKeyDown={handleYearKeyDown}
        onPaste={handlePaste}
      />
      <span>-</span>
      <input
        ref={numberRef}
        className={styles.number}
        type="text"
        inputMode="numeric"
        placeholder="XXXXX"
        aria-label="Registry number"
        maxLength={MAX_NUMBER_LENGTH}
        value={number}
        onChange={updateNumber}
        onPaste={handlePaste}
      />
    </div>
  );
};
