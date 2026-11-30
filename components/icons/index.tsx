import type { HTMLAttributes } from 'react';

export * from 'lucide-react';

export interface ShareArrowProps extends HTMLAttributes<HTMLSpanElement> {
  size?: number | string;
}

export function ShareArrow({
  size,
  className = 'w-4 h-4',
  style,
  ...props
}: ShareArrowProps) {
  const dimensionStyle =
    size !== undefined ? { width: size, height: size, ...style } : style;

  return (
    <span
      aria-hidden="true"
      className={`icon-share-arrow inline-block shrink-0 bg-current ${className}`}
      style={dimensionStyle}
      {...props}
    />
  );
}
