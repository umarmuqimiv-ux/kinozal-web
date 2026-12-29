"use client";

import { FormEvent, useState } from "react";
import { DirectUploader } from "@/components/direct-uploader";

type Collection = { id: string; name: string };

export function MovieAdminForm({ collections }: { collections: Collection[] }) {
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const body = {
      title: form.get("title"),
      originalTitle: form.get("originalTitle") || undefined,
      aliases: form.get("aliases") || undefined,
      year: Number(form.get("year")),
      genres: String(form.get("genres")).split(",").map((item) => item.trim()).filter(Boolean),
      description: form.get("description"),
      rating: Number(form.get("rating") || 0),
      posterKey: keys.poster,
      backdropKey: keys.backdrop,
      videoKey: keys.video,
      trailerKey: keys.trailer || undefined,
      subtitleKey: keys.subtitle || undefined,
      collectionIds: form.getAll("collectionIds").map(String),
    };
    const response = await fetch("/api/admin/movies", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json()) as { error?: string };
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "Film qo'shilmadi");
      return;
    }
    setMessage("Film muvaffaqiyatli qo'shildi");
    event.currentTarget.reset();
    setKeys({});
  }

  return (
    <form className="admin-form" onSubmit={submit}>
      <h2>Yangi film</h2>
      <div className="form-grid">
        <label>Nomi<input name="title" required /></label>
        <label>Original nomi<input name="originalTitle" /></label>
        <label>Boshqa nomlar / aliases<input name="aliases" placeholder="patrick jane, The Mentalist" /></label>
        <label>Yil<input name="year" type="number" min={1888} max={2100} required /></label>
        <label>Janrlar<input name="genres" placeholder="Drama, Detektiv" required /></label>
        <label>Reyting<input name="rating" type="number" min={0} max={10} step={0.1} /></label>
        <label className="full">Tavsif<textarea name="description" required /></label>
        <label className="full">
          Toplamlar
          <select name="collectionIds" multiple>
            {collections.map((collection) => (
              <option value={collection.id} key={collection.id}>{collection.name}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="upload-grid">
        <div><b>Video (5 GB+)</b><DirectUploader kind="video" accept="video/*" onUploaded={(key) => setKeys((old) => ({ ...old, video: key }))} /></div>
        <div><b>Poster</b><DirectUploader kind="poster" accept="image/*" onUploaded={(key) => setKeys((old) => ({ ...old, poster: key }))} /></div>
        <div><b>Backdrop</b><DirectUploader kind="backdrop" accept="image/*" onUploaded={(key) => setKeys((old) => ({ ...old, backdrop: key }))} /></div>
        <div><b>Trailer (ixtiyoriy)</b><DirectUploader kind="video" accept="video/*" onUploaded={(key) => setKeys((old) => ({ ...old, trailer: key }))} /></div>
        <div><b>Subtitles .vtt</b><DirectUploader kind="subtitle" accept=".vtt,text/vtt" onUploaded={(key) => setKeys((old) => ({ ...old, subtitle: key }))} /></div>
      </div>
      {error && <p role="alert" className="error-text">{error}</p>}
      {message && <p className="success-text">{message}</p>}
      <button type="submit" disabled={loading || !keys.video || !keys.poster || !keys.backdrop}>
        {loading ? "Saqlanmoqda..." : "Filmni saqlash"}
      </button>
    </form>
  );
}
