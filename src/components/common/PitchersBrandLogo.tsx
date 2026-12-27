import React from 'react';

interface PitchersBrandLogoProps {
  className?: string;
}

export const PitchersBrandLogo: React.FC<PitchersBrandLogoProps> = ({ className = '' }) => {
  const imageClassName =
    'absolute top-1/2 -translate-y-[51.2%] -left-[16px] sm:-left-[18px] w-[132px] h-[132px] sm:w-[152px] sm:h-[152px] max-w-none object-contain select-none pointer-events-none';

  return (
    <div
      className={`relative w-[104px] sm:w-[118px] h-[30px] sm:h-[34px] overflow-hidden shrink-0 ${className}`}
    >
      {/* Light mode logo (dark text) */}
      <img
        src="/assets/aistudio/Logo__2__3fafeb9d.png"
        alt="Pitchers"
        className={`${imageClassName} block dark:hidden`}
      />
      {/* Dark mode logo (white text) */}
      <img
        src="/assets/aistudio/Logo_d9d68103.png"
        alt="Pitchers"
        className={`${imageClassName} hidden dark:block`}
      />
    </div>
  );
};
