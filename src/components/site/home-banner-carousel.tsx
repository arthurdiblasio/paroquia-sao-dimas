"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type Banner = { id: string; imageUrl: string; position: number };

export function HomeBannerCarousel({ banners }: { banners: Banner[] }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (banners.length < 2) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % banners.length), 5000);
    return () => window.clearInterval(timer);
  }, [banners.length]);

  if (!banners.length) return null;
  return (
    <section aria-label="Banners da paróquia" className="relative w-full overflow-hidden bg-slate-100">
      <div className="relative h-[150px] w-full sm:h-[190px] lg:h-[240px]">
        {banners.map((banner, index) => (
          <div key={banner.id} className={`absolute inset-0 transition-opacity duration-700 ${index === active ? "opacity-100" : "pointer-events-none opacity-0"}`} aria-hidden={index !== active}>
            <Image src={banner.imageUrl} alt={`Banner ${index + 1}`} fill priority={index === 0} sizes="100vw" className="object-cover" />
          </div>
        ))}
      </div>
      {banners.length > 1 && <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
        {banners.map((banner, index) => <button key={banner.id} type="button" aria-label={`Exibir banner ${index + 1}`} aria-current={index === active} onClick={() => setActive(index)} className={`h-2.5 rounded-full shadow transition-all ${index === active ? "w-7 bg-white" : "w-2.5 bg-white/65"}`} />)}
      </div>}
    </section>
  );
}
