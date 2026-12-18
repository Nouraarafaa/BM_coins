'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface RollingNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
  flashOnChange?: boolean;
}

/**
 * Displays tabular numbers with per-digit vertical rolling transitions
 * and an optional green/red flash when spot price updates.
 */
export const RollingNumber: React.FC<RollingNumberProps> = ({
  value,
  prefix = '$',
  suffix = '',
  decimals = 2,
  className = '',
  flashOnChange = true,
}) => {
  const prevRef = useRef<number>(value);
  const [flash, setFlash] = useState<'up' | 'down' | null>(null);

  useEffect(() => {
    if (!flashOnChange || prevRef.current === value) return;
    setFlash(value > prevRef.current ? 'up' : 'down');
    prevRef.current = value;
    const t = window.setTimeout(() => setFlash(null), 900);
    return () => window.clearTimeout(t);
  }, [value, flashOnChange]);

  const formatted = value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  const flashClass =
    flash === 'up'
      ? 'text-spot-up'
      : flash === 'down'
      ? 'text-spot-down'
      : '';

  return (
    <span
      className={`inline-flex items-baseline font-mono tabular-nums transition-colors duration-300 ${flashClass} ${className}`}
    >
      {prefix && <span>{prefix}</span>}
      {formatted.split('').map((char, idx) => {
        const isDigit = /\d/.test(char);
        if (!isDigit) {
          return (
            <span key={`sep-${idx}`} className="inline-block">
              {char}
            </span>
          );
        }
        return (
          <span
            key={`pos-${idx}`}
            className="relative inline-block h-[1.15em] overflow-hidden align-baseline"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={`${idx}-${char}`}
                initial={{ y: flash === 'down' ? '-100%' : '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                exit={{ y: flash === 'down' ? '100%' : '-100%', opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="inline-block leading-[1.15em]"
              >
                {char}
              </motion.span>
            </AnimatePresence>
          </span>
        );
      })}
      {suffix && <span className="ml-0.5">{suffix}</span>}
    </span>
  );
};

