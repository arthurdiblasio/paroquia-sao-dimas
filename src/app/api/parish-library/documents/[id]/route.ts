import { prisma } from "lib/prisma";
import { parseLibraryDocument } from "@/lib/parish-library";

type Props = {
  params: Promise<{ id: string }>;
};

export async function PUT(req: Request, { params }: Props) {
  const { id } = await params;
  const parsed = parseLibraryDocument(await req.json());

  if ("error" in parsed) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  const result = await prisma.parishLibraryDocument.updateMany({
    where: { id },
    data: parsed.data,
  });

  if (result.count === 0) {
    return Response.json({ error: "Documento não encontrado." }, { status: 404 });
  }

  return Response.json(await prisma.parishLibraryDocument.findUniqueOrThrow({ where: { id } }));
}

export async function DELETE(_req: Request, { params }: Props) {
  const { id } = await params;
  const result = await prisma.parishLibraryDocument.deleteMany({ where: { id } });

  if (result.count === 0) {
    return Response.json({ error: "Documento não encontrado." }, { status: 404 });
  }

  return Response.json({ success: true });
}
