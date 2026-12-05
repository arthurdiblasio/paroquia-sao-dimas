export type PhotoEventInput = {
  title?: unknown;
  description?: unknown;
  coverImageUrl?: unknown;
  photos?: unknown;
};

export type LibraryDocumentInput = {
  title?: unknown;
  description?: unknown;
  fileUrl?: unknown;
  fileName?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function optionalDescription(value: unknown) {
  return typeof value === "string" ? value.trim() || null : null;
}

export function parsePhotoEvent(input: unknown) {
  if (!isRecord(input)) {
    return { error: "Os dados do evento são inválidos." } as const;
  }

  const title = typeof input.title === "string" ? input.title.trim() : "";
  const description = optionalDescription(input.description);
  const coverImageUrl =
    typeof input.coverImageUrl === "string" ? input.coverImageUrl.trim() : "";
  const rawPhotos: unknown = input.photos ?? [];

  if (!title) {
    return { error: "Informe o nome do evento." } as const;
  }

  if (!/^https?:\/\//i.test(coverImageUrl)) {
    return { error: "Adicione uma foto de capa válida ao evento." } as const;
  }

  if (!Array.isArray(rawPhotos) || rawPhotos.length === 0) {
    return { error: "Adicione pelo menos uma foto ao evento." } as const;
  }

  const photos: string[] = [];
  for (const photo of rawPhotos) {
    if (typeof photo !== "string" || !/^https?:\/\//i.test(photo.trim())) {
      return { error: "Uma ou mais fotos possuem um endereço inválido." } as const;
    }
    photos.push(photo.trim());
  }

  if (title.length > 200 || (description?.length ?? 0) > 5000) {
    return { error: "O título ou a descrição excede o limite permitido." } as const;
  }

  return { data: { title, description, coverImageUrl, photos } } as const;
}

export function parseLibraryDocument(input: unknown) {
  if (!isRecord(input)) {
    return { error: "Os dados do documento são inválidos." } as const;
  }

  const title = typeof input.title === "string" ? input.title.trim() : "";
  const description = optionalDescription(input.description);
  const fileUrl = typeof input.fileUrl === "string" ? input.fileUrl.trim() : "";
  const fileName = typeof input.fileName === "string" ? input.fileName.trim() : "";

  if (!title || !fileUrl || !fileName) {
    return { error: "Informe o título e anexe um documento." } as const;
  }

  if (!/^https?:\/\//i.test(fileUrl)) {
    return { error: "O endereço do documento é inválido." } as const;
  }

  if (!fileName.toLocaleLowerCase("pt-BR").endsWith(".pdf")) {
    return { error: "A biblioteca aceita somente documentos em PDF." } as const;
  }

  if (title.length > 200 || fileName.length > 255 || (description?.length ?? 0) > 5000) {
    return { error: "O título, nome do arquivo ou descrição excede o limite permitido." } as const;
  }

  return { data: { title, description, fileUrl, fileName } } as const;
}
