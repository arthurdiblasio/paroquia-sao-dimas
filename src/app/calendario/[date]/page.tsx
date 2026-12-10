import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, CalendarDays } from "lucide-react"
import { fetchInternalApi } from "@/lib/internal-api"
import {
  isWithinParishCalendarWindow,
  parseParishCalendarDate,
} from "@/lib/parish-calendar"

type CalendarEvent = {
  id: string
  title: string
  description: string | null
  startDate: string
  endDate: string
  documentUrl: string | null
  documentName: string | null
}

type Props = {
  params: Promise<{ date: string }>
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "full",
    timeZone: "UTC",
  }).format(date)
}

export default async function ParishCalendarDayPage({ params }: Props) {
  const { date: dateValue } = await params
  const date = parseParishCalendarDate(dateValue)

  if (!date || !isWithinParishCalendarWindow(date)) {
    notFound()
  }

  const events = await fetchInternalApi<CalendarEvent[]>(
    `/api/parish-calendar?date=${dateValue}`,
  )

  return (
    <section className="mx-auto min-h-[65vh] max-w-4xl px-6 py-16 lg:px-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#092070] hover:text-[#df9822]"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar ao calendário
      </Link>

      <div className="mt-8 flex items-center gap-4">
        <span className="rounded-2xl bg-[#fff3dc] p-3 text-[#092070]">
          <CalendarDays className="h-7 w-7" />
        </span>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#092070]">
            Calendário paroquial
          </p>
          <h1 className="mt-1 text-3xl font-bold capitalize text-slate-900">
            {formatDate(date)}
          </h1>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        {events.length > 0 ? (
          events.map((event) => (
            <article
              key={event.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-xl font-semibold text-slate-900">
                {event.title}
              </h2>
              {event.startDate.slice(0, 10) !== event.endDate.slice(0, 10) && (
                <p className="mt-2 text-sm text-slate-500">
                  De {formatDate(new Date(event.startDate))} até{" "}
                  {formatDate(new Date(event.endDate))}
                </p>
              )}
              {event.description && (
                <p className="mt-4 whitespace-pre-wrap leading-7 text-slate-600">
                  {event.description}
                </p>
              )}
              {event.documentUrl && event.documentName && (
                <a
                  href={event.documentUrl}
                  download={event.documentName}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#092070] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#df9822] hover:text-[#092070]"
                >
                  Baixar {event.documentName}
                </a>
              )}
            </article>
          ))
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">
            Não há eventos cadastrados para este dia.
          </p>
        )}
      </div>
    </section>
  )
}
