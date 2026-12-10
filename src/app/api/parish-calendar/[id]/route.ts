import { getAuthenticatedUserRole } from "@/lib/auth"
import { parseParishCalendarEventInput } from "@/lib/parish-calendar"
import { prisma } from "lib/prisma"

type Props = {
  params: Promise<{ id: string }>
}

function canManageCalendar(role: string | null) {
  return role === "ADMIN" || role === "COMUNICACAO"
}

export async function PATCH(req: Request, { params }: Props) {
  if (!canManageCalendar(await getAuthenticatedUserRole())) {
    return Response.json({ error: "Não autorizado." }, { status: 401 })
  }

  const { id } = await params
  const body: unknown = await req.json().catch(() => null)
  const parsed = parseParishCalendarEventInput(body)

  if (!parsed.success) {
    return Response.json({ error: parsed.error }, { status: 400 })
  }

  const existingEvent = await prisma.parishCalendarEvent.findUnique({
    where: { id },
    select: { id: true },
  })

  if (!existingEvent) {
    return Response.json({ error: "Evento não encontrado." }, { status: 404 })
  }

  return Response.json(
    await prisma.parishCalendarEvent.update({
      where: { id },
      data: parsed.data,
    }),
  )
}

export async function DELETE(_req: Request, { params }: Props) {
  if (!canManageCalendar(await getAuthenticatedUserRole())) {
    return Response.json({ error: "Não autorizado." }, { status: 401 })
  }

  const { id } = await params
  const result = await prisma.parishCalendarEvent.deleteMany({
    where: { id },
  })

  if (result.count === 0) {
    return Response.json({ error: "Evento não encontrado." }, { status: 404 })
  }

  return Response.json({ success: true })
}
