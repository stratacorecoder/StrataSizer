import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { AnimatedText } from './AnimatedText';

type ButtonSize = 'sm';

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  size?: ButtonSize;
  href?: string;
  children: string;
}

const sizeClass: Record<ButtonSize, string> = {
  sm: 'h-8 px-4 text-sm',
};

export function PrimaryButton({
  size = 'sm',
  href,
  children,
  className,
  type = 'button',
  ...props
}: PrimaryButtonProps) {
  const classes = cn(
    'group inline-flex items-center justify-center rounded-full font-inter leading-none',
    'bg-white/80 hover:bg-white text-black cursor-pointer transition-colors',
    sizeClass[size],
    className
  );

  if (href) {
    return (
      <a href={href} className={classes}>
        <AnimatedText>{children}</AnimatedText>
      </a>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      <AnimatedText>{children}</AnimatedText>
    </button>
  );
}

export default PrimaryButton;
