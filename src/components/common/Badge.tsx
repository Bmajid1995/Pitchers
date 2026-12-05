import React from 'react';

export type BadgeVariant = 'accent' | 'neutral' | 'active' | 'dark' | 'outline' | 'subtle';
export type BadgeSize = 'xs' | 'sm' | 'md';

interface BadgeProps {
  count: number | string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
  pulse?: boolean;
  max?: number;
}

export const Badge: React.FC<BadgeProps> = ({
  count,
  variant = 'accent',
  size = 'sm',
  className = '',
  pulse = false,
  max = 99,
}) => {
  const numericCount = typeof count === 'number' ? count : parseInt(count, 10);
  const displayCount =
    !isNaN(numericCount) && numericCount > max ? `${max}+` : count;

  // Don't render badge if count is 0 and it's a numeric 0
  if (numericCount === 0 && typeof count === 'number') {
    return null;
  }

  const sizeClasses = {
    xs: 'text-[9.5px] px-1.5 py-0.2 min-w-[17px] h-[17px]',
    sm: 'text-[10.5px] px-1.5 py-0.5 min-w-[19px] h-[19px]',
    md: 'text-xs px-2 py-0.5 min-w-[22px] h-[22px]',
  }[size];

  const variantClasses = {
    // Pitchers signature warm yellow accent
    accent:
      'bg-[#FFC928] text-neutral-950 font-bold shadow-2xs dark:bg-[#FFC928] dark:text-neutral-950',
    // Clean neutral for secondary options
    neutral:
      'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-semibold border border-neutral-200/60 dark:border-neutral-700/60',
    // When active tab is selected
    active:
      'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white font-bold shadow-xs',
    // Strong dark pill
    dark:
      'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-950 font-bold',
    // Outline style
    outline:
      'bg-transparent text-neutral-600 dark:text-neutral-400 font-medium border border-neutral-300 dark:border-neutral-700',
    // Subtle translucent accent
    subtle:
      'bg-[#FFC928]/20 text-[#9E6E00] dark:text-[#FFC928] font-semibold border border-[#FFC928]/30',
  }[variant];

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full tabular-nums leading-none tracking-tight transition-transform duration-200 ${sizeClasses} ${variantClasses} ${className}`}
    >
      {pulse && (
        <span className="w-1.5 h-1.5 mr-1 rounded-full bg-amber-600 dark:bg-amber-400 animate-pulse" />
      )}
      <span>{displayCount}</span>
    </span>
  );
};
