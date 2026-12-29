"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { DirectUploader } from "@/components/direct-uploader";

type Episode = { id: string; number: number; title: string };
type Season = { id: string; number: number; title: string | null; episodes: Episode[] };
type Series = {
  id: string;
  title: string;
  seasons: Season[];
};
type Collection = { id: string; name: string };

export function SeriesAdminForm({
  series,
  collections,
}: {
  series: Series[];
  collections: Collection[];
}) {
  const router = useRouter();
  const [selectedSeriesId, setSelectedSeriesId] = useState(series[0]?.id ?? "");
  const [seriesKeys, setSeriesKeys] = useState<Record<string, string>>({});
  const [episodeKeys, setEpisodeKeys] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const selectedSeries = useMemo(
    () => series.find((item) => item.id === selectedSeriesId),
    [series, selectedSeriesId],
  );

  async function createSeries(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const body = {
      title: form.get("title"),
      originalTitle: form.get("originalTitle") || undefined,
      aliases: form.get("aliases") || undefined,
      year: Number(form.get("year")),
      genres: String(form.get("genres")).split(",").map((item) => item.trim()).filter(Boolean),
      description: form.get("description"),
      rating: Number(form.get("rating") || 0),
      posterKey: seriesKeys.poster,
      backdropKey: seriesKeys.backdrop,
      trailerKey: seriesKeys.trailer || undefined,
      collectionIds: form.getAll("collectionIds").map(String),
    };
    const response = await fetch("/api/admin/series", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json()) as { id?: string; error?: string };
    if (!response.ok || !data.id) {
      setError(data.error ?? "Serial qo'shilmadi");
      return;
    }
    setSelectedSeriesId(data.id);
    setMessage("Serial yaratildi. Endi fasl qo'shing.");
    router.refresh();
  }

  async function addSeason(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch(`/api/admin/series/${selectedSeriesId}/seasons`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        number: Number(form.get("number")),
        title: form.get("title") || undefined,
      }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Fasl qo'shilmadi");
      return;
    }
    setMessage("Fasl qo'shildi");
    router.refresh();
  }

  async function addEpisode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/episodes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        seasonId: form.get("seasonId"),
        number: Number(form.get("number")),
        title: form.get("title"),
        description: form.get("description") || undefined,
        duration: Number(form.get("duration") || 0) || undefined,
        thumbnailKey: episodeKeys.thumbnail,
        videoKey: episodeKeys.video,
        subtitleKey: episodeKeys.subtitle || undefined,
      }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Qism qo'shilmadi");
      return;
    }
    setMessage("Qism qo'shildi");
    setEpisodeKeys({});
    router.refresh();
  }

  async function deleteSeason(seasonId: string) {
    if (!window.confirm("Bu fasl va ichidagi barcha qismlar o'chirilsinmi? R2 fayllari ham o'chiriladi.")) return;
    const response = await fetch(`/api/admin/seasons/${seasonId}`, { method: "DELETE" });
    if (!response.ok) {
      setError("Fasl o'chirilmadi");
      return;
    }
    setMessage("Fasl o'chirildi");
    router.refresh();
  }

  async function deleteEpisode(episodeId: string) {
    if (!window.confirm("Bu qism o'chirilsinmi? R2 fayllari ham o'chiriladi.")) return;
    const response = await fetch(`/api/admin/episodes/${episodeId}`, { method: "DELETE" });
    if (!response.ok) {
      setError("Qism o'chirilmadi");
      return;
    }
    setMessage("Qism o'chirildi");
    router.refresh();
  }

  return (
    <div className="admin-stack">
      <form className="admin-form" onSubmit={createSeries}>
        <h2>Yangi serial</h2>
        <div className="form-grid">
          <label>Nomi<input name="title" required /></label>
          <label>Original nomi<input name="originalTitle" /></label>
          <label>Boshqa nomlar<input name="aliases" /></label>
          <label>Yil<input name="year" type="number" required /></label>
          <label>Janrlar<input name="genres" required /></label>
          <label>Reyting<input name="rating" type="number" step={0.1} /></label>
          <label className="full">Tavsif<textarea name="description" required /></label>
          <label className="full">Toplamlar<select name="collectionIds" multiple>{collections.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        </div>
        <div className="upload-grid">
          <div><b>Poster</b><DirectUploader kind="poster" accept="image/*" onUploaded={(key) => setSeriesKeys((old) => ({ ...old, poster: key }))} /></div>
          <div><b>Backdrop</b><DirectUploader kind="backdrop" accept="image/*" onUploaded={(key) => setSeriesKeys((old) => ({ ...old, backdrop: key }))} /></div>
          <div><b>Trailer</b><DirectUploader kind="video" accept="video/*" onUploaded={(key) => setSeriesKeys((old) => ({ ...old, trailer: key }))} /></div>
        </div>
        <button type="submit" disabled={!seriesKeys.poster || !seriesKeys.backdrop}>Serialni yaratish</button>
      </form>

      <section className="admin-form">
        <h2>Fasl va qism qo&apos;shish</h2>
        <label>Serial
          <select value={selectedSeriesId} onChange={(event) => setSelectedSeriesId(event.target.value)}>
            {series.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
        <form onSubmit={addSeason}>
          <div className="form-grid">
            <label>Fasl raqami<input name="number" type="number" min={1} required /></label>
            <label>Fasl nomi<input name="title" /></label>
          </div>
          <button type="submit" disabled={!selectedSeriesId}>Fasl qo&apos;shish</button>
        </form>
        <form onSubmit={addEpisode}>
          <div className="form-grid">
            <label>Fasl<select name="seasonId" required>{selectedSeries?.seasons.map((season) => <option key={season.id} value={season.id}>{season.number}-fasl {season.title ?? ""}</option>)}</select></label>
            <label>Qism raqami<input name="number" type="number" min={1} required /></label>
            <label>Qism nomi<input name="title" required /></label>
            <label>Davomiyligi (soniya)<input name="duration" type="number" min={1} /></label>
            <label className="full">Tavsif<textarea name="description" /></label>
          </div>
          <div className="upload-grid">
            <div><b>Qism videosi</b><DirectUploader kind="video" accept="video/*" onUploaded={(key) => setEpisodeKeys((old) => ({ ...old, video: key }))} /></div>
            <div><b>Thumbnail</b><DirectUploader kind="thumbnail" accept="image/*" onUploaded={(key) => setEpisodeKeys((old) => ({ ...old, thumbnail: key }))} /></div>
            <div><b>Subtitles</b><DirectUploader kind="subtitle" accept=".vtt,text/vtt" onUploaded={(key) => setEpisodeKeys((old) => ({ ...old, subtitle: key }))} /></div>
          </div>
          <button type="submit" disabled={!episodeKeys.video || !episodeKeys.thumbnail}>Qism qo&apos;shish</button>
        </form>
        {selectedSeries?.seasons.length ? (
          <div className="season-admin-list">
            <h3>Mavjud fasl va qismlar</h3>
            {selectedSeries.seasons.map((season) => (
              <div className="season-admin-row" key={season.id}>
                <div className="season-admin-heading">
                  <b>{season.number}-fasl {season.title ? `— ${season.title}` : ""}</b>
                  <button type="button" className="danger" onClick={() => void deleteSeason(season.id)}>Faslni o&apos;chirish</button>
                </div>
                {season.episodes.map((episode) => (
                  <div className="episode-admin-row" key={episode.id}>
                    <span>{episode.number}-qism — {episode.title}</span>
                    <button type="button" className="danger" onClick={() => void deleteEpisode(episode.id)}>O&apos;chirish</button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : null}
      </section>
      {error && <p role="alert" className="error-text">{error}</p>}
      {message && <p className="success-text">{message}</p>}
    </div>
  );
}
