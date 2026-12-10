"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GripVertical } from "lucide-react";
import { ImageUpload } from "@/components/ui/image-upload";

type Banner = { id?: string; imageUrl: string; position: number };

export function HomeBannersManager({ initialBanners }: { initialBanners: Banner[] }) {
  const [banners, setBanners] = useState(initialBanners);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const router = useRouter();

  function updateBanners(update: (current: Banner[]) => Banner[]) {
    setBanners((current) => update(current).map((banner, index) => ({ ...banner, position: index + 1 })));
    setSuccess("");
    setError("");
  }

  function moveBanner(from: number, to: number) {
    if (from === to) return;
    updateBanners((current) => {
      const reordered = [...current];
      const [moved] = reordered.splice(from, 1);
      reordered.splice(to, 0, moved);
      return reordered;
    });
  }

  async function save() {
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch("/api/home-banners", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ banners }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Não foi possível salvar os banners.");
      setBanners(data);
      setSuccess("Banners salvos com sucesso!");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar os banners.");
    } finally {
      setSaving(false);
    }
  }

  return <div className="mx-auto max-w-4xl space-y-6">
    <div>
      <h1 className="text-3xl font-bold text-slate-900">Banners da página inicial</h1>
      <p className="mt-2 text-sm text-slate-600">Cadastre até 6 imagens e arraste os cartões para definir a ordem. Recomendação: 1920 × 480 px (proporção 4:1), JPG ou WebP.</p>
    </div>

    <div className="space-y-4">
      {banners.map((banner, index) => <div
        key={banner.id ?? `new-${index}`}
        draggable
        onDragStart={(event) => { setDragIndex(index); event.dataTransfer.effectAllowed = "move"; }}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => { event.preventDefault(); if (dragIndex !== null) moveBanner(dragIndex, index); setDragIndex(null); }}
        onDragEnd={() => setDragIndex(null)}
        className={`grid cursor-grab gap-4 rounded-xl border bg-white p-4 active:cursor-grabbing sm:grid-cols-[1fr_180px_auto] sm:items-center ${dragIndex === index ? "border-blue-400 opacity-50" : "border-slate-200"}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}<img src={banner.imageUrl} alt={`Prévia do banner ${index + 1}`} className="h-24 w-full rounded-lg object-cover sm:col-span-3" />
        <div className="flex min-w-0 items-center gap-2">
          <GripVertical aria-hidden="true" className="h-5 w-5 shrink-0 text-slate-400" />
          <div className="min-w-0"><p className="text-sm font-medium">Posição {index + 1}</p><p className="truncate text-xs text-slate-500">{banner.imageUrl.split("/").pop()}</p></div>
        </div>
        <span className="text-sm text-slate-600">Arraste para reordenar</span>
        <button type="button" onClick={() => updateBanners((current) => current.filter((_, i) => i !== index))} className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700">Remover</button>
      </div>)}
      {banners.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 p-6 text-sm text-slate-500">Nenhum banner cadastrado ainda.</p>}
    </div>

    {banners.length < 6 && <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="mb-3 font-semibold">Adicionar banner ({banners.length}/6)</h2>
      <ImageUpload images={[]} multiple={false} setImages={(action) => {
        const uploaded = typeof action === "function" ? action([]) : action;
        if (!uploaded.length) return;
        updateBanners((current) => current.length >= 6 ? current : [...current, { imageUrl: uploaded[0], position: current.length + 1 }]);
      }} />
    </div>}

    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    {success && <p role="status" aria-live="polite" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">{success}</p>}
    <button type="button" disabled={saving} onClick={save} className="rounded-lg bg-[#092070] px-5 py-3 font-semibold text-white disabled:opacity-60">{saving ? "Salvando…" : "Salvar banners"}</button>
  </div>;
}
