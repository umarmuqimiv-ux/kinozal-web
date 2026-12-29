"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Result = {
  id: string;
  type: "movie" | "series" | "collection";
  title: string;
  posterKey: string;
  year: number | null;
  href: string;
};

export function SearchBox({ publicUrl }: { publicUrl: string }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (!query.trim()) {
      return;
    }
    timer.current = setTimeout(async () => {
      setLoading(true);
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data = (await response.json()) as { results?: Result[] };
      setResults(data.results ?? []);
      setOpen(true);
      setLoading(false);
    }, 350);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [query]);

  return (
    <div className="search-box">
      <input
        aria-label="Qidiruv"
        placeholder="Film, serial yoki toplam..."
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          if (!event.target.value.trim()) {
            setResults([]);
            setOpen(false);
          }
        }}
        onFocus={() => query && setOpen(true)}
      />
      {open && (
        <div className="search-results">
          {loading && <div className="search-skeleton" />}
          {!loading && results.length === 0 && <p>Topilmadi</p>}
          {!loading && results.map((item) => (
            <Link href={item.href} key={`${item.type}-${item.id}`} onClick={() => setOpen(false)}>
              <Image src={`${publicUrl.replace(/\/$/, "")}/${item.posterKey}`} alt="" width={48} height={72} unoptimized />
              <span><b>{item.title}</b><small>{item.type === "series" ? "Serial" : item.type === "collection" ? "Toplam" : "Film"} {item.year ?? ""}</small></span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
