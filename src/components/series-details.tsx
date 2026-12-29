"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

type Episode = {
  id: string;
  number: number;
  title: string;
  duration: number | null;
  thumbnailKey: string;
};
type Season = { id: string; number: number; title: string | null; episodes: Episode[] };
type Progress = {
  episodeId: string;
  positionSeconds: number;
  durationSeconds: number;
  completed: boolean;
};

export function SeriesDetails({
  series,
  progress,
  publicUrl,
}: {
  series: {
    id: string;
    title: string;
    description: string;
    posterKey: string;
    backdropKey: string;
    year: number;
    genres: string[];
    seasons: Season[];
  };
  progress: Progress[];
  publicUrl: string;
}) {
  const [seasonId, setSeasonId] = useState(series.seasons[0]?.id ?? "");
  const selected = useMemo(
    () => series.seasons.find((season) => season.id === seasonId) ?? series.seasons[0],
    [series.seasons, seasonId],
  );
  const progressMap = useMemo(
    () => new Map(progress.map((item) => [item.episodeId, item])),
    [progress],
  );
  const continueProgress = progress.find((item) => !item.completed);

  return (
    <main>
      <section className="series-hero">
        <Image
          src={`${publicUrl.replace(/\/$/, "")}/${series.backdropKey}`}
          alt={series.title}
          fill
          priority
          sizes="100vw"
          unoptimized
        />
        <div className="hero-overlay" />
        <div className="series-copy">
          <Image
            src={`${publicUrl.replace(/\/$/, "")}/${series.posterKey}`}
            alt={series.title}
            width={240}
            height={360}
            unoptimized
          />
          <div>
            <h1>{series.title}</h1>
            <p>{series.year} · {series.genres.join(", ")}</p>
            <span>{series.description}</span>
            {continueProgress && (
              <Link href={`/watch/episode/${continueProgress.episodeId}`}>
                Davom ettirish
              </Link>
            )}
          </div>
        </div>
      </section>
      <section className="season-section">
        <div className="season-tabs">
          {series.seasons.map((season) => (
            <button
              type="button"
              key={season.id}
              aria-current={season.id === selected?.id}
              onClick={() => setSeasonId(season.id)}
            >
              {season.number}-fasl
            </button>
          ))}
        </div>
        <div className="episode-list">
          {selected?.episodes.map((episode) => {
            const item = progressMap.get(episode.id);
            const percent = item
              ? Math.round((item.positionSeconds / item.durationSeconds) * 100)
              : 0;
            return (
              <Link href={`/watch/episode/${episode.id}`} key={episode.id} className="episode-card">
                <Image
                  src={`${publicUrl.replace(/\/$/, "")}/${episode.thumbnailKey}`}
                  alt={episode.title}
                  width={180}
                  height={102}
                  unoptimized
                />
                <div>
                  <span>{episode.number}-qism</span>
                  <b>{episode.title}</b>
                  {episode.duration && <small>{Math.round(episode.duration / 60)} daqiqa</small>}
                  {item?.completed && <i className="watched-check">✓</i>}
                  {!item?.completed && percent > 0 && (
                    <i className="episode-progress"><b style={{ width: `${percent}%` }} /></i>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
