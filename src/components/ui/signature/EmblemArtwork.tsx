'use client';

import { useId, type SVGProps } from 'react';
import { emblemParts, polygonPoints } from './emblem';

export default function EmblemArtwork({ className, ...props }: SVGProps<SVGSVGElement>) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id={`${id}-face`} x1="18" y1="16" x2="78" y2="82" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f7f2e8" />
          <stop offset=".36" stopColor="#b8b4a9" />
          <stop offset=".53" stopColor="#f4eee2" />
          <stop offset="1" stopColor="#ac9270" />
        </linearGradient>
        <linearGradient id={`${id}-housing`} x1="20" y1="4" x2="82" y2="96" gradientUnits="userSpaceOnUse">
          <stop stopColor="#d0b995" />
          <stop offset=".44" stopColor="#807666" />
          <stop offset=".74" stopColor="#d6c7ad" />
          <stop offset="1" stopColor="#9c815b" />
        </linearGradient>
      </defs>
      {emblemParts.map(part => (
        <polygon key={part.id} data-emblem-part={part.id} data-emblem-kind={part.kind}
          points={polygonPoints(part.points)} fill={`url(#${id}-${part.kind === 'frame' ? 'housing' : 'face'})`} />
      ))}
    </svg>
  );
}
