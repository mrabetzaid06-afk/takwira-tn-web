import { useState } from 'react';
import { Shield } from 'lucide-react';

interface PitchImageProps {
  src?: string;
  alt: string;
  className?: string;
  label?: string;
}

export function PitchImage({ src, alt, className = '', label }: PitchImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#0B2E1E] via-[#0E5A36] to-[#081D13] flex flex-col items-center justify-center text-white p-4 ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          viewBox="0 0 120 80"
          className="w-20 h-14 text-white/25 mb-2"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <rect x="6" y="6" width="108" height="68" rx="3" />
          <line x1="60" y1="6" x2="60" y2="74" />
          <circle cx="60" cy="40" r="12" />
          <rect x="6" y="24" width="14" height="32" />
          <rect x="100" y="24" width="14" height="32" />
        </svg>
        <div className="flex items-center gap-1.5 text-xs font-medium text-white/80">
          <Shield className="w-3.5 h-3.5" />
          <span className="truncate max-w-[180px]">{label || alt}</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
