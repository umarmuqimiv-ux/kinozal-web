"use client";

import { ChangeEvent, useRef, useState } from "react";

type Props = {
  kind: "video" | "poster" | "backdrop" | "thumbnail" | "subtitle";
  accept: string;
  onUploaded: (key: string) => void;
};

type Part = { ETag: string; PartNumber: number };

const CHUNK_SIZE = 8 * 1024 * 1024;

export function DirectUploader({ kind, accept, onUploaded }: Props) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("Fayl tanlang");
  const [error, setError] = useState("");
  const [paused, setPaused] = useState(false);
  const [busy, setBusy] = useState(false);
  const uploadRef = useRef<{
    key: string;
    uploadId: string;
    file: File;
    parts: Map<number, Part>;
  } | null>(null);
  const pauseRef = useRef(false);
  const cancelRef = useRef(false);
  const controllerRef = useRef<AbortController | null>(null);
  const resumeRef = useRef<(() => void) | null>(null);

  async function waitIfPaused() {
    if (!pauseRef.current) return;
    await new Promise<void>((resolve) => {
      resumeRef.current = resolve;
    });
  }

  async function start(file: File) {
    setBusy(true);
    setError("");
    setProgress(0);
    pauseRef.current = false;
    cancelRef.current = false;
    setPaused(false);
    setStatus("Upload boshlanmoqda...");

    const extension = file.name.split(".").pop() ?? "";
    const initResponse = await fetch("/api/admin/upload/initiate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind, extension, contentType: file.type }),
    });
    const init = (await initResponse.json()) as {
      key?: string;
      uploadId?: string;
      error?: string;
    };
    if (!initResponse.ok || !init.key || !init.uploadId) {
      setError(init.error ?? "Upload boshlanmadi");
      setBusy(false);
      return;
    }

    uploadRef.current = {
      key: init.key,
      uploadId: init.uploadId,
      file,
      parts: new Map(),
    };
    await upload();
  }

  async function upload() {
    const upload = uploadRef.current;
    if (!upload) return;
    setBusy(true);
    setError("");
    const totalParts = Math.ceil(upload.file.size / CHUNK_SIZE);

    let useProxy = false;
    try {
      for (let partNumber = 1; partNumber <= totalParts; partNumber += 1) {
        await waitIfPaused();
        if (cancelRef.current) return;
        if (upload.parts.has(partNumber)) continue;

        const start = (partNumber - 1) * CHUNK_SIZE;
        const chunk = upload.file.slice(start, start + CHUNK_SIZE);
        setStatus(`Yuklanmoqda... (${partNumber}/${totalParts})`);

        let etag: string | null = null;
        if (!useProxy) {
          const partResponse = await fetch("/api/admin/upload/part", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              key: upload.key,
              uploadId: upload.uploadId,
              partNumber,
            }),
          });
          const partData = (await partResponse.json()) as {
            url?: string;
            error?: string;
          };
          if (!partResponse.ok || !partData.url) {
            throw new Error(partData.error ?? "Part URL olinmadi");
          }

          controllerRef.current = new AbortController();
          try {
            const response = await fetch(partData.url, {
              method: "PUT",
              body: chunk,
              signal: controllerRef.current.signal,
            });
            if (!response.ok) throw new Error(`Part ${partNumber} yuklanmadi`);
            etag = response.headers.get("etag");
          } catch (directError) {
            if (cancelRef.current) return;
            // Direct CORS/ETag error — fall back to server proxy multipart upload
            console.warn("Direct upload fallback to proxy:", directError);
            useProxy = true;
          }
        }

        if (!etag) {
          controllerRef.current = new AbortController();
          const params = new URLSearchParams({
            key: upload.key,
            uploadId: upload.uploadId,
            partNumber: String(partNumber),
          });
          const proxyResponse = await fetch(`/api/admin/upload/proxy-part?${params.toString()}`, {
            method: "POST",
            headers: { "content-type": "application/octet-stream" },
            body: chunk,
            signal: controllerRef.current.signal,
          });
          const proxyData = (await proxyResponse.json()) as {
            ETag?: string;
            error?: string;
          };
          if (!proxyResponse.ok || !proxyData.ETag) {
            throw new Error(proxyData.error ?? `Part ${partNumber} yuklanmadi`);
          }
          etag = proxyData.ETag;
        }

        upload.parts.set(partNumber, {
          ETag: etag,
          PartNumber: partNumber,
        });
        setProgress(Math.round((upload.parts.size / totalParts) * 100));
      }

      const completeResponse = await fetch("/api/admin/upload/complete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          key: upload.key,
          uploadId: upload.uploadId,
          parts: [...upload.parts.values()].sort(
            (a, b) => a.PartNumber - b.PartNumber,
          ),
        }),
      });
      if (!completeResponse.ok) throw new Error("Upload yakunlanmadi");
      setStatus("Yuklandi");
      setProgress(100);
      onUploaded(upload.key);
    } catch (caught) {
      if (cancelRef.current) return;
      setError(caught instanceof Error ? caught.message : "Upload xatoligi");
      setStatus("Xatolik");
    } finally {
      setBusy(false);
    }
  }

  function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) void start(file);
  }

  function pause() {
    pauseRef.current = true;
    setPaused(true);
    setStatus("Pauza");
  }

  function resume() {
    pauseRef.current = false;
    setPaused(false);
    setStatus("Davom etmoqda...");
    resumeRef.current?.();
    resumeRef.current = null;
  }

  async function cancel() {
    cancelRef.current = true;
    controllerRef.current?.abort();
    resumeRef.current?.();
    const upload = uploadRef.current;
    if (upload) {
      await fetch("/api/admin/upload/abort", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          key: upload.key,
          uploadId: upload.uploadId,
        }),
      });
    }
    setStatus("Bekor qilindi");
    setBusy(false);
  }

  return (
    <div className="uploader">
      <input type="file" accept={accept} onChange={onFile} disabled={busy} />
      <div className="upload-status">{status} - {progress}%</div>
      <div className="progress-track" aria-label="Upload progress">
        <span style={{ width: `${progress}%` }} />
      </div>
      {error && <p role="alert" className="error-text">{error}</p>}
      <div className="upload-actions">
        {busy && !paused && <button type="button" onClick={pause}>Pauza</button>}
        {busy && paused && <button type="button" onClick={resume}>Davom ettirish</button>}
        {error && <button type="button" onClick={() => void upload()}>Qayta urinish</button>}
        {busy && <button type="button" onClick={() => void cancel()}>Bekor qilish</button>}
      </div>
    </div>
  );
}
