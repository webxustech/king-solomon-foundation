import Image, { type ImageProps } from "next/image";

export function shouldBypassOptimization(src: string): boolean {
  if (!src) return true;
  if (src.startsWith("data:") || src.startsWith("blob:")) return true;
  if (src.toLowerCase().endsWith(".svg")) return true;
  if (src.startsWith("/")) return false;
  try {
    const parsed = new URL(src);
    return !parsed.hostname.endsWith(".supabase.co");
  } catch {
    return true;
  }
}

export function SafeImage({ src, unoptimized, ...rest }: ImageProps) {
  const srcStr = typeof src === "string" ? src : "";
  const bypass =
    unoptimized !== undefined
      ? unoptimized
      : srcStr
        ? shouldBypassOptimization(srcStr)
        : false;

  return <Image src={src} unoptimized={bypass} {...rest} />;
}
