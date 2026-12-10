import { getAuthenticatedUserRole } from "@/lib/auth"
import {
  getParishCalendarWindow,
  isWithinParishCalendarWindow,
  parseParishCalendarDate,
  parseParishCalendarEventInput,
} from "@/lib/parish-calendar"
import { prisma } from "lib/prisma"

function canManageCalendar(role: string | null) {
  return role === "ADMIN" || role === "COMUNICACAO"
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)

  if (searchParams.get("manage") === "true") {
    if (!canManageCalendar(await getAuthenticatedUserRole())) {
      return Response.json({ error: "Não autorizado." }, { status: 401 })
    }

    return Response.json(
      await prisma.parishCalendarEvent.findMany({
        orderBy: [{ startDate: "asc" }, { title: "asc" }],
      }),
    )
  }

  const selectedDate = searchParams.get("date")
  if (selectedDate !== null) {
    const date = parseParishCalendarDate(selectedDate)

    if (!date || !isWithinParishCalendarWindow(date)) {
      return Response.json(
        { error: "A data está fora do período disponível no calendário." },
        { status: 400 },
      )
    }

    return Response.json(
      await prisma.parishCalendarEvent.findMany({
        where: {
          startDate: { lte: date },
          endDate: { gte: date },
        },
        orderBy: [{ startDate: "asc" }, { title: "asc" }],
      }),
    )
  }

  const { start, end } = getParishCalendarWindow()
  return Response.json(
    await prisma.parishCalendarEvent.findMany({
      where: {
        startDate: { lte: end },
        endDate: { gte: start },
      },
      orderBy: [{ startDate: "asc" }, { title: "asc" }],
    }),
  )
}

export async function POST(req: Request) {
  if (!canManageCalendar(await getAuthenticatedUserRole())) {
    return Response.json({ error: "Não autorizado." }, { status: 401 })
  }

  const body: unknown = await req.json().catch(() => null)
  const parsed = parseParishCalendarEventInput(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error }, { status: 400 })
  }

  const event = await prisma.parishCalendarEvent.create({
    data: parsed.data,
  })

  return Response.json(event, { status: 201 })
}
