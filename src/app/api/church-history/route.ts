import { prisma } from "lib/prisma";
import { parseChurchHistoryBody } from "@/lib/church-history";

export async function GET() {
  const events = await prisma.churchHistoryEvent.findMany({
    orderBy: [{ year: "asc" }, { createdAt: "asc" }],
  });

  return Response.json(events);
}

export async function POST(req: Request) {
  const parsed = parseChurchHistoryBody(await req.json());

  if ("error" in parsed) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  const event = await prisma.churchHistoryEvent.create({
    data: parsed.data,
  });

  return Response.json(event, { status: 201 });
}
