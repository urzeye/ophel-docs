export interface DocsVideoProps {
  src: string;
  label: string;
}

export function DocsVideo({ src, label }: DocsVideoProps) {
  return (
    <video
      className="ophel-docs-video"
      src={src}
      autoPlay
      loop
      muted
      playsInline
      controls
      aria-label={label}
    />
  );
}
