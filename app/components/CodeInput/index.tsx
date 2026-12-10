import { ChangeEvent, ClipboardEvent, KeyboardEvent, useRef } from 'react';

import styles from './CodeInput.module.scss';

const CODE_LENGTH = 5;

/** Characters an admin code can contain. */
const INVALID_CHARACTERS = /[^2-9A-Z]/g;

interface CodeInputProps {
  value: string;
  disabled?: boolean;
  readOnly?: boolean;
  onChange: (value: string) => void;
}

/**
 * An OTP-style input with one box per character of the admin code. It moves
 * focus as you type, supports backspace, arrow keys and pasting a whole code.
 */
export const CodeInput = ({
  value,
  disabled,
  readOnly,
  onChange,
}: CodeInputProps) => {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const focusBox = (index: number) => {
    const box = inputs.current[Math.min(Math.max(index, 0), CODE_LENGTH - 1)];

    box?.focus();
    box?.select();
  };

  const sanitize = (text: string) =>
    text.toUpperCase().replace(INVALID_CHARACTERS, '');

  // Overwrites the characters from `index` and keeps the ones after them. An
  // index past the end of the code is moved back to it to avoid gaps.
  const insert = (index: number, text: string) => {
    const characters = sanitize(text);

    if (!characters) return;

    const start = Math.min(index, value.length);
    const end = start + characters.length;
    const next = (value.slice(0, start) + characters + value.slice(end)).slice(
      0,
      CODE_LENGTH,
    );

    onChange(next);
    focusBox(end);
  };

  const handleChange = (index: number, evt: ChangeEvent<HTMLInputElement>) => {
    const text = evt.target.value;

    // An emptied box is handled by keydown; this covers typing and autofill
    if (text) insert(index, text);
  };

  const handleKeyDown = (
    index: number,
    evt: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (evt.key === 'Backspace') {
      evt.preventDefault();

      const target = value[index] ? index : index - 1;

      if (target < 0) return;

      onChange(value.slice(0, target));
      focusBox(target);
      return;
    }

    if (evt.key === 'ArrowLeft') {
      evt.preventDefault();
      focusBox(index - 1);
      return;
    }

    if (evt.key === 'ArrowRight') {
      evt.preventDefault();
      focusBox(Math.min(index + 1, value.length));
    }
  };

  const handlePaste = (
    index: number,
    evt: ClipboardEvent<HTMLInputElement>,
  ) => {
    evt.preventDefault();
    insert(index, evt.clipboardData.getData('text'));
  };

  return (
    <div className={styles.codeInput} role="group" aria-label="Admin code">
      {Array.from({ length: CODE_LENGTH }, (_, index) => (
        <input
          key={index}
          ref={element => {
            inputs.current[index] = element;
          }}
          type="text"
          inputMode="text"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          autoCapitalize="characters"
          autoFocus={index === 0}
          aria-label={`Character ${index + 1}`}
          disabled={disabled}
          readOnly={readOnly}
          value={value[index] ?? ''}
          onFocus={evt => evt.target.select()}
          onChange={evt => handleChange(index, evt)}
          onKeyDown={evt => handleKeyDown(index, evt)}
          onPaste={evt => handlePaste(index, evt)}
        />
      ))}
    </div>
  );
};
