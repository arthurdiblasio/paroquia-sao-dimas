import { prisma } from "lib/prisma";

export async function GET() {
  const [photoEvents, documents] = await Promise.all([
    prisma.parishLibraryPhotoEvent.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.parishLibraryDocument.findMany({
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return Response.json({ photoEvents, documents });
}
