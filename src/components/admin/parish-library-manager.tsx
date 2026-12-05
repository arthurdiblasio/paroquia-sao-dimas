"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Image as ImageIcon, Pencil, Plus, Trash2, X } from "lucide-react";

import { ImageUpload } from "@/components/ui/image-upload";
import type {
  ParishLibraryDocument,
  ParishLibraryPhotoEvent,
} from "@/lib/parish-library-types";

type Props = {
  initialPhotoEvents: ParishLibraryPhotoEvent[];
  initialDocuments: ParishLibraryDocument[];
};

async function getErrorMessage(response: Response) {
  const data = await response.json().catch(() => null);
  return data?.error ?? "Não foi possível concluir a operação.";
}

export function ParishLibraryManager({ initialPhotoEvents, initialDocuments }: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"photos" | "documents">("photos");
  const [photoEvents, setPhotoEvents] = useState(initialPhotoEvents);
  const [documents, setDocuments] = useState(initialDocuments);
  const [photoTitle, setPhotoTitle] = useState("");
  const [photoDescription, setPhotoDescription] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [photos, setPhotos] = useState<string[]>([""]);
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);
  const [documentTitle, setDocumentTitle] = useState("");
  const [documentDescription, setDocumentDescription] = useState("");
  const [documentFile, setDocumentFile] = useState<string[]>([]);
  const [documentFileName, setDocumentFileName] = useState("");
  const [editingDocumentId, setEditingDocumentId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  function resetPhotoForm() {
    setPhotoTitle("");
    setPhotoDescription("");
    setCoverImageUrl("");
    setPhotos([""]);
    setEditingPhotoId(null);
    setErrorMessage("");
  }

  function resetDocumentForm() {
    setDocumentTitle("");
    setDocumentDescription("");
    setDocumentFile([]);
    setDocumentFileName("");
    setEditingDocumentId(null);
    setErrorMessage("");
  }

  function editPhotoEvent(event: ParishLibraryPhotoEvent) {
    setActiveTab("photos");
    setEditingPhotoId(event.id);
    setPhotoTitle(event.title);
    setPhotoDescription(event.description ?? "");
    setCoverImageUrl(event.coverImageUrl ?? "");
    setPhotos(event.photos);
    setErrorMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updatePhotoLink(index: number, value: string) {
    setPhotos((current) => current.map((photo, photoIndex) => photoIndex === index ? value : photo));
  }

  function addPhotoLink() {
    setPhotos((current) => [...current, ""]);
  }

  function removePhotoLink(index: number) {
    setPhotos((current) => current.filter((_, photoIndex) => photoIndex !== index));
  }

  function editDocument(document: ParishLibraryDocument) {
    setActiveTab("documents");
    setEditingDocumentId(document.id);
    setDocumentTitle(document.title);
    setDocumentDescription(document.description ?? "");
    setDocumentFile([document.fileUrl]);
    setDocumentFileName(document.fileName);
    setErrorMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handlePhotoSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");

    try {
      const photoLinks = photos.map((photo) => photo.trim());
      if (photoLinks.length === 0 || photoLinks.some((photo) => !photo)) {
        setErrorMessage("Informe o link de cada foto ou remova os campos vazios.");
        return;
      }

      const response = await fetch(
        editingPhotoId ? `/api/parish-library/photos/${editingPhotoId}` : "/api/parish-library/photos",
        {
          method: editingPhotoId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: photoTitle,
            description: photoDescription,
            coverImageUrl,
            photos: photoLinks,
          }),
        },
      );

      if (!response.ok) {
        setErrorMessage(await getErrorMessage(response));
        return;
      }

      const saved = (await response.json()) as ParishLibraryPhotoEvent;
      setPhotoEvents((current) =>
        [saved, ...current.filter((item) => item.id !== saved.id)],
      );
      resetPhotoForm();
      router.refresh();
    } catch {
      setErrorMessage("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDocumentSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");

    try {
      const response = await fetch(
        editingDocumentId
          ? `/api/parish-library/documents/${editingDocumentId}`
          : "/api/parish-library/documents",
        {
          method: editingDocumentId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: documentTitle,
            description: documentDescription,
            fileUrl: documentFile[0],
            fileName: documentFileName,
          }),
        },
      );

      if (!response.ok) {
        setErrorMessage(await getErrorMessage(response));
        return;
      }

      const saved = (await response.json()) as ParishLibraryDocument;
      setDocuments((current) => [saved, ...current.filter((item) => item.id !== saved.id)]);
      resetDocumentForm();
      router.refresh();
    } catch {
      setErrorMessage("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteItem(kind: "photos" | "documents", id: string) {
    const itemLabel = kind === "photos" ? "evento e suas fotos" : "documento";
    if (!window.confirm(`Deseja remover este ${itemLabel} da biblioteca?`)) return;

    setDeletingId(id);
    setErrorMessage("");

    try {
      const response = await fetch(`/api/parish-library/${kind}/${id}`, { method: "DELETE" });
      if (!response.ok) {
        setErrorMessage(await getErrorMessage(response));
        return;
      }

      if (kind === "photos") {
        setPhotoEvents((current) => current.filter((item) => item.id !== id));
        if (editingPhotoId === id) resetPhotoForm();
      } else {
        setDocuments((current) => current.filter((item) => item.id !== id));
        if (editingDocumentId === id) resetDocumentForm();
      }
      router.refresh();
    } catch {
      setErrorMessage("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Memória paroquial</p>
        <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">Biblioteca da Paróquia</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
          Organize as fotos dos eventos e os documentos importantes da comunidade.
        </p>
      </header>

      <div role="tablist" aria-label="Conteúdo da biblioteca" className="flex border-b border-gray-200">
        <button
          type="button"
          role="tab"
          id="library-photos-tab"
          aria-selected={activeTab === "photos"}
          aria-controls="library-photos-panel"
          onClick={() => setActiveTab("photos")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold ${
            activeTab === "photos" ? "border-primary text-primary" : "border-transparent text-gray-500"
          }`}
        >
          <ImageIcon size={17} /> Fotos
        </button>
        <button
          type="button"
          role="tab"
          id="library-documents-tab"
          aria-selected={activeTab === "documents"}
          aria-controls="library-documents-panel"
          onClick={() => setActiveTab("documents")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold ${
            activeTab === "documents" ? "border-primary text-primary" : "border-transparent text-gray-500"
          }`}
        >
          <FileText size={17} /> Documentos
        </button>
      </div>

      {errorMessage && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      {activeTab === "photos" ? (
        <section id="library-photos-panel" role="tabpanel" aria-labelledby="library-photos-tab" className="space-y-6">
          <form onSubmit={handlePhotoSubmit} className="space-y-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingPhotoId ? "Editar evento" : "Adicionar fotos de um evento"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">Adicione uma capa e cole os links das fotos do evento.</p>
              </div>
              {editingPhotoId && (
                <button type="button" onClick={resetPhotoForm} className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100">
                  <X size={16} /> Cancelar
                </button>
              )}
            </div>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-gray-700">Nome do evento *</span>
              <input
                required
                maxLength={200}
                value={photoTitle}
                onChange={(event) => setPhotoTitle(event.target.value)}
                placeholder="Ex.: Festa de São Dimas 2026"
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-gray-700">Descrição</span>
              <textarea
                rows={3}
                maxLength={5000}
                value={photoDescription}
                onChange={(event) => setPhotoDescription(event.target.value)}
                placeholder="Conte um pouco sobre o evento..."
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm leading-6 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
            </label>

            <div>
              <span className="mb-2 block text-sm font-medium text-gray-700">Foto de capa *</span>
              <ImageUpload
                images={coverImageUrl ? [coverImageUrl] : []}
                fileType="image"
                accept="image/*"
                multiple={false}
                setImages={(action) => {
                  const nextImages = typeof action === "function"
                    ? action(coverImageUrl ? [coverImageUrl] : [])
                    : action;
                  setCoverImageUrl(nextImages[0] ?? "");
                }}
              />
            </div>

            <div className="space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="block text-sm font-medium text-gray-700">Links das fotos *</span>
                  <span className="mt-1 block text-xs text-gray-500">Cole um link público para cada imagem.</span>
                </div>
                <button
                  type="button"
                  onClick={addPhotoLink}
                  className="inline-flex items-center gap-2 self-start rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 sm:self-auto"
                >
                  <Plus size={15} /> Adicionar link
                </button>
              </div>

              {photos.map((photo, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="url"
                    required
                    value={photo}
                    onChange={(event) => updatePhotoLink(index, event.target.value)}
                    placeholder="https://exemplo.com/foto.jpg"
                    aria-label={`Link da foto ${index + 1}`}
                    className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                  />
                  <button
                    type="button"
                    onClick={() => removePhotoLink(index)}
                    aria-label={`Remover link da foto ${index + 1}`}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end border-t border-gray-100 pt-4">
              <button type="submit" disabled={isSaving} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
                <Plus size={16} /> {isSaving ? "Salvando..." : editingPhotoId ? "Salvar evento" : "Adicionar evento"}
              </button>
            </div>
          </form>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-gray-900">Eventos cadastrados ({photoEvents.length})</h2>
            {photoEvents.length === 0 ? (
              <p className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
                Ainda não há eventos com fotos na biblioteca.
              </p>
            ) : photoEvents.map((event) => (
              <article key={event.id} className="flex flex-col gap-4 rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-200 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-900">{event.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-gray-600">{event.description || "Sem descrição"}</p>
                  <p className="mt-2 text-xs text-gray-500">{event.photos.length} {event.photos.length === 1 ? "foto" : "fotos"}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => editPhotoEvent(event)} className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    <Pencil size={15} /> Editar
                  </button>
                  <button type="button" disabled={deletingId === event.id} onClick={() => deleteItem("photos", event.id)} className="inline-flex items-center gap-1 rounded-lg border border-red-100 px-3 py-2 text-sm text-red-700 hover:bg-red-50 disabled:opacity-60">
                    <Trash2 size={15} /> Remover
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : (
        <section id="library-documents-panel" role="tabpanel" aria-labelledby="library-documents-tab" className="space-y-6">
          <form onSubmit={handleDocumentSubmit} className="space-y-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-200 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingDocumentId ? "Editar documento" : "Adicionar documento"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">Anexe um PDF e informe o título e a descrição.</p>
              </div>
              {editingDocumentId && (
                <button type="button" onClick={resetDocumentForm} className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100">
                  <X size={16} /> Cancelar
                </button>
              )}
            </div>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-gray-700">Título *</span>
              <input
                required
                maxLength={200}
                value={documentTitle}
                onChange={(event) => setDocumentTitle(event.target.value)}
                placeholder="Ex.: Estatuto da Paróquia"
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-gray-700">Descrição</span>
              <textarea
                rows={3}
                maxLength={5000}
                value={documentDescription}
                onChange={(event) => setDocumentDescription(event.target.value)}
                placeholder="Descreva brevemente este documento..."
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm leading-6 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
            </label>

            <div>
              <span className="mb-2 block text-sm font-medium text-gray-700">Arquivo PDF *</span>
              <ImageUpload
                images={documentFile}
                fileType="file"
                accept="application/pdf,.pdf"
                multiple={false}
                onFileUploaded={(file) => setDocumentFileName(file.name)}
                setImages={(action) => {
                  const nextFiles = typeof action === "function" ? action(documentFile) : action;
                  setDocumentFile(nextFiles.slice(0, 1));
                  if (nextFiles.length === 0) setDocumentFileName("");
                }}
              />
              {documentFile.length > 0 && (
                <p className="mt-2 truncate text-xs text-gray-500">Arquivo anexado: {documentFileName}</p>
              )}
            </div>

            <div className="flex justify-end border-t border-gray-100 pt-4">
              <button type="submit" disabled={isSaving} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
                <Plus size={16} /> {isSaving ? "Salvando..." : editingDocumentId ? "Salvar documento" : "Adicionar documento"}
              </button>
            </div>
          </form>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-gray-900">Documentos cadastrados ({documents.length})</h2>
            {documents.length === 0 ? (
              <p className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
                Ainda não há documentos na biblioteca.
              </p>
            ) : documents.map((document) => (
              <article key={document.id} className="flex flex-col gap-4 rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-200 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <FileText size={22} className="mt-1 shrink-0 text-primary" />
                  <div className="min-w-0">
                    <h3 className="font-semibold text-gray-900">{document.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-gray-600">{document.description || "Sem descrição"}</p>
                    <p className="mt-2 truncate text-xs text-gray-500">{document.fileName}</p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => editDocument(document)} className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    <Pencil size={15} /> Editar
                  </button>
                  <button type="button" disabled={deletingId === document.id} onClick={() => deleteItem("documents", document.id)} className="inline-flex items-center gap-1 rounded-lg border border-red-100 px-3 py-2 text-sm text-red-700 hover:bg-red-50 disabled:opacity-60">
                    <Trash2 size={15} /> Remover
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
