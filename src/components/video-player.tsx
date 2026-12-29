"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  videoKey: string;
  subtitleKey?: string;
  initialPosition?: number;
  movieId?: string;
  episodeId?: string;
  nextEpisodeHref?: string;
};

function formatTime(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
    : `${minutes}:${String(secs).padStart(2, "0")}`;
}

export function VideoPlayer({
  videoKey,
  subtitleKey,
  initialPosition = 0,
  movieId,
  episodeId,
  nextEpisodeHref,
}: Props) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [sourceUrl, setSourceUrl] = useState("");
  const [subtitleUrl, setSubtitleUrl] = useState("");
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [showResume, setShowResume] = useState(initialPosition > 5);
  const [loading, setLoading] = useState(true);
  const viewSent = useRef(false);

  const saveProgress = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.duration || !Number.isFinite(video.duration)) return;
    void fetch("/api/progress", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        movieId,
        episodeId,
        positionSeconds: video.currentTime,
        durationSeconds: video.duration,
      }),
      keepalive: true,
    });
  }, [movieId, episodeId]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const presign = async (key: string) => {
        const response = await fetch("/api/media/presign", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ key }),
          signal: controller.signal,
        });
        const data = (await response.json()) as { url?: string };
        if (!response.ok || !data.url) throw new Error("Media URL olinmadi");
        return data.url;
      };
      const [videoUrl, trackUrl] = await Promise.all([
        presign(videoKey),
        subtitleKey ? presign(subtitleKey) : Promise.resolve(""),
      ]);
      setSourceUrl(videoUrl);
      setSubtitleUrl(trackUrl);
      setLoading(false);
    }
    void load();
    return () => controller.abort();
  }, [videoKey, subtitleKey]);

  useEffect(() => {
    const savedVolume = Number(localStorage.getItem("kinozal-volume") ?? "1");
    queueMicrotask(() => setVolume(Number.isFinite(savedVolume) ? savedVolume : 1));
  }, []);

  useEffect(() => {
    const interval = setInterval(saveProgress, 10_000);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") saveProgress();
    };
    window.addEventListener("beforeunload", saveProgress);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(interval);
      window.removeEventListener("beforeunload", saveProgress);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [saveProgress]);

  useEffect(() => {
    function keyboard(event: KeyboardEvent) {
      const video = videoRef.current;
      if (!video || ["INPUT", "SELECT", "TEXTAREA"].includes((event.target as HTMLElement).tagName)) return;
      if (event.code === "Space") {
        event.preventDefault();
        void (video.paused ? video.play() : video.pause());
      } else if (event.code === "ArrowLeft") {
        video.currentTime = Math.max(0, video.currentTime - 10);
      } else if (event.code === "ArrowRight") {
        video.currentTime = Math.min(video.duration, video.currentTime + 10);
      } else if (event.code === "ArrowUp") {
        video.volume = Math.min(1, video.volume + 0.1);
      } else if (event.code === "ArrowDown") {
        video.volume = Math.max(0, video.volume - 0.1);
      } else if (event.key.toLowerCase() === "f") {
        void video.requestFullscreen();
      } else if (event.key.toLowerCase() === "p" && document.pictureInPictureEnabled) {
        void video.requestPictureInPicture();
      }
    }
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, []);

  function onLoadedMetadata() {
    const video = videoRef.current;
    if (!video) return;
    video.volume = volume;
    video.currentTime = initialPosition;
    setDuration(video.duration);
  }

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    void (video.paused ? video.play() : video.pause());
  }

  function onPlay() {
    setPlaying(true);
    if (!viewSent.current) {
      viewSent.current = true;
      void fetch("/api/views", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ movieId, episodeId }),
      });
    }
  }

  function changeVolume(value: number) {
    const video = videoRef.current;
    if (!video) return;
    video.volume = value;
    setVolume(value);
    localStorage.setItem("kinozal-volume", String(value));
  }

  function changeSpeed(value: number) {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = value;
    setSpeed(value);
  }

  function onEnded() {
    saveProgress();
    if (nextEpisodeHref) router.push(nextEpisodeHref);
  }

  function resume() {
    const video = videoRef.current;
    if (video) video.currentTime = initialPosition;
    setShowResume(false);
  }

  function startOver() {
    const video = videoRef.current;
    if (video) video.currentTime = 0;
    setShowResume(false);
  }

  return (
    <div className="video-shell">
      {loading && <div className="video-skeleton" />}
      {showResume && (
        <div className="resume-modal" role="dialog" aria-modal="true">
          <h2>Davom ettirish ({formatTime(initialPosition)} dan)?</h2>
          <button type="button" onClick={resume}>Davom ettirish</button>
          <button type="button" onClick={startOver}>Boshidan ko&apos;rish</button>
        </div>
      )}
      <video
        ref={videoRef}
        src={sourceUrl || undefined}
        preload="metadata"
        playsInline
        onLoadedMetadata={onLoadedMetadata}
        onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
        onDurationChange={(event) => setDuration(event.currentTarget.duration)}
        onPlay={onPlay}
        onPause={() => { setPlaying(false); saveProgress(); }}
        onEnded={onEnded}
      >
        {subtitleUrl && <track kind="subtitles" src={subtitleUrl} srcLang="uz" label="Uzbek" default />}
      </video>
      <div className="video-controls">
        <button type="button" onClick={togglePlay}>{playing ? "Pauza" : "Ijro"}</button>
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={current}
          aria-label="Ko&apos;rish vaqti"
          onChange={(event) => {
            if (videoRef.current) videoRef.current.currentTime = Number(event.target.value);
          }}
        />
        <span>{formatTime(current)} / {formatTime(duration)}</span>
        <input type="range" min={0} max={1} step={0.05} value={volume} aria-label="Ovoz" onChange={(event) => changeVolume(Number(event.target.value))} />
        <select value={speed} aria-label="Tezlik" onChange={(event) => changeSpeed(Number(event.target.value))}>
          {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => <option key={rate} value={rate}>{rate}x</option>)}
        </select>
        <button type="button" onClick={() => void videoRef.current?.requestFullscreen()}>To&apos;liq ekran</button>
        <button type="button" onClick={() => void videoRef.current?.requestPictureInPicture()}>PIP</button>
        {nextEpisodeHref && <button type="button" onClick={() => router.push(nextEpisodeHref)}>Keyingi qism</button>}
      </div>
    </div>
  );
}
