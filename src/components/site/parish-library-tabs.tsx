"use client";

import { ExternalLink, FileText, Images } from "lucide-react";
import { useState } from "react";

import type {
  ParishLibraryDocument,
  ParishLibraryPhotoEvent,
} from "@/lib/parish-library-types";

type Props = {
  photoEvents: ParishLibraryPhotoEvent[];
  documents: ParishLibraryDocument[];
};

export function ParishLibraryTabs({ photoEvents, documents }: Props) {
  const [activeTab, setActiveTab] = useState<"photos" | "documents">("photos");

  return (
    <>
      <div role="tablist" aria-label="Biblioteca da Paróquia" className="flex border-b border-slate-200">
        <button
          type="button"
          role="tab"
          id="parish-library-photos-tab"
          aria-selected={activeTab === "photos"}
          aria-controls="parish-library-photos-panel"
          onClick={() => setActiveTab("photos")}
          className={`inline-flex flex-1 items-center justify-center gap-2 border-b-2 px-4 py-4 text-sm font-semibold sm:flex-none sm:px-8 ${
            activeTab === "photos" ? "border-primary text-primary" : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Images size={17} /> Fotos
        </button>
        <button
          type="button"
          role="tab"
          id="parish-library-documents-tab"
          aria-selected={activeTab === "documents"}
          aria-controls="parish-library-documents-panel"
          onClick={() => setActiveTab("documents")}
          className={`inline-flex flex-1 items-center justify-center gap-2 border-b-2 px-4 py-4 text-sm font-semibold sm:flex-none sm:px-8 ${
            activeTab === "documents" ? "border-primary text-primary" : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <FileText size={17} /> Documentos
        </button>
      </div>

      {activeTab === "photos" ? (
        <section
          id="parish-library-photos-panel"
          role="tabpanel"
          aria-labelledby="parish-library-photos-tab"
          className="rounded-b-3xl bg-white p-5 shadow-sm sm:p-8"
        >
          {photoEvents.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">Ainda não há álbuns de fotos na biblioteca.</p>
          ) : (
            <div className="space-y-10">
              {photoEvents.map((event) => (
                <article key={event.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white sm:rounded-3xl">
                  {event.coverImageUrl && event.photos[0] && (
                    <a
                      href={event.photos[0]}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={`Abrir fotos de ${event.title}`}
                      className="group relative block aspect-[16/8] overflow-hidden bg-slate-100"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={event.coverImageUrl}
                        alt={`Capa do evento ${event.title}`}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span className="absolute bottom-3 right-3 rounded-full bg-slate-950/75 px-3 py-1.5 text-xs font-semibold text-white">
                        Clique para abrir as fotos
                      </span>
                    </a>
                  )}
                  <div className="p-5 sm:p-7">
                    <h2 className="text-xl font-bold text-slate-900">{event.title}</h2>
                    {event.description && (
                      <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">{event.description}</p>
                    )}
                    <div className="mt-5 flex flex-wrap gap-2">
                      {event.photos.map((photo, index) => (
                        <a
                          key={`${photo}-${index}`}
                          href={photo}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90"
                        >
                          <ExternalLink size={15} />
                          {event.photos.length === 1 ? "Acessar fotos do evento" : `Acessar link ${index + 1}`}
                        </a>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section
          id="parish-library-documents-panel"
          role="tabpanel"
          aria-labelledby="parish-library-documents-tab"
          className="rounded-b-3xl bg-white p-5 shadow-sm sm:p-8"
        >
          {documents.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">Ainda não há documentos disponíveis na biblioteca.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {documents.map((document) => (
                <article key={document.id} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 p-5">
                  <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/5 text-primary">
                      <FileText size={22} />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-semibold text-slate-900">{document.title}</h2>
                      {document.description && (
                        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                          {document.description}
                        </p>
                      )}
                      <p className="mt-2 truncate text-xs text-slate-500">{document.fileName}</p>
                    </div>
                  </div>
                  <a
                    href={document.fileUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-5 inline-flex w-fit items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90"
                  >
                    Abrir documento <ExternalLink size={15} />
                  </a>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </>
  );
}
