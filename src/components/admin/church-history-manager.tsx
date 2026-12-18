"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { BookOpen, Clock3, Pencil, Plus, Save, Trash2, X } from "lucide-react";

import { ImageUpload } from "@/components/ui/image-upload";
import { Input } from "@/components/ui/input";
import type { ChurchHistoryEventItem } from "@/lib/church-history-types";

const Editor = dynamic(
  () => import("@/components/ui/editor").then((module) => module.Editor),
  { ssr: false },
);

type Props = {
  events: ChurchHistoryEventItem[];
  aboutContent: string;
};

type FormValues = {
  year: string;
  title: string;
  description: string;
  photos: string[];
};

function emptyForm(): FormValues {
  return {
    year: String(new Date().getFullYear()),
    title: "",
    description: "",
    photos: [],
  };
}

function prepareEditorContent(content: string) {
  const trimmedContent = content.trim();
  if (!trimmedContent || /<\/?[a-z][\s\S]*>/i.test(trimmedContent)) {
    return trimmedContent;
  }

  return trimmedContent
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${paragraph
      .split("\n")
      .map((line) => line.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;"))
      .join("<br>")}</p>`)
    .join("");
}

async function getErrorMessage(response: Response) {
  const data = await response.json().catch(() => null);
  return data?.error ?? "Não foi possível salvar o acontecimento.";
}

export function ChurchHistoryManager({ events: initialEvents, aboutContent: initialAboutContent }: Props) {
  const router = useRouter();
  const [events, setEvents] = useState(initialEvents);
  const [activeTab, setActiveTab] = useState<"timeline" | "about">("timeline");
  const [form, setForm] = useState<FormValues>(emptyForm);
  const [aboutContent, setAboutContent] = useState(() => prepareEditorContent(initialAboutContent));
  const [isSavingAbout, setIsSavingAbout] = useState(false);
  const [aboutError, setAboutError] = useState("");
  const [aboutSaved, setAboutSaved] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  function startEditing(event: ChurchHistoryEventItem) {
    setActiveTab("timeline");
    setEditingId(event.id);
    setForm({
      year: String(event.year),
      title: event.title,
      description: event.description ?? "",
      photos: event.photos,
    });
    setErrorMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEditing() {
    setEditingId(null);
    setForm(emptyForm());
    setErrorMessage("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsSaving(true);

    try {
      const response = await fetch(
        editingId ? `/api/church-history/${editingId}` : "/api/church-history",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            year: Number(form.year),
            title: form.title,
            description: form.description,
            photos: form.photos,
          }),
        },
      );

      if (!response.ok) {
        setErrorMessage(await getErrorMessage(response));
        return;
      }

      const savedEvent = (await response.json()) as ChurchHistoryEventItem;
      setEvents((current) =>
        [...current.filter((item) => item.id !== savedEvent.id), savedEvent]
          .sort((a, b) => a.year - b.year),
      );
      setForm(emptyForm());
      setEditingId(null);
      router.refresh();
    } catch {
      setErrorMessage("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Deseja remover este acontecimento da história da igreja?")) {
      return;
    }

    setDeletingId(id);
    setErrorMessage("");

    try {
      const response = await fetch(`/api/church-history/${id}`, { method: "DELETE" });

      if (!response.ok) {
        setErrorMessage(await getErrorMessage(response));
        return;
      }

      setEvents((current) => current.filter((event) => event.id !== id));
      if (editingId === id) {
        cancelEditing();
      }
      router.refresh();
    } catch {
      setErrorMessage("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleAboutSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSavingAbout(true);
    setAboutError("");
    setAboutSaved(false);

    try {
      const response = await fetch("/api/church-history/about", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: aboutContent }),
      });

      if (!response.ok) {
        setAboutError(await getErrorMessage(response));
        return;
      }

      const saved = (await response.json()) as { content: string };
      setAboutContent(saved.content);
      setAboutSaved(true);
      router.refresh();
    } catch {
      setAboutError("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setIsSavingAbout(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
          Memória da comunidade
        </p>
        <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
          História da Igreja
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
          Apresente a comunidade e registre os momentos marcantes da Paróquia São Dimas.
        </p>
      </header>

      <div role="tablist" aria-label="Conteúdo da história da igreja" className="flex border-b border-gray-200">
        <button
          type="button"
          role="tab"
          id="admin-history-timeline-tab"
          aria-selected={activeTab === "timeline"}
          aria-controls="admin-history-timeline-panel"
          onClick={() => setActiveTab("timeline")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === "timeline"
              ? "border-primary text-primary"
              : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          <Clock3 size={17} /> Linha do tempo
        </button>
        <button
          type="button"
          role="tab"
          id="admin-history-about-tab"
          aria-selected={activeTab === "about"}
          aria-controls="admin-history-about-panel"
          onClick={() => setActiveTab("about")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === "about"
              ? "border-primary text-primary"
              : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          <BookOpen size={17} /> Sobre a paróquia
        </button>
      </div>

      {activeTab === "about" ? (
        <form
          id="admin-history-about-panel"
          role="tabpanel"
          aria-labelledby="admin-history-about-tab"
          onSubmit={handleAboutSubmit}
          className="space-y-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 sm:p-7"
        >
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Sobre a Paróquia São Dimas</h2>
            <p className="mt-1 text-sm leading-6 text-gray-500">
              Escreva uma apresentação breve da paróquia. O texto será exibido na aba “Sobre a paróquia” do site.
            </p>
          </div>
          <div>
            <span className="mb-2 block text-sm font-medium text-gray-700">Apresentação</span>
            <Editor
              value={aboutContent}
              onChange={(value) => {
                setAboutContent(value);
                setAboutSaved(false);
              }}
            />
            <p className="mt-2 text-xs text-gray-500">
              Use H2 para títulos, H3 para subtítulos e os botões de formatação para destacar o texto.
            </p>
          </div>

          {aboutError && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {aboutError}
            </p>
          )}
          {aboutSaved && (
            <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              Apresentação salva.
            </p>
          )}

          <div className="flex justify-end border-t border-gray-100 pt-4">
            <button
              type="submit"
              disabled={isSavingAbout}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={16} />
              {isSavingAbout ? "Salvando..." : "Salvar apresentação"}
            </button>
          </div>
        </form>
      ) : (
      <div id="admin-history-timeline-panel" role="tabpanel" aria-labelledby="admin-history-timeline-tab" className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {editingId ? "Editar acontecimento" : "Novo acontecimento"}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Cada registro será exibido como um marco na linha do tempo pública.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={cancelEditing}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
            >
              <X size={16} /> Cancelar
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-[150px_1fr]">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-700">Ano *</span>
            <Input
              type="number"
              min={1000}
              max={new Date().getFullYear()}
              required
              value={form.year}
              onChange={(event) => setForm((current) => ({ ...current, year: event.target.value }))}
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-700">Título *</span>
            <Input
              required
              placeholder="Ex.: Inauguração da igreja"
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-gray-700">História do acontecimento</span>
          <textarea
            rows={4}
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary/15"
            placeholder="Conte um pouco sobre este momento da comunidade..."
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
          />
        </label>

        <div>
          <span className="mb-2 block text-sm font-medium text-gray-700">Fotos deste período</span>
          <ImageUpload
            images={form.photos}
            setImages={(action) =>
              setForm((current) => ({
                ...current,
                photos: typeof action === "function" ? action(current.photos) : action,
              }))
            }
          />
        </div>

        {errorMessage && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </p>
        )}

        <div className="flex justify-end border-t border-gray-100 pt-4">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus size={16} />
            {isSaving ? "Salvando..." : editingId ? "Salvar alterações" : "Adicionar à história"}
          </button>
        </div>
      </form>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Acontecimentos cadastrados</h2>
            <p className="mt-1 text-sm text-gray-500">
              {events.length} {events.length === 1 ? "registro" : "registros"} na linha do tempo
            </p>
          </div>
        </div>

        {events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-12 text-center text-sm text-gray-500">
            Ainda não há acontecimentos. Use o formulário acima para começar a história da comunidade.
          </div>
        ) : (
          <div className="space-y-3">
            {events.map((event) => (
              <article
                key={event.id}
                className="flex flex-col gap-4 rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-200 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <span className="rounded-xl bg-primary/5 px-3 py-2 text-lg font-bold text-primary">
                    {event.year}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-gray-900">{event.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-gray-600">
                      {event.description || "Sem descrição"}
                    </p>
                    <p className="mt-2 text-xs text-gray-500">
                      {event.photos.length} {event.photos.length === 1 ? "foto" : "fotos"}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2 sm:justify-end">
                  <button
                    type="button"
                    onClick={() => startEditing(event)}
                    className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    <Pencil size={15} /> Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(event.id)}
                    disabled={deletingId === event.id}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-100 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
                  >
                    <Trash2 size={15} />
                    {deletingId === event.id ? "Removendo..." : "Remover"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      </div>
      )}
    </div>
  );
}
