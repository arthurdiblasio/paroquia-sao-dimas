"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"
import {
  getParishCalendarToday,
  getParishCalendarWindow,
} from "@/lib/parish-calendar"

type CalendarEvent = {
  id: string
  title: string
  startDate: string
  endDate: string
}

const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
const monthFormatter = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10)
}

function getBrowseMonths() {
  const { start, end } = getParishCalendarWindow()
  return {
    first: new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1)),
    last: new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 1)),
  }
}

export function ParishCalendar() {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState("")
  const [month, setMonth] = useState(() => {
    const today = getParishCalendarToday()
    return new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1))
  })

  useEffect(() => {
    let active = true
    fetch("/api/parish-calendar")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Não foi possível carregar o calendário.")
        }

        return (await response.json()) as CalendarEvent[]
      })
      .then((data) => {
        if (active) {
          setEvents(data)
          setLoaded(true)
        }
      })
      .catch(() => {
        if (active) {
          setError("Não foi possível carregar o calendário no momento.")
          setLoaded(true)
        }
      })

    return () => {
      active = false
    }
  }, [])

  const monthStart = new Date(
    Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), 1),
  )
  const dayCount = new Date(
    Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0),
  ).getUTCDate()
  const startWeekday = monthStart.getUTCDay()
  const { first, last } = getBrowseMonths()
  const canGoBack = month > first
  const canGoForward = month < last

  const eventsByDate = new Map<string, CalendarEvent[]>()
  for (const event of events) {
    const start = new Date(event.startDate)
    const end = new Date(event.endDate)
    for (
      let date = new Date(
        Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()),
      );
      date <= end;
      date.setUTCDate(date.getUTCDate() + 1)
    ) {
      const key = dateKey(date)
      const items = eventsByDate.get(key) ?? []
      items.push(event)
      eventsByDate.set(key, items)
    }
  }

  const days = Array.from({ length: startWeekday + dayCount }, (_, index) => {
    if (index < startWeekday) {
      return null
    }

    return index - startWeekday + 1
  })

  const monthTitle = monthFormatter.format(monthStart)

  return (
    <section
      id="parish-calendar"
      aria-labelledby="parish-calendar-title"
      className="bg-[#f8fafc] px-6 py-16 lg:px-10"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#092070]">
              Programação
            </p>
            <h2
              id="parish-calendar-title"
              className="mt-3 flex items-center gap-3 text-3xl font-bold tracking-[-0.03em] text-slate-900"
            >
              <CalendarDays className="h-7 w-7 text-[#df9822]" />
              Calendário paroquial
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Mês anterior"
              disabled={!canGoBack}
              onClick={() =>
                setMonth(
                  new Date(
                    Date.UTC(month.getUTCFullYear(), month.getUTCMonth() - 1, 1),
                  ),
                )
              }
              className="rounded-full border border-slate-200 bg-white p-2 text-slate-700 transition hover:border-[#df9822] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <p className="min-w-36 text-center text-lg font-semibold capitalize text-slate-800">
              {monthTitle}
            </p>
            <button
              type="button"
              aria-label="Próximo mês"
              disabled={!canGoForward}
              onClick={() =>
                setMonth(
                  new Date(
                    Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1),
                  ),
                )
              }
              className="rounded-full border border-slate-200 bg-white p-2 text-slate-700 transition hover:border-[#df9822] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="overflow-visible rounded-3xl border border-slate-200 bg-white p-3 shadow-sm sm:p-6">
          <div className="grid grid-cols-7 border-b border-slate-100 pb-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500 sm:text-sm">
            {weekDays.map((day) => (
              <div key={day} className="py-2">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {days.map((day, index) => {
              if (!day) {
                return (
                  <div
                    key={`empty-${index}`}
                    aria-hidden="true"
                    className="min-h-16 border-b border-slate-100 sm:min-h-24"
                  />
                )
              }

              const date = new Date(
                Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), day),
              )
              const key = dateKey(date)
              const dayEvents = eventsByDate.get(key) ?? []
              const dateLabel = new Intl.DateTimeFormat("pt-BR", {
                dateStyle: "long",
                timeZone: "UTC",
              }).format(date)
              const content = (
                <>
                  <span className="text-sm font-semibold sm:text-base">{day}</span>
                  {dayEvents.length > 0 && (
                    <span className="mt-1 flex justify-center gap-1">
                      {dayEvents.slice(0, 3).map((event) => (
                        <span
                          key={event.id}
                          className="h-1.5 w-1.5 rounded-full bg-[#df9822]"
                        />
                      ))}
                    </span>
                  )}
                  {dayEvents.length > 0 && (
                    <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-52 -translate-x-1/2 rounded-xl bg-slate-900 p-3 text-left text-xs font-medium text-white shadow-xl group-hover:block group-focus-visible:block">
                      <span className="mb-1 block font-semibold text-[#f5bd59]">
                        {dateLabel}
                      </span>
                      {dayEvents.map((event) => (
                        <span key={event.id} className="block py-0.5">
                          {event.title}
                        </span>
                      ))}
                    </span>
                  )}
                </>
              )

              return (
                <div
                  key={key}
                  className="relative flex min-h-16 items-center justify-center border-b border-slate-100 sm:min-h-24"
                >
                  {dayEvents.length > 0 ? (
                    <Link
                      href={`/calendario/${key}`}
                      aria-label={`${dateLabel}: ${dayEvents.map((event) => event.title).join(", ")}`}
                      className="group relative flex h-10 w-10 flex-col items-center justify-center rounded-full text-slate-800 transition hover:bg-[#fff3dc] focus-visible:outline-2 focus-visible:outline-[#092070] sm:h-12 sm:w-12"
                    >
                      {content}
                    </Link>
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center text-sm text-slate-500 sm:h-12 sm:w-12">
                      {day}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
          {error ? (
            <p role="status" className="mt-4 text-sm text-red-600">
              {error}
            </p>
          ) : !loaded ? (
            <p role="status" className="mt-4 text-sm text-slate-500">
              Carregando eventos...
            </p>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              Passe o cursor sobre um dia marcado para ver os eventos. Selecione
              o dia para ver os detalhes.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
