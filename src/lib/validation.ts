import { z } from "zod";

export const authSchema = z.object({
  email: z.string().trim().email("Email noto'g'ri").max(254),
  password: z.string().min(8, "Parol kamida 8 belgidan iborat bo'lishi kerak").max(128),
  name: z.string().trim().max(80).optional(),
});

export const movieSchema = z.object({
  title: z.string().trim().min(1).max(200),
  originalTitle: z.string().trim().max(200).optional(),
  aliases: z.string().trim().max(500).optional(),
  year: z.coerce.number().int().min(1888).max(2100),
  genres: z.array(z.string().trim().min(1)).min(1),
  description: z.string().trim().min(1).max(5000),
  posterKey: z.string().trim().min(1),
  backdropKey: z.string().trim().min(1),
  trailerKey: z.string().trim().optional(),
  subtitleKey: z.string().trim().optional(),
  videoKey: z.string().trim().min(1),
  rating: z.coerce.number().min(0).max(10).optional(),
  collectionIds: z.array(z.string()).optional(),
});

export const seriesSchema = z.object({
  title: z.string().trim().min(1).max(200),
  originalTitle: z.string().trim().max(200).optional(),
  aliases: z.string().trim().max(500).optional(),
  year: z.coerce.number().int().min(1888).max(2100),
  genres: z.array(z.string().trim().min(1)).min(1),
  description: z.string().trim().min(1).max(5000),
  posterKey: z.string().trim().min(1),
  backdropKey: z.string().trim().min(1),
  trailerKey: z.string().trim().optional(),
  rating: z.coerce.number().min(0).max(10).optional(),
  collectionIds: z.array(z.string()).optional(),
});

export const episodeSchema = z.object({
  seasonId: z.string().min(1),
  number: z.coerce.number().int().min(1),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(3000).optional(),
  duration: z.coerce.number().int().min(1).optional(),
  thumbnailKey: z.string().trim().min(1),
  videoKey: z.string().trim().min(1),
  subtitleKey: z.string().trim().optional(),
});
