import { cn } from '@/lib/utils';

interface BrandLogoProps {
  className?: string;
  width?: number;
  height?: number;
  alt?: string;
  priority?: boolean;
}

export function BrandLogo({
  className,
  alt = 'Mi Negocio',
}: BrandLogoProps) {
  return (
    <span
      aria-label={alt}
      className={cn(
        'inline-flex items-center font-bold tracking-tight text-foreground text-lg sm:text-xl whitespace-nowrap',
        className
      )}
    >
      Mi Negocio
    </span>
  );
}
