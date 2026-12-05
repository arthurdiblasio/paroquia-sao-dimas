export function parseChurchHistoryBody(input: unknown) {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { error: "Os dados do acontecimento são inválidos." } as const;
  }

  const body = input as Record<string, unknown>;
  const year = Number(body.year);
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() || null : null;
  const currentYear = new Date().getFullYear();

  if (!Number.isInteger(year) || year < 1000 || year > currentYear) {
    return { error: "Informe um ano válido para o acontecimento." } as const;
  }

  if (!title) {
    return { error: "Informe o título do acontecimento." } as const;
  }

  const rawPhotos: unknown = body.photos ?? [];
  if (!Array.isArray(rawPhotos)) {
    return { error: "A lista de fotos é inválida." } as const;
  }

  const photos: string[] = [];
  for (const photo of rawPhotos) {
    if (typeof photo !== "string") {
      return { error: "A lista de fotos é inválida." } as const;
    }

    const normalizedPhoto = photo.trim();
    if (normalizedPhoto) photos.push(normalizedPhoto);
  }

  if (photos.some((photo) => !/^https?:\/\//i.test(photo))) {
    return { error: "Uma ou mais fotos possuem um endereço inválido." } as const;
  }

  return { data: { year, title, description, photos } } as const;
}
