"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function FavoriteButton({
  type,
  id,
  initial,
}: {
  type: "movie" | "series";
  id: string;
  initial: boolean;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    const response = await fetch("/api/favorites", {
      method: saved ? "DELETE" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(type === "movie" ? { movieId: id } : { seriesId: id }),
    });
    setLoading(false);
    if (response.status === 401) {
      router.push("/login");
      return;
    }
    if (response.ok) setSaved((value) => !value);
  }

  return (
    <button type="button" className="favorite-button" disabled={loading} onClick={() => void toggle()}>
      {saved ? "Saralanganlardan olib tashlash" : "Saralanganlarga qo'shish"}
    </button>
  );
}
