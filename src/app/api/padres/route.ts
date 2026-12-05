import { prisma } from "lib/prisma";

type CreatePriestBody = {
  name?: unknown;
  birthDate?: unknown;
  birthCity?: unknown;
  birthState?: unknown;
  photoUrl?: unknown;
  startYear?: unknown;
  endYear?: unknown;
  isCurrent?: unknown;
  deathDate?: unknown;
  achievements?: unknown;
};

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() || null : null;
}

function parseDate(value: unknown) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
    ? date
    : null;
}

export async function GET() {
  const priests = await prisma.parishPriest.findMany({
    orderBy: [{ termStartYear: "desc" }, { startDate: "desc" }],
  });

  return Response.json(priests);
}

export async function POST(req: Request) {
  const body: unknown = await req.json();
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return Response.json({ error: "Os dados do pároco são inválidos." }, { status: 400 });
  }

  const data = body as CreatePriestBody;
  const name = normalizeString(data.name);
  const birthCity = normalizeString(data.birthCity);
  const birthState = normalizeString(data.birthState);
  const photoUrl = normalizeString(data.photoUrl);
  const achievements = normalizeString(data.achievements);
  const birthDate = parseDate(data.birthDate);
  const deathDate = data.deathDate ? parseDate(data.deathDate) : null;
  const startYear = Number(data.startYear);
  const endYear = data.endYear === null || data.endYear === undefined || data.endYear === ""
    ? null
    : Number(data.endYear);
  const isCurrent = data.isCurrent === true;
  const currentYear = new Date().getFullYear();

  if (!name || !birthCity || !birthState || !birthDate || !Number.isInteger(startYear)) {
    return Response.json(
      { error: "Informe nome, data, cidade e estado ou país de nascimento, e ano inicial da gestão." },
      { status: 400 },
    );
  }

  if (data.deathDate && !deathDate) {
    return Response.json({ error: "A data de falecimento é inválida." }, { status: 400 });
  }

  const today = new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`);
  if (birthDate >= today) {
    return Response.json({ error: "A data de nascimento precisa ser anterior a hoje." }, { status: 400 });
  }

  if (deathDate && deathDate >= today) {
    return Response.json({ error: "A data de falecimento precisa ser anterior a hoje." }, { status: 400 });
  }

  if (startYear < 1900 || startYear > currentYear || startYear <= birthDate.getUTCFullYear()) {
    return Response.json({ error: "O ano inicial da gestão é inválido." }, { status: 400 });
  }

  if (isCurrent && endYear !== null) {
    return Response.json(
      { error: "Uma gestão vigente não pode ter ano final." },
      { status: 400 },
    );
  }

  if (!isCurrent && (!Number.isInteger(endYear) || endYear! < startYear || endYear! > currentYear)) {
    return Response.json(
      { error: "Informe um ano final válido ou marque a gestão como vigente." },
      { status: 400 },
    );
  }

  if (typeof data.achievements !== "undefined" && typeof data.achievements !== "string") {
    return Response.json({ error: "O texto dos feitos é inválido." }, { status: 400 });
  }

  if (achievements && achievements.length > 20000) {
    return Response.json({ error: "Os feitos devem ter no máximo 20.000 caracteres." }, { status: 400 });
  }

  if (photoUrl && !/^https?:\/\//i.test(photoUrl)) {
    return Response.json({ error: "O endereço da foto é inválido." }, { status: 400 });
  }

  const startDate = new Date(Date.UTC(startYear, 0, 1));
  const endDate = endYear === null ? null : new Date(Date.UTC(endYear, 11, 31));
  const priest = await prisma.parishPriest.create({
    data: {
      name,
      birthDate,
      birthCity,
      birthState,
      photoUrl,
      startDate,
      endDate,
      deathDate,
      termStartYear: startYear,
      termEndYear: endYear,
      isCurrent,
      achievements,
    },
  });

  return Response.json(priest, { status: 201 });
}
