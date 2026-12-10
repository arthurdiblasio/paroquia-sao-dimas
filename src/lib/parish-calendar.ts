export type ParishCalendarEventInput = {
  title: string
  description: string | null
  startDate: Date
  endDate: Date
  documentUrl: string | null
  documentName: string | null
}

export function getParishCalendarToday(referenceDate = new Date()) {
  const dateParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(referenceDate)
  const part = (type: string) =>
    Number(dateParts.find((item) => item.type === type)?.value)

  return new Date(Date.UTC(part("year"), part("month") - 1, part("day")))
}

export function getParishCalendarWindow(referenceDate = new Date()) {
  const today = getParishCalendarToday(referenceDate)
  const year = today.getUTCFullYear()
  const month = today.getUTCMonth()

  return {
    start: new Date(Date.UTC(year, month - 3, 1)),
    end: new Date(Date.UTC(year, month + 7, 0)),
  }
}

export function parseParishCalendarDate(value: unknown): Date | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null
  }

  const date = new Date(`${value}T00:00:00.000Z`)
  return date.toISOString().slice(0, 10) === value ? date : null
}

export function isWithinParishCalendarWindow(
  date: Date,
  referenceDate = new Date(),
) {
  const { start, end } = getParishCalendarWindow(referenceDate)
  return date >= start && date <= end
}

export function parseParishCalendarEventInput(
  value: unknown,
):
  | { success: true; data: ParishCalendarEventInput }
  | { success: false; error: string } {
  if (!value || typeof value !== "object") {
    return { success: false, error: "Informe os dados do evento." }
  }

  const body = value as Record<string, unknown>
  const title = typeof body.title === "string" ? body.title.trim() : ""
  const description =
    typeof body.description === "string" ? body.description.trim() : ""
  const documentUrl =
    typeof body.documentUrl === "string" ? body.documentUrl.trim() : ""
  const documentName =
    typeof body.documentName === "string" ? body.documentName.trim() : ""
  const startDate = parseParishCalendarDate(body.startDate)
  const endDate = parseParishCalendarDate(body.endDate)

  if (!title) {
    return { success: false, error: "O título do evento é obrigatório." }
  }

  if (title.length > 160) {
    return { success: false, error: "O título deve ter até 160 caracteres." }
  }

  if (description.length > 5000) {
    return { success: false, error: "A descrição deve ter até 5000 caracteres." }
  }

  if (Boolean(documentUrl) !== Boolean(documentName)) {
    return {
      success: false,
      error: "O documento precisa ter um endereço e um nome de arquivo.",
    }
  }

  if (documentUrl) {
    try {
      if (new URL(documentUrl).protocol !== "https:") {
        return {
          success: false,
          error: "O endereço do documento deve usar HTTPS.",
        }
      }
    } catch {
      return { success: false, error: "Informe um endereço válido para o documento." }
    }
  }

  if (documentName.length > 255) {
    return {
      success: false,
      error: "O nome do documento deve ter até 255 caracteres.",
    }
  }

  if (!startDate || !endDate) {
    return { success: false, error: "Informe datas válidas para o evento." }
  }

  const durationInDays =
    (endDate.getTime() - startDate.getTime()) / 86_400_000 + 1

  if (durationInDays < 1) {
    return {
      success: false,
      error: "A data final deve ser igual ou posterior à data inicial.",
    }
  }

  if (durationInDays > 15) {
    return {
      success: false,
      error: "Um evento pode durar no máximo 15 dias.",
    }
  }

  return {
    success: true,
    data: {
      title,
      description: description || null,
      startDate,
      endDate,
      documentUrl: documentUrl || null,
      documentName: documentName || null,
    },
  }
}
