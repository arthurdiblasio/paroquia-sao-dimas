import { BookMarked } from "lucide-react";

import { ParishLibraryTabs } from "@/components/site/parish-library-tabs";
import type {
  ParishLibraryDocument,
  ParishLibraryPhotoEvent,
} from "@/lib/parish-library-types";
import { fetchInternalApi } from "@/lib/internal-api";

export default async function ParishLibraryPage() {
  const library = await fetchInternalApi<{
    photoEvents: ParishLibraryPhotoEvent[];
    documents: ParishLibraryDocument[];
  }>("/api/parish-library");

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <section className="bg-primary text-white">
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
            <BookMarked size={15} /> Acervo paroquial
          </p>
          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">Biblioteca da Paróquia</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">
            Recordações dos encontros da comunidade e documentos importantes da nossa caminhada.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <ParishLibraryTabs
          photoEvents={library.photoEvents}
          documents={library.documents}
        />
      </section>
    </div>
  );
}
