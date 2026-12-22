import { useState } from 'react';
import { ExternalLink } from 'lucide-react';

interface FaviconImgProps {
  src?: string;
  size?: number;
  className?: string;
}

export function FaviconImg({ src, size = 14, className = '' }: FaviconImgProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed || (!src.startsWith('http://') && !src.startsWith('https://') && !src.startsWith('data:'))) {
    return (
      <ExternalLink
        className={`shrink-0 text-muted-token ${className}`}
        style={{ width: size, height: size }}
        aria-hidden="true"
      />
    );
  }

  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`shrink-0 rounded-[3px] object-contain ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
