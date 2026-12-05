import { ChurchHistoryManager } from "@/components/admin/church-history-manager";
import type { ChurchHistoryEventItem } from "@/lib/church-history-types";
import { fetchInternalApi } from "@/lib/internal-api";

export default async function AdminChurchHistoryPage() {
  const [events, about] = await Promise.all([
    fetchInternalApi<ChurchHistoryEventItem[]>("/api/church-history"),
    fetchInternalApi<{ content: string }>("/api/church-history/about"),
  ]);

  return <ChurchHistoryManager events={events} aboutContent={about.content} />;
}
