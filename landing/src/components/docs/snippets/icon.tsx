import { getDocIconDarkClass } from '../../../lib/docs-icons';

export interface IconProps {
  src: string;
  alt: string;
}

export function Icon({ src, alt }: IconProps) {
  const darkClass = getDocIconDarkClass(src);
  return (
    <img
      src={src}
      alt={alt}
      width={18}
      height={18}
      decoding="async"
      className={`docs-inline-icon ${darkClass}`.trim()}
    />
  );
}
