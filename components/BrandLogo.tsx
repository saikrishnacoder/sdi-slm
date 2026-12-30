import Image from 'next/image';
import { sdiBrand } from '@/lib/brand';

type BrandLogoProps = { compact?: boolean };

export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <span className={compact ? 'sdi-logo sdi-logo--compact' : 'sdi-logo'}>
      <Image
        src={sdiBrand.logo}
        alt={sdiBrand.logoAlt}
        width={sdiBrand.width}
        height={sdiBrand.height}
        loading="eager"
        unoptimized
      />
    </span>
  );
}
