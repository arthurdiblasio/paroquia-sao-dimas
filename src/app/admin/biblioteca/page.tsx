import { ParishLibraryManager } from "@/components/admin/parish-library-manager";
import type {
  ParishLibraryDocument,
  ParishLibraryPhotoEvent,
} from "@/lib/parish-library-types";
import { fetchInternalApi } from "@/lib/internal-api";

export default async function ParishLibraryAdminPage() {
  const library = await fetchInternalApi<{
    photoEvents: ParishLibraryPhotoEvent[];
    documents: ParishLibraryDocument[];
  }>("/api/parish-library");

  return (
    <ParishLibraryManager
      initialPhotoEvents={library.photoEvents}
      initialDocuments={library.documents}
    />
  );
}
