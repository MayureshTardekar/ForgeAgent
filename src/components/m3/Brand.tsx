import { Link } from 'react-router-dom';
import { ForgeMark } from '@/components/forge/ForgeMark';
import { cn } from '@/lib/utils';

type BrandProps = {
  to?: string | null;
  meta?: string;
  markVariant?: 'filled' | 'tonal' | 'on-primary';
  className?: string;
  onClick?: () => void;
};

export function Brand({
  to = '/dashboard',
  meta,
  markVariant = 'filled',
  className,
  onClick,
}: BrandProps) {
  const markClass =
    markVariant === 'on-primary'
      ? 'md-brand-mark md-brand-mark--on-brand'
      : 'md-brand-mark';

  const content = (
    <>
      <span className={markClass}>
        <ForgeMark className="h-[18px] w-[18px]" />
      </span>
      <span className="md-brand-text">
        <span className="md-brand-name" aria-label="ForgeAgent">
          <strong>Forge</strong>Agent
        </span>
        {meta ? <span className="md-brand-meta">{meta}</span> : null}
      </span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={cn('md-brand', className)} onClick={onClick}>
        {content}
      </Link>
    );
  }

  return <span className={cn('md-brand', className)}>{content}</span>;
}
