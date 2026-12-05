import { prisma } from "lib/prisma";
import { parsePhotoEvent } from "@/lib/parish-library";

export async function POST(req: Request) {
  const parsed = parsePhotoEvent(await req.json());

  if ("error" in parsed) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  const event = await prisma.parishLibraryPhotoEvent.create({
    data: parsed.data,
  });

  return Response.json(event, { status: 201 });
}
