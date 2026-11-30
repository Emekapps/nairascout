'use client';

import { useState } from 'react';
import Image from 'next/image';
import { MaterialIcon } from '@/components/ui/MaterialIcon';

interface ProductImageProps {
  src: string;
  alt: string;
  category: string;
  className?: string;
}

export default function ProductImage({ src, alt, category, className = '' }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EDE4D7] dark:bg-[#262E2A] text-muted-foreground p-6 text-center ${className}`}
      >
        <MaterialIcon name="inventory_2" size="xl" weight={300} className="mb-2" />
        <span className="text-xs font-sans font-medium tracking-wide uppercase">{category}</span>
        <span className="text-xs mt-1 text-muted-foreground/80 line-clamp-2 max-w-[200px]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#EDE4D7] dark:bg-[#262E2A] ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        referrerPolicy="no-referrer"
        className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        onError={() => setFailed(true)}
      />
    </div>
  );
}
