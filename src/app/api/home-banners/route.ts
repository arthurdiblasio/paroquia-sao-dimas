import { prisma } from "lib/prisma";
import { getAuthenticatedUserId } from "@/lib/auth";

export async function GET() {
  const banners = await prisma.homeBanner.findMany({ orderBy: { position: "asc" } });
  return Response.json(banners);
}

export async function PUT(req: Request) {
  if (!(await getAuthenticatedUserId())) {
    return Response.json({ error: "Não autorizado." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const banners = body?.banners;
  if (!Array.isArray(banners) || banners.length > 6) {
    return Response.json({ error: "Cadastre até 6 banners." }, { status: 400 });
  }

  const normalized = banners.map((banner: { imageUrl?: unknown; position?: unknown }) => ({
    imageUrl: typeof banner.imageUrl === "string" ? banner.imageUrl.trim() : "",
    position: Number(banner.position),
  }));
  if (normalized.some((banner) => !banner.imageUrl || !Number.isInteger(banner.position) || banner.position < 1 || banner.position > 6) ||
      new Set(normalized.map((banner) => banner.position)).size !== normalized.length) {
    return Response.json({ error: "Cada banner precisa de imagem e posição única entre 1 e 6." }, { status: 400 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.homeBanner.deleteMany();
    if (normalized.length) await tx.homeBanner.createMany({ data: normalized });
  });
  return Response.json(await prisma.homeBanner.findMany({ orderBy: { position: "asc" } }));
}
