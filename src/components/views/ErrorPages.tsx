import React, { useState } from 'react';
import {
  ArrowLeft,
  Home,
  RefreshCw,
  Mail,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { ViewType } from '../../types';

interface NotFoundPageProps {
  onGoHome: () => void;
  onGoBack?: () => void;
  onNavigate?: (view: ViewType) => void;
  requestedPath?: string;
}

interface ServerErrorPageProps {
  onRetry?: () => void;
  onGoHome?: () => void;
  errorMessage?: string;
  onToast?: (msg: string) => void;
}

/* Bespoke Pitchers geometric artwork for 404 */
const NotFoundArtwork: React.FC = () => (
  <svg
    viewBox="0 0 360 180"
    className="w-full max-w-[340px] h-auto mx-auto select-none"
    aria-hidden="true"
  >
    {/* Subtle hairline frame grid */}
    <line x1="20" y1="90" x2="340" y2="90" className="stroke-neutral-200 dark:stroke-neutral-800" strokeWidth="1" strokeDasharray="4 4" />
    <line x1="180" y1="16" x2="180" y2="164" className="stroke-neutral-200 dark:stroke-neutral-800" strokeWidth="1" strokeDasharray="4 4" />

    {/* Outer geometric arc */}
    <circle
      cx="180"
      cy="90"
      r="68"
      fill="none"
      className="stroke-neutral-200 dark:stroke-neutral-800"
      strokeWidth="1.5"
    />

    {/* Left detached pitch card */}
    <g transform="rotate(-11 118 92)">
      <rect
        x="76"
        y="46"
        width="84"
        height="92"
        rx="14"
        className="fill-white dark:fill-[#1A1F28] stroke-neutral-200 dark:stroke-neutral-700"
        strokeWidth="1.5"
      />
      <rect x="92" y="64" width="38" height="6" rx="3" fill="#FFC928" />
      <rect x="92" y="79" width="52" height="5" rx="2.5" className="fill-neutral-200 dark:fill-neutral-700" />
      <rect x="92" y="91" width="44" height="5" rx="2.5" className="fill-neutral-200 dark:fill-neutral-700" />
      <rect x="92" y="103" width="30" height="5" rx="2.5" className="fill-neutral-100 dark:fill-neutral-800" />
    </g>

    {/* Right detached obsidian card */}
    <g transform="rotate(9 242 90)">
      <rect
        x="200"
        y="44"
        width="84"
        height="92"
        rx="14"
        className="fill-[#111216] dark:fill-[#FFC928]"
      />
      <circle cx="242" cy="79" r="14" fill="none" className="stroke-white/30 dark:stroke-neutral-950/25" strokeWidth="1.5" />
      <path
        d="M236 79 L248 79 M242 73 L242 85"
        className="stroke-[#FFC928] dark:stroke-[#111216]"
        strokeWidth="2"
        strokeLinecap="round"
        transform="rotate(45 242 79)"
      />
      <rect x="218" y="106" width="48" height="5" rx="2.5" className="fill-white/25 dark:fill-neutral-950/25" />
    </g>

    {/* Broken route dashed connector in center */}
    <path
      d="M164 90 Q180 68 196 90"
      fill="none"
      stroke="#FFC928"
      strokeWidth="2.5"
      strokeDasharray="4 4"
      strokeLinecap="round"
    />
    <circle cx="180" cy="79" r="5" className="fill-white dark:fill-[#12161D] stroke-neutral-900 dark:stroke-white" strokeWidth="2" />
  </svg>
);

/* Bespoke Pitchers geometric artwork for 500 */
const ServerErrorArtwork: React.FC = () => (
  <svg
    viewBox="0 0 360 180"
    className="w-full max-w-[340px] h-auto mx-auto select-none"
    aria-hidden="true"
  >
    {/* Subtle hairline frame */}
    <line x1="20" y1="90" x2="340" y2="90" className="stroke-neutral-200 dark:stroke-neutral-800" strokeWidth="1" strokeDasharray="4 4" />

    {/* Outer concentric ring */}
    <circle
      cx="180"
      cy="90"
      r="68"
      fill="none"
      className="stroke-neutral-200 dark:stroke-neutral-800"
      strokeWidth="1.5"
    />

    {/* Left half disk - dark */}
    <path
      d="M180 28 A62 62 0 0 0 180 152 Z"
      className="fill-[#111216] dark:fill-[#222834]"
      transform="translate(-5, -2)"
    />

    {/* Right half disk - yellow, slightly shifted to signify brief interruption */}
    <path
      d="M180 28 A62 62 0 0 1 180 152 Z"
      fill="#FFC928"
      transform="translate(5, 2)"
    />

    {/* Center architectural diamond */}
    <rect
      x="166"
      y="76"
      width="28"
      height="28"
      rx="6"
      transform="rotate(45 180 90)"
      className="fill-white dark:fill-[#12161D] stroke-neutral-900 dark:stroke-white"
      strokeWidth="2"
    />

    {/* Minimal exclamation glyph */}
    <line
      x1="180"
      y1="81"
      x2="180"
      y2="92"
      className="stroke-neutral-900 dark:stroke-white"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <circle cx="180" cy="98" r="1.6" className="fill-neutral-900 dark:fill-white" />
  </svg>
);

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  onGoHome,
  onGoBack,
  onNavigate,
  requestedPath,
}) => {
  const quickLinks: { label: string; view: ViewType }[] = [
    { label: 'Articles', view: 'articles' },
    { label: 'Jobs', view: 'jobs' },
    { label: 'Events', view: 'events' },
    { label: 'Groups', view: 'groups' },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full flex flex-col items-center justify-center px-4 sm:px-6 py-12">
      <div className="w-full max-w-xl bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-3xl p-8 sm:p-11 shadow-xs text-center space-y-6">
        {/* Brand mark */}
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-2 focus:outline-none cursor-pointer group mx-auto"
        >
          <span className="w-7 h-7 rounded-lg bg-[#FFC928] text-neutral-950 font-bold flex items-center justify-center text-xs font-serif">
            Pi
          </span>
          <span className="font-serif italic text-lg font-bold tracking-tight text-neutral-900 dark:text-white group-hover:opacity-80 transition-opacity">
            Pitchers.
          </span>
        </button>

        {/* Illustration */}
        <NotFoundArtwork />

        {/* Numeric Code & Copy */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 tabular-nums">
            Error 404 · Page not found
          </p>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-white tabular-nums leading-none">
            404
          </h1>
          <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white text-balance pt-1">
            This page isn’t in the deck
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-md mx-auto">
            The link you opened may have moved, been removed, or was mistyped.
            {requestedPath && (
              <span className="block mt-2 font-mono text-xs text-neutral-500 dark:text-neutral-400 break-all">
                {requestedPath}
              </span>
            )}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-center gap-3 flex-wrap pt-1">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </button>

          {onGoBack && (
            <button
              type="button"
              onClick={onGoBack}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200 font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Go Back</span>
            </button>
          )}
        </div>

        {/* Quick Destination Links */}
        {onNavigate && (
          <div className="pt-5 border-t border-slate-100 dark:border-neutral-800 flex items-center justify-center gap-x-4 gap-y-2 flex-wrap text-xs text-neutral-500 dark:text-neutral-400">
            <span className="text-neutral-400 dark:text-neutral-500">Explore:</span>
            {quickLinks.map((link, idx) => (
              <React.Fragment key={link.view}>
                <button
                  type="button"
                  onClick={() => onNavigate(link.view)}
                  className="font-semibold text-neutral-700 dark:text-neutral-300 hover:text-[#B87A00] dark:hover:text-[#FFC928] hover:underline transition-colors cursor-pointer whitespace-nowrap"
                >
                  {link.label}
                </button>
                {idx < quickLinks.length - 1 && (
                  <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">·</span>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const ServerErrorPage: React.FC<ServerErrorPageProps> = ({
  onRetry,
  onGoHome,
  errorMessage,
  onToast,
}) => {
  const [copiedSupport, setCopiedSupport] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    } else {
      window.location.reload();
    }
  };

  const handleGoHome = () => {
    if (onGoHome) {
      onGoHome();
    } else {
      window.location.href = '/';
    }
  };

  const handleCopySupport = () => {
    navigator.clipboard?.writeText('support@pitchers.com').catch(() => {});
    setCopiedSupport(true);
    onToast?.('Copied support@pitchers.com');
    setTimeout(() => setCopiedSupport(false), 2000);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full flex flex-col items-center justify-center px-4 sm:px-6 py-12 bg-[#F7F7F5] dark:bg-[#0B0C0F]">
      <div className="w-full max-w-xl bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-3xl p-8 sm:p-11 shadow-xs text-center space-y-6">
        {/* Brand mark */}
        <button
          type="button"
          onClick={handleGoHome}
          className="inline-flex items-center gap-2 focus:outline-none cursor-pointer group mx-auto"
        >
          <span className="w-7 h-7 rounded-lg bg-[#FFC928] text-neutral-950 font-bold flex items-center justify-center text-xs font-serif">
            Pi
          </span>
          <span className="font-serif italic text-lg font-bold tracking-tight text-neutral-900 dark:text-white group-hover:opacity-80 transition-opacity">
            Pitchers.
          </span>
        </button>

        {/* Illustration */}
        <ServerErrorArtwork />

        {/* Numeric Code & Copy */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 tabular-nums">
            Error 500 · Server error
          </p>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-white tabular-nums leading-none">
            500
          </h1>
          <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white text-balance pt-1">
            Something went wrong on our end
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-md mx-auto">
            We hit an unexpected issue while loading this page. Your saved posts and account data are safe — please try again in a moment.
          </p>
        </div>

        {/* Optional Collapsible Runtime Error Details (shown only for real errors) */}
        {errorMessage && (
          <div className="text-left max-w-md mx-auto">
            <button
              type="button"
              onClick={() => setShowDetails((prev) => !prev)}
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-900/70 border border-slate-200/80 dark:border-neutral-800 text-xs font-semibold text-neutral-600 dark:text-neutral-300 cursor-pointer"
            >
              <span>Error details</span>
              {showDetails ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
            {showDetails && (
              <pre className="mt-2 p-3 rounded-xl bg-neutral-950 text-amber-200 text-[11px] font-mono overflow-x-auto whitespace-pre-wrap break-words leading-relaxed">
                {errorMessage}
              </pre>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-center gap-3 flex-wrap pt-1">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Try Again</span>
          </button>

          <button
            type="button"
            onClick={handleGoHome}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-200 font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
        </div>

        {/* Support line */}
        <div className="pt-5 border-t border-slate-100 dark:border-neutral-800 flex items-center justify-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
          <span>Still seeing this?</span>
          <button
            type="button"
            onClick={handleCopySupport}
            className="inline-flex items-center gap-1.5 font-semibold text-neutral-800 dark:text-neutral-200 hover:text-[#B87A00] dark:hover:text-[#FFC928] hover:underline transition-colors cursor-pointer whitespace-nowrap"
          >
            {copiedSupport ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span>Copied support@pitchers.com</span>
              </>
            ) : (
              <>
                <Mail className="w-3.5 h-3.5" />
                <span>support@pitchers.com</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
