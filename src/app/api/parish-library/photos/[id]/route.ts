import { prisma } from "lib/prisma";
import { parsePhotoEvent } from "@/lib/parish-library";

type Props = {
  params: Promise<{ id: string }>;
};

export async function PUT(req: Request, { params }: Props) {
  const { id } = await params;
  const parsed = parsePhotoEvent(await req.json());

  if ("error" in parsed) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  const result = await prisma.parishLibraryPhotoEvent.updateMany({
    where: { id },
    data: parsed.data,
  });

  if (result.count === 0) {
    return Response.json({ error: "Evento não encontrado." }, { status: 404 });
  }

  return Response.json(await prisma.parishLibraryPhotoEvent.findUniqueOrThrow({ where: { id } }));
}

export async function DELETE(_req: Request, { params }: Props) {
  const { id } = await params;
  const result = await prisma.parishLibraryPhotoEvent.deleteMany({ where: { id } });

  if (result.count === 0) {
    return Response.json({ error: "Evento não encontrado." }, { status: 404 });
  }

  return Response.json({ success: true });
}
