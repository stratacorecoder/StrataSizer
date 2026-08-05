import React, { useEffect, useState, useRef } from 'react';

interface ScrambleInProps {
  text: string;
  delay?: number;
  triggered: boolean;
  className?: string;
}

const CHAR_SET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+~|}{[]:;?><';

export const ScrambleIn: React.FC<ScrambleInProps> = ({
  text,
  delay = 0,
  triggered,
  className = '',
}) => {
  const [displayedText, setDisplayedText] = useState<string>('');
  const [isStarted, setIsStarted] = useState<boolean>(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!triggered) {
      setDisplayedText('');
      setIsStarted(false);
      return;
    }

    timerRef.current = setTimeout(() => {
      setIsStarted(true);
      let revealIndex = 0;

      intervalRef.current = setInterval(() => {
        revealIndex += 0.5;

        if (revealIndex >= text.length) {
          setDisplayedText(text);
          if (intervalRef.current) clearInterval(intervalRef.current);
          return;
        }

        let result = '';
        const currentFloor = Math.floor(revealIndex);

        for (let i = 0; i < text.length; i++) {
          if (text[i] === ' ') {
            result += ' ';
          } else if (i < currentFloor) {
            result += text[i];
          } else if (i >= currentFloor && i < currentFloor + 3) {
            const randomChar = CHAR_SET[Math.floor(Math.random() * CHAR_SET.length)];
            result += randomChar;
          } else {
            // Characters beyond reveal cursor + 3 are empty
            break;
          }
        }
        setDisplayedText(result);
      }, 25);
    }, delay);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [text, delay, triggered]);

  if (!triggered || !isStarted) {
    return <span className={className}>&nbsp;</span>;
  }

  return <span className={className}>{displayedText || '&nbsp;'}</span>;
};

export default ScrambleIn;
