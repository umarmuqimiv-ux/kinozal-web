"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type Item = {
  id: string;
  title: string;
  originalTitle: string | null;
  aliases: string | null;
  year: number;
  description: string;
  rating: number;
  featured: boolean;
};

export function ContentManager({
  movies,
  series,
}: {
  movies: Item[];
  series: Item[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<{ type: "movie" | "series"; item: Item } | null>(null);
  const [error, setError] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const form = new FormData(event.currentTarget);
    const response = await fetch(`/api/admin/${editing.type === "movie" ? "movies" : "series"}/${editing.item.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        originalTitle: form.get("originalTitle") || undefined,
        aliases: form.get("aliases") || undefined,
        year: Number(form.get("year")),
        description: form.get("description"),
        rating: Number(form.get("rating")),
      }),
    });
    if (!response.ok) setError("Yangilanmadi");
    else {
      setEditing(null);
      router.refresh();
    }
  }

  async function remove(type: "movie" | "series", item: Item) {
    if (!window.confirm(`${item.title}ni o'chirishni tasdiqlaysizmi? R2 fayllari ham o'chiriladi.`)) return;
    const response = await fetch(`/api/admin/${type === "movie" ? "movies" : "series"}/${item.id}`, {
      method: "DELETE",
    });
    if (response.ok) router.refresh();
  }

  async function feature(type: "movie" | "series", item: Item) {
    const response = await fetch("/api/admin/featured", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type, id: item.id, featured: !item.featured }),
    });
    if (response.ok) router.refresh();
  }

  function renderItem(type: "movie" | "series", item: Item) {
    return (
      <article className="content-row" key={`${type}-${item.id}`}>
        <div><b>{item.title}</b><span>{item.year} · {item.rating}/10</span></div>
        <div>
          <button type="button" onClick={() => setEditing({ type, item })}>Tahrirlash</button>
          <button type="button" onClick={() => void feature(type, item)}>{item.featured ? "Bannerdan olib tashlash" : "Bannerga qo&apos;shish"}</button>
          <button type="button" className="danger" onClick={() => void remove(type, item)}>O&apos;chirish</button>
        </div>
      </article>
    );
  }

  return (
    <div>
      <h1>Kontent boshqaruvi</h1>
      {error && <p role="alert" className="error-text">{error}</p>}
      <section className="admin-form">
        <h2>Filmlar</h2>
        {movies.map((item) => renderItem("movie", item))}
      </section>
      <section className="admin-form">
        <h2>Seriallar</h2>
        {series.map((item) => renderItem("series", item))}
      </section>
      {editing && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form className="modal-card" onSubmit={save}>
            <h2>{editing.item.title}ni tahrirlash</h2>
            <label>Nomi<input name="title" defaultValue={editing.item.title} required /></label>
            <label>Original nomi<input name="originalTitle" defaultValue={editing.item.originalTitle ?? ""} /></label>
            <label>Boshqa nomlar<input name="aliases" defaultValue={editing.item.aliases ?? ""} /></label>
            <label>Yil<input name="year" type="number" defaultValue={editing.item.year} required /></label>
            <label>Reyting<input name="rating" type="number" step={0.1} defaultValue={editing.item.rating} /></label>
            <label>Tavsif<textarea name="description" defaultValue={editing.item.description} required /></label>
            <div>
              <button type="submit">Saqlash</button>
              <button type="button" onClick={() => setEditing(null)}>Bekor qilish</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
