'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';

export default function StoryImage({ src, alt, ...props }: ImageProps) {
  const [failed, setFailed] = useState<ImageProps['src']>();
  if (!src || failed === src) {
    return (
      <div aria-hidden="true" className="absolute inset-0 grid place-items-center overflow-hidden bg-slate-900 text-orange-300">
        <svg viewBox="-110 -110 220 220" className="absolute h-[135%] rotate-[-24deg] opacity-40" fill="none" stroke="currentColor">
          {[20,40,60,80,100].map(r => (
            <g key={r}><ellipse rx={r} ry="100" /><ellipse rx="100" ry={r} /></g>
          ))}
        </svg>
        <span className="relative font-headline text-6xl italic">D&amp;D</span>
      </div>
    );
  }
  return <Image {...props} src={src} alt={alt} onError={() => setFailed(src)} />;
}
