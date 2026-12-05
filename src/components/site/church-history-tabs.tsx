"use client";

import Image from "next/image";
import { BookOpen, Camera, Clock3, Cross } from "lucide-react";
import { useState } from "react";

import type { ChurchHistoryEventItem } from "@/lib/church-history-types";

type Props = {
  events: ChurchHistoryEventItem[];
  aboutContent: string;
};

export function ChurchHistoryTabs({ events, aboutContent }: Props) {
  const [activeTab, setActiveTab] = useState<"about" | "timeline">("about");

  return (
    <>
      <div role="tablist" aria-label="História da Paróquia São Dimas" className="flex border-b border-slate-200">
        <button
          type="button"
          role="tab"
          id="church-history-about-tab"
          aria-selected={activeTab === "about"}
          aria-controls="church-history-about-panel"
          onClick={() => setActiveTab("about")}
          className={`inline-flex flex-1 items-center justify-center gap-2 border-b-2 px-3 py-4 text-sm font-semibold transition sm:flex-none sm:px-7 ${
            activeTab === "about"
              ? "border-primary text-primary"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <BookOpen size={17} /> Sobre a paróquia
        </button>
        <button
          type="button"
          role="tab"
          id="church-history-timeline-tab"
          aria-selected={activeTab === "timeline"}
          aria-controls="church-history-timeline-panel"
          onClick={() => setActiveTab("timeline")}
          className={`inline-flex flex-1 items-center justify-center gap-2 border-b-2 px-3 py-4 text-sm font-semibold transition sm:flex-none sm:px-7 ${
            activeTab === "timeline"
              ? "border-primary text-primary"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Clock3 size={17} /> Linha do tempo
        </button>
      </div>

      {activeTab === "about" ? (
        <section
          id="church-history-about-panel"
          role="tabpanel"
          aria-labelledby="church-history-about-tab"
          className="rounded-b-3xl bg-white px-5 py-8 shadow-sm sm:px-10 sm:py-12"
        >
          {aboutContent.trim() ? (
            <div className="mx-auto max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary/65">
                Paróquia São Dimas
              </p>
              <h2 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
                Uma comunidade de fé
              </h2>
              <p className="mt-6 whitespace-pre-line text-base leading-8 text-slate-600">
                {aboutContent}
              </p>
            </div>
          ) : (
            <div className="mx-auto max-w-xl py-8 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/5 text-primary">
                <Cross size={26} />
              </span>
              <h2 className="mt-5 text-xl font-semibold text-slate-900">
                Nossa história continua sendo escrita
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Em breve, vamos compartilhar uma apresentação da Paróquia São Dimas.
              </p>
            </div>
          )}
        </section>
      ) : (
        <section
          id="church-history-timeline-panel"
          role="tabpanel"
          aria-labelledby="church-history-timeline-tab"
          className="rounded-b-3xl bg-white px-5 py-8 shadow-sm sm:px-8 sm:py-10"
        >
          {events.length === 0 ? (
            <div className="py-8 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/5 text-primary">
                <Cross size={26} />
              </span>
              <h2 className="mt-5 text-xl font-semibold text-slate-900">
                Nossa linha do tempo está sendo preparada
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
                Em breve, vamos compartilhar os principais momentos da caminhada da comunidade.
              </p>
            </div>
          ) : (
            <div className="relative space-y-8 before:absolute before:bottom-8 before:left-[1.05rem] before:top-8 before:w-px before:bg-primary/15 sm:space-y-10 sm:before:left-8">
              {events.map((event) => (
                <article key={event.id} className="relative pl-12 sm:pl-20">
                  <span className="absolute left-0 top-5 flex h-9 w-9 items-center justify-center rounded-full border-4 border-white bg-primary text-[10px] font-bold text-white shadow-sm sm:left-[0.9rem] sm:top-7 sm:h-12 sm:w-12 sm:text-xs">
                    {event.year}
                  </span>
                  <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200/80 sm:rounded-3xl">
                    <div className="p-5 sm:p-8">
                      <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary/65">
                        {event.title} · {event.year}
                      </p>
                      {event.description && (
                        <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600 sm:text-base">
                          {event.description}
                        </p>
                      )}
                    </div>

                    {event.photos.length > 0 && (
                      <div className="border-t border-slate-100 p-3 sm:p-5">
                        <p className="mb-3 flex items-center gap-2 px-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                          <Camera size={15} /> Registros da comunidade
                        </p>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
                          {event.photos.map((photo, index) => (
                            <a
                              key={`${photo}-${index}`}
                              href={photo}
                              target="_blank"
                              rel="noreferrer noopener"
                              aria-label={`Abrir foto ${index + 1} de ${event.title}`}
                              className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100"
                            >
                              <Image
                                src={photo}
                                alt={`${event.title} — foto ${index + 1}`}
                                fill
                                sizes="(max-width: 640px) 40vw, (max-width: 1024px) 30vw, 260px"
                                className="object-cover transition duration-500 group-hover:scale-105"
                              />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </>
  );
}
