import { fetchInternalApi } from "@/lib/internal-api";
import { ChurchHistoryTabs } from "@/components/site/church-history-tabs";
import type { ChurchHistoryEventItem } from "@/lib/church-history-types";

export default async function ChurchHistoryPage() {
  const [events, about] = await Promise.all([
    fetchInternalApi<ChurchHistoryEventItem[]>("/api/church-history"),
    fetchInternalApi<{ content: string }>("/api/church-history/about"),
  ]);

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <section className="relative overflow-hidden bg-primary text-white">
        <div className="relative mx-auto max-w-6xl px-5 py-5 sm:px-8 sm:py-8">
          <div className="max-w-3xl">
            <p className="ml-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
              Nossa história
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        <ChurchHistoryTabs events={events} aboutContent={about.content} />
      </section>
    </div>
  );
}
