import Image from "next/image";
import { Baby, Calendar, Cross, MapPin } from "lucide-react";
import { fetchInternalApi } from "@/lib/internal-api";

type PriestItem = {
  id: string;
  name: string;
  birthDate: string;
  birthCity: string;
  birthState: string | null;
  photoUrl: string | null;
  startDate: string;
  endDate: string | null;
  deathDate: string | null;
  termStartYear: number | null;
  termEndYear: number | null;
  isCurrent: boolean;
  achievements: string | null;
};

export default async function ParocosPage() {
  const priests = await fetchInternalApi<PriestItem[]>("/api/padres");

  return (
    <div className="bg-white text-slate-900">
      <section className="mx-auto max-w-310 px-6 py-10 lg:px-10">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-primary">
              Párocos
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-slate-900">
              Históricos dos Párocos
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">
              Conheça os párocos que já passaram pela nossa paróquia.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {priests.map((priest) => (
            <div
              key={priest.id}
              className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200"
            >
              {priest.photoUrl ? (
                <Image
                  src={priest.photoUrl}
                  alt={priest.name}
                  width={400}
                  height={300}
                  className="h-56 w-full object-cover"
                />
              ) : null}
              <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h2 className="text-xl font-semibold text-gray-900">{priest.name}</h2>
                  {priest.isCurrent && (
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      Pároco atual
                    </span>
                  )}
                </div>
                <div className="mt-4 space-y-2 text-sm text-gray-600">
                  <p className="flex items-start gap-2">
                    <Baby size={16} className="mt-0.5 shrink-0 text-primary" />
                    <span>
                      Nascimento: {new Date(priest.birthDate).toLocaleDateString("pt-BR")}
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-primary" />
                    <span>
                      Natural de {priest.birthCity}
                      {priest.birthState ? `, ${priest.birthState}` : ""}
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Calendar size={16} className="mt-0.5 shrink-0 text-primary" />
                    <span>
                      Gestão: {priest.termStartYear ?? new Date(priest.startDate).getFullYear()} a{" "}
                      {priest.isCurrent
                        ? "atualidade"
                        : priest.termEndYear ?? (priest.endDate ? new Date(priest.endDate).getFullYear() : "não informado")}
                    </span>
                  </p>
                  {priest.deathDate && (
                    <p className="flex items-center gap-2">
                      <Cross size={16} className="shrink-0 text-primary" />
                      Falecimento: {new Date(priest.deathDate).toLocaleDateString("pt-BR")}
                    </p>
                  )}
                </div>

                {priest.achievements?.trim() && (
                  <details className="mt-5 border-t border-gray-100 pt-4">
                    <summary className="cursor-pointer text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                      Principais feitos na paróquia
                    </summary>
                    <div className="mt-3 space-y-3 text-sm leading-7 text-gray-600">
                      {priest.achievements
                        .split(/\n\s*\n/)
                        .map((paragraph) => paragraph.trim())
                        .filter(Boolean)
                        .map((paragraph, index) => (
                          <p key={index}>{paragraph}</p>
                        ))}
                    </div>
                  </details>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
