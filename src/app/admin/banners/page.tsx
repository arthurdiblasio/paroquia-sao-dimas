import { HomeBannersManager } from "@/components/admin/home-banners-manager";
import { fetchInternalApi } from "@/lib/internal-api";

type Banner = { id: string; imageUrl: string; position: number };

export default async function HomeBannersAdminPage() {
  const banners = await fetchInternalApi<Banner[]>("/api/home-banners");
  return <HomeBannersManager initialBanners={banners} />;
}
