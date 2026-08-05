import { cn } from '@/lib/utils';

interface AnimatedTextProps {
  children: string;
  className?: string;
}

/** Hover text rolls up from below — parent must have `group`. */
export function AnimatedText({ children, className }: AnimatedTextProps) {
  return (
    <span
      className={cn(
        'relative inline-flex h-[1em] overflow-hidden leading-none',
        className
      )}
    >
      <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
        {children}
      </span>
      <span className="absolute inset-0 block translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0">
        {children}
      </span>
    </span>
  );
}

export default AnimatedText;
