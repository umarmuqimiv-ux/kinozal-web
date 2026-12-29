import Image from "next/image";
import Link from "next/link";

type Props = {
  href: string;
  title: string;
  posterKey: string;
  year?: number;
  rating?: number;
  publicUrl: string;
  progress?: number;
  label?: string;
};

export function MediaCard({
  href,
  title,
  posterKey,
  year,
  rating,
  publicUrl,
  progress,
  label,
}: Props) {
  return (
    <Link href={href} className="media-card">
      <div className="poster">
        <Image
          src={`${publicUrl.replace(/\/$/, "")}/${posterKey}`}
          alt={title}
          fill
          loading="lazy"
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 24vw, 16vw"
          unoptimized
        />
        <div className="poster-gradient" />
        {year && <span className="poster-year">{year}</span>}
        {rating !== undefined && <span className="poster-rating">{rating.toFixed(1)}</span>}
        {label && <span className="poster-label">{label}</span>}
        {progress !== undefined && (
          <span className="poster-progress"><i style={{ width: `${progress}%` }} /></span>
        )}
      </div>
      <b>{title}</b>
    </Link>
  );
}
