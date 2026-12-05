import { prisma } from "lib/prisma";
import { parseLibraryDocument } from "@/lib/parish-library";

export async function POST(req: Request) {
  const parsed = parseLibraryDocument(await req.json());

  if ("error" in parsed) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  const document = await prisma.parishLibraryDocument.create({
    data: parsed.data,
  });

  return Response.json(document, { status: 201 });
}
