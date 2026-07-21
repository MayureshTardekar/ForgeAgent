import { cn } from '@/lib/utils';

export function ForgeMark({ className }: { className?: string }) {
  return (
    <svg className={cn('h-4 w-4', className)} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.5 4.5h10.25v4H8.5V11h5.25v4H8.5v4.5h-4V4.5Z" fill="currentColor" />
      <path d="M15.75 13.25h3.75v6.25h-6.25v-3.75h2.5v-2.5Z" fill="currentColor" opacity=".72" />
    </svg>
  );
}
