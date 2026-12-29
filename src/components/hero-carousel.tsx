"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

type HeroItem = {
  id: string;
  title: string;
  description: string;
  backdropKey: string;
  href: string;
};

export function HeroCarousel({
  items,
  publicUrl,
}: {
  items: HeroItem[];
  publicUrl: string;
}) {
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    if (items.length < 2) return;
    const timer = setInterval(() => {
      setIndex((old) => (old + 1) % items.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [items.length]);

  if (!items.length) return null;
  const item = items[index];
  return (
    <section
      className="hero"
      onPointerDown={(event) => { touchX.current = event.clientX; }}
      onPointerUp={(event) => {
        if (touchX.current === null) return;
        const delta = event.clientX - touchX.current;
        if (Math.abs(delta) > 50) {
          setIndex((old) =>
            delta < 0 ? (old + 1) % items.length : (old - 1 + items.length) % items.length,
          );
        }
        touchX.current = null;
      }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={item.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          className="hero-media"
        >
          {item.backdropKey && publicUrl ? (
            <Image
              src={`${publicUrl.replace(/\/$/, "")}/${item.backdropKey}`}
              alt={item.title}
              fill
              priority
              sizes="100vw"
              unoptimized
            />
          ) : null}
        </motion.div>
      </AnimatePresence>
      <div className={`hero-overlay${item.backdropKey && publicUrl ? " has-image" : ""}`} />
      <motion.div
        key={`${item.id}-copy`}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="hero-copy"
      >
        <p>Eng ko&apos;p ko&apos;rilgan</p>
        <h1>{item.title}</h1>
        <span>{item.description}</span>
        <Link href={item.href}>Ko&apos;rish</Link>
      </motion.div>
      <div className="hero-dots" aria-label="Hero slaydlar">
        {items.map((dot, dotIndex) => (
          <button
            type="button"
            aria-label={`${dotIndex + 1}-slayd`}
            aria-current={dotIndex === index}
            key={dot.id}
            onClick={() => setIndex(dotIndex)}
          />
        ))}
      </div>
    </section>
  );
}
