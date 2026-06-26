"use client";

import { useState, useRef, useCallback, useEffect } from "react";

interface Props {
  initialUrl?: string | null;
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const MAX = 320;
        let w = img.width;
        let h = img.height;
        if (w > h) { if (w > MAX) { h = Math.round(h * MAX / w); w = MAX; } }
        else { if (h > MAX) { w = Math.round(w * MAX / h); h = MAX; } }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

function isImageFile(file: File) {
  return file.type.startsWith("image/");
}

export default function PhotoUpload({ initialUrl }: Props) {
  const [preview, setPreview] = useState<string>(initialUrl ?? "");
  const [urlInput, setUrlInput] = useState<string>(
    initialUrl && !initialUrl.startsWith("data:") ? initialUrl : ""
  );
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  async function handleFile(file: File) {
    if (!isImageFile(file)) { setError("Selecione uma imagem (JPG, PNG, WebP, etc.)"); return; }
    setError(null);
    try {
      const dataUrl = await compressImage(file);
      setPreview(dataUrl);
      setUrlInput("");
    } catch {
      setError("Não foi possível processar a imagem.");
    }
  }

  function handleUrlChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value.trim();
    setUrlInput(val);
    if (val) { setPreview(val); setError(null); }
    else setPreview("");
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setDragging(true);
  }

  function handleDragLeave() {
    setDragging(false);
  }

  async function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) { await handleFile(file); return; }
    const url = e.dataTransfer.getData("text/uri-list") || e.dataTransfer.getData("text/plain");
    if (url) { setUrlInput(url); setPreview(url); setError(null); }
  }

  const handlePaste = useCallback(async (e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.kind === "file" && item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) { await handleFile(file); return; }
      }
    }
    const text = e.clipboardData?.getData("text/plain")?.trim();
    if (text && (text.startsWith("http://") || text.startsWith("https://"))) {
      setUrlInput(text);
      setPreview(text);
      setError(null);
    }
  }, []);

  useEffect(() => {
    const el = dropRef.current;
    if (!el) return;
    const listener = (e: Event) => handlePaste(e as ClipboardEvent);
    el.addEventListener("paste", listener);
    return () => el.removeEventListener("paste", listener);
  }, [handlePaste]);

  function clear() { setPreview(""); setUrlInput(""); setError(null); }

  return (
    <div className="space-y-3">
      <input type="hidden" name="foto_url" value={preview} />

      {/* Drop zone / preview */}
      <div
        ref={dropRef}
        tabIndex={0}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !preview && fileInputRef.current?.click()}
        className={[
          "relative flex items-center justify-center rounded-2xl border-2 border-dashed transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#2563EB]",
          dragging
            ? "border-[#2563EB] bg-blue-50 dark:bg-blue-900/20"
            : preview
            ? "border-gray-200 dark:border-gray-600 cursor-default"
            : "border-gray-300 dark:border-gray-600 hover:border-[#2563EB] hover:bg-blue-50/50 dark:hover:bg-blue-900/10",
          preview ? "p-4" : "p-8",
        ].join(" ")}
      >
        {preview ? (
          <div className="flex items-center gap-4 w-full">
            <img
              src={preview}
              alt="Foto de perfil"
              className="w-20 h-20 rounded-full object-cover border-2 border-[#2563EB] shrink-0"
              onError={() => { setError("Não foi possível carregar a imagem desta URL."); setPreview(""); }}
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-[#111827] dark:text-white">Foto selecionada</p>
              <p className="text-xs text-[#6B7280] dark:text-gray-400 mt-0.5 truncate">
                {urlInput || "Arquivo carregado"}
              </p>
              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                  className="text-xs text-[#2563EB] hover:underline"
                >
                  Trocar foto
                </button>
                <span className="text-xs text-gray-300">·</span>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); clear(); }}
                  className="text-xs text-red-500 hover:underline"
                >
                  Remover
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center select-none">
            <svg className="w-10 h-10 mx-auto mb-3 text-gray-300 dark:text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
            <p className="text-sm font-medium text-[#374151] dark:text-gray-300">
              Arraste a foto aqui
            </p>
            <p className="text-xs text-[#6B7280] dark:text-gray-400 mt-1">
              ou{" "}
              <span className="text-[#2563EB] font-medium">clique para procurar</span>
              {" · "}Cole com Ctrl+V
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">JPG, PNG, WebP — redimensionado automaticamente</p>
          </div>
        )}
      </div>

      {/* URL input */}
      <div className="flex gap-2 items-center">
        <input
          type="url"
          value={urlInput}
          onChange={handleUrlChange}
          placeholder="Ou cole o link da foto (https://...)"
          className="flex-1 h-10 px-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition text-sm"
        />
      </div>

      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (file) await handleFile(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
