interface ThumbProps {
  src?: string | null;
  alt: string;
  size?: "sm" | "md";
  /** Video/audio belgisi */
  badge?: React.ReactNode;
  className?: string;
}

const SIZES = {
  sm: "size-9 rounded-md",
  md: "size-11 rounded-lg",
} as const;

/** Jadval va kartalardagi kichik rasm. */
export function Thumb({
  src,
  alt,
  size = "md",
  badge,
  className = "",
}: ThumbProps) {
  return (
    <span className={`relative shrink-0 ${className}`}>
      {src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className={`${SIZES[size]} border border-line object-cover bg-line-soft`}
        />
      ) : (
        <span
          className={`${SIZES[size]} flex items-center justify-center border border-line bg-line-soft text-[11px] font-medium text-faint`}
        >
          {alt.slice(0, 2).toUpperCase()}
        </span>
      )}
      {badge}
    </span>
  );
}

export default Thumb;