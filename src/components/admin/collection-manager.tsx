"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { DirectUploader } from "@/components/direct-uploader";

type Title = {
  id: string;
  movieId: string | null;
  seriesId: string | null;
  movie: { id: string; title: string } | null;
  series: { id: string; title: string } | null;
};
type Collection = {
  id: string;
  name: string;
  coverKey: string;
  titles: Title[];
};
type Option = { id: string; title: string };

export function CollectionManager({
  collections,
  movies,
  series,
}: {
  collections: Collection[];
  movies: Option[];
  series: Option[];
}) {
  const router = useRouter();
  const [coverKey, setCoverKey] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function createCollection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/collections", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: form.get("name"), coverKey }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Toplam yaratilmadi");
      return;
    }
    setMessage("Toplam yaratildi");
    setCoverKey("");
    router.refresh();
  }

  async function updateCollection(id: string, event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch(`/api/admin/collections/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: form.get("name"), coverKey: coverKey || undefined }),
    });
    if (!response.ok) setError("Toplam yangilanmadi");
    else {
      setMessage("Toplam yangilandi");
      setCoverKey("");
      router.refresh();
    }
  }

  async function deleteCollection(id: string) {
    if (!window.confirm("Toplamni o'chirishni tasdiqlaysizmi? Ichidagi filmlar o'chmaydi.")) return;
    const response = await fetch(`/api/admin/collections/${id}`, { method: "DELETE" });
    if (response.ok) {
      setMessage("Toplam o'chirildi");
      router.refresh();
    }
  }

  async function addTitle(collectionId: string, type: "movie" | "series", titleId: string) {
    const response = await fetch(`/api/admin/collections/${collectionId}/titles`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(type === "movie" ? { movieId: titleId } : { seriesId: titleId }),
    });
    if (!response.ok) setError("Kontent qo'shilmadi");
    else {
      setMessage("Kontent qo'shildi");
      router.refresh();
    }
  }

  async function removeTitle(collectionId: string, title: Title) {
    const response = await fetch(`/api/admin/collections/${collectionId}/titles`, {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(title.movieId ? { movieId: title.movieId } : { seriesId: title.seriesId }),
    });
    if (response.ok) {
      setMessage("Kontent olib tashlandi");
      router.refresh();
    }
  }

  return (
    <div className="admin-stack">
      <form className="admin-form" onSubmit={createCollection}>
        <h2>Yangi toplam</h2>
        <label>Nom<input name="name" required /></label>
        <DirectUploader kind="poster" accept="image/*" onUploaded={setCoverKey} />
        <button type="submit" disabled={!coverKey}>Toplam yaratish</button>
      </form>
      {error && <p role="alert" className="error-text">{error}</p>}
      {message && <p className="success-text">{message}</p>}
      {collections.map((collection) => (
        <section className="admin-form" key={collection.id}>
          <h2>{collection.name}</h2>
          <form onSubmit={(event) => void updateCollection(collection.id, event)}>
            <label>Nom<input name="name" defaultValue={collection.name} /></label>
            <DirectUploader kind="poster" accept="image/*" onUploaded={setCoverKey} />
            <button type="submit">Saqlash</button>
          </form>
          <div className="collection-actions">
            <button type="button" onClick={() => deleteCollection(collection.id)}>Toplamni o&apos;chirish</button>
            <select aria-label="Film qo&apos;shish" onChange={(event) => event.target.value && void addTitle(collection.id, "movie", event.target.value)}>
              <option value="">Film qo&apos;shish...</option>
              {movies.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
            </select>
            <select aria-label="Serial qo&apos;shish" onChange={(event) => event.target.value && void addTitle(collection.id, "series", event.target.value)}>
              <option value="">Serial qo&apos;shish...</option>
              {series.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
            </select>
          </div>
          <ul className="title-list">
            {collection.titles.map((title) => (
              <li key={title.id}>
                {title.movie?.title ?? title.series?.title}
                <button type="button" onClick={() => void removeTitle(collection.id, title)}>Olib tashlash</button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
