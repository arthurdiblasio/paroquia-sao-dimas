import { prisma } from "lib/prisma";
import { parseChurchHistoryBody } from "@/lib/church-history";

type Props = {
  params: Promise<{ id: string }>;
};

export async function PUT(req: Request, { params }: Props) {
  const { id } = await params;
  const parsed = parseChurchHistoryBody(await req.json());

  if ("error" in parsed) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  const existingEvent = await prisma.churchHistoryEvent.findUnique({ where: { id } });

  if (!existingEvent) {
    return Response.json({ error: "Acontecimento não encontrado." }, { status: 404 });
  }

  const event = await prisma.churchHistoryEvent.update({
    where: { id },
    data: parsed.data,
  });

  return Response.json(event);
}

export async function DELETE(_req: Request, { params }: Props) {
  const { id } = await params;
  const result = await prisma.churchHistoryEvent.deleteMany({ where: { id } });

  if (result.count === 0) {
    return Response.json({ error: "Acontecimento não encontrado." }, { status: 404 });
  }

  return Response.json({ success: true });
}
