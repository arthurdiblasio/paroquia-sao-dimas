import { prisma } from "lib/prisma";

const ABOUT_ID = "main";
const MAX_CONTENT_LENGTH = 20000;

export async function GET() {
  const about = await prisma.churchHistoryAbout.findUnique({
    where: { id: ABOUT_ID },
  });

  return Response.json({ content: about?.content ?? "" });
}

export async function PUT(req: Request) {
  const body: unknown = await req.json();

  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body) ||
    typeof (body as Record<string, unknown>).content !== "string"
  ) {
    return Response.json({ error: "O texto sobre a paróquia é inválido." }, { status: 400 });
  }

  const content = ((body as Record<string, string>).content).trim();
  if (content.length > MAX_CONTENT_LENGTH) {
    return Response.json(
      { error: `O texto deve ter no máximo ${MAX_CONTENT_LENGTH} caracteres.` },
      { status: 400 },
    );
  }

  const about = await prisma.churchHistoryAbout.upsert({
    where: { id: ABOUT_ID },
    create: { id: ABOUT_ID, content },
    update: { content },
  });

  return Response.json({ content: about.content });
}
