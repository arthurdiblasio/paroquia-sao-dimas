"use client"

import { FormEvent, useEffect, useMemo, useState } from "react"
import type { SetStateAction } from "react"
import { FileDown, Pencil, Plus, Search, Trash2, X } from "lucide-react"
import { ImageUpload } from "@/components/ui/image-upload"

type CalendarEvent = {
  id: string
  title: string
  description: string | null
  startDate: string
  endDate: string
  documentUrl: string | null
  documentName: string | null
}

type EventForm = {
  title: string
  description: string
  startDate: string
  endDate: string
  documentUrl: string
  documentName: string
}

const emptyForm: EventForm = {
  title: "",
  description: "",
  startDate: "",
  endDate: "",
  documentUrl: "",
  documentName: "",
}

function dateInputValue(value: string) {
  return value.slice(0, 10)
}

function formatEventDate(startDate: string, endDate: string) {
  const formatter = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeZone: "UTC",
  })
  const start = formatter.format(new Date(startDate))
  const end = formatter.format(new Date(endDate))
  return start === end ? start : `${start} a ${end}`
}

function overlapsDateFilter(
  event: CalendarEvent,
  fromDate: string,
  toDate: string,
) {
  const start = dateInputValue(event.startDate)
  const end = dateInputValue(event.endDate)
  return (!fromDate || end >= fromDate) && (!toDate || start <= toDate)
}

export function ParishCalendarManager() {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [form, setForm] = useState<EventForm>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [search, setSearch] = useState("")
  const [fromDate, setFromDate] = useState("")
  const [toDate, setToDate] = useState("")

  async function loadEvents() {
    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/parish-calendar?manage=true")
      const data = (await response.json()) as
        | CalendarEvent[]
        | { error?: string }
      if (!response.ok || !Array.isArray(data)) {
        throw new Error(
          "error" in data
            ? data.error
            : "Não foi possível carregar os eventos.",
        )
      }
      setEvents(data)
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Não foi possível carregar os eventos.",
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadEvents()
  }, [])

  const filteredEvents = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("pt-BR")
    return events.filter((event) => {
      const matchesText =
        !normalizedSearch ||
        event.title.toLocaleLowerCase("pt-BR").includes(normalizedSearch) ||
        (event.description ?? "")
          .toLocaleLowerCase("pt-BR")
          .includes(normalizedSearch)

      return (
        matchesText && overlapsDateFilter(event, fromDate, toDate)
      )
    })
  }, [events, fromDate, search, toDate])

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
    setIsModalOpen(false)
  }

  function openNewEvent() {
    setForm(emptyForm)
    setEditingId(null)
    setError("")
    setNotice("")
    setIsModalOpen(true)
  }

  function startEditing(event: CalendarEvent) {
    setForm({
      title: event.title,
      description: event.description ?? "",
      startDate: dateInputValue(event.startDate),
      endDate: dateInputValue(event.endDate),
      documentUrl: event.documentUrl ?? "",
      documentName: event.documentName ?? "",
    })
    setEditingId(event.id)
    setError("")
    setNotice("")
    setIsModalOpen(true)
  }

  async function saveEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError("")
    setNotice("")

    try {
      const response = await fetch(
        editingId ? `/api/parish-calendar/${editingId}` : "/api/parish-calendar",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        },
      )
      const data = (await response.json()) as { error?: string }
      if (!response.ok) {
        throw new Error(data.error ?? "Não foi possível salvar o evento.")
      }

      resetForm()
      setNotice(editingId ? "Evento atualizado." : "Evento cadastrado.")
      await loadEvents()
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Não foi possível salvar o evento.",
      )
    } finally {
      setSaving(false)
    }
  }

  async function deleteEvent(event: CalendarEvent) {
    if (!window.confirm(`Deseja excluir o evento "${event.title}"?`)) {
      return
    }

    setError("")
    setNotice("")
    try {
      const response = await fetch(`/api/parish-calendar/${event.id}`, {
        method: "DELETE",
      })
      const data = (await response.json()) as { error?: string }
      if (!response.ok) {
        throw new Error(data.error ?? "Não foi possível excluir o evento.")
      }
      if (editingId === event.id) {
        resetForm()
      }
      setNotice("Evento excluído.")
      await loadEvents()
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Não foi possível excluir o evento.",
      )
    }
  }

  function setDocument(action: SetStateAction<string[]>) {
    setForm((current) => {
      const currentUrls = current.documentUrl ? [current.documentUrl] : []
      const urls = typeof action === "function" ? action(currentUrls) : action

      return {
        ...current,
        documentUrl: urls[0] ?? "",
        documentName: urls.length ? current.documentName : "",
      }
    })
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Calendário paroquial
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Gerencie os eventos e documentos da programação.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewEvent}
          className="inline-flex items-center gap-2 rounded-md bg-[#092070] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
        >
          <Plus size={18} />
          Adicionar evento
        </button>
      </header>

      {error && !isModalOpen && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-md bg-green-50 p-3 text-sm text-green-700">
          {notice}
        </p>
      )}

      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_repeat(2,minmax(160px,220px))]">
          <div className="relative self-end">
            <label htmlFor="calendar-event-search" className="sr-only">
              Buscar por nome ou descrição
            </label>
            <Search
              aria-hidden="true"
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              id="calendar-event-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nome ou descrição"
              className="h-12 w-full rounded-md border border-gray-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#092070] focus:ring-2 focus:ring-[#092070]/20"
            />
          </div>
          <label className="text-sm text-gray-600">
            De
            <input
              type="date"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-sm text-gray-600">
            Até
            <input
              type="date"
              value={toDate}
              onChange={(event) => setToDate(event.target.value)}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </label>
        </div>
        {fromDate && toDate && fromDate > toDate && (
          <p className="mt-2 text-sm text-amber-700">
            A data inicial do filtro é posterior à data final.
          </p>
        )}
      </section>

      <section aria-label="Eventos cadastrados" className="space-y-3">
        {loading ? (
          <p className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500">
            Carregando eventos...
          </p>
        ) : filteredEvents.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
            {events.length
              ? "Nenhum evento corresponde aos filtros."
              : "Nenhum evento cadastrado."}
          </p>
        ) : (
          filteredEvents.map((event) => (
            <article
              key={event.id}
              className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold text-gray-900">{event.title}</h2>
                <p className="mt-1 text-sm font-medium text-[#092070]">
                  {formatEventDate(event.startDate, event.endDate)}
                </p>
                {event.description && (
                  <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">
                    {event.description}
                  </p>
                )}
                {event.documentUrl && event.documentName && (
                  <a
                    href={event.documentUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-[#092070] hover:underline"
                  >
                    <FileDown size={16} />
                    {event.documentName}
                  </a>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-4">
                <button
                  type="button"
                  onClick={() => startEditing(event)}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[#092070]"
                >
                  <Pencil size={16} />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => void deleteEvent(event)}
                  className="inline-flex items-center gap-1 text-sm font-medium text-red-600"
                >
                  <Trash2 size={16} />
                  Excluir
                </button>
              </div>
            </article>
          ))
        )}
      </section>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              resetForm()
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="calendar-event-modal-title"
            className="my-auto max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            <header className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
              <h2
                id="calendar-event-modal-title"
                className="text-xl font-semibold text-gray-900"
              >
                {editingId ? "Editar evento" : "Adicionar evento"}
              </h2>
              <button
                type="button"
                disabled={saving}
                onClick={resetForm}
                aria-label="Fechar"
                className="rounded-md p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </header>

            <form onSubmit={saveEvent} className="space-y-5 p-6">
              <label className="block text-sm font-medium text-gray-700">
                Título
                <input
                  required
                  maxLength={160}
                  value={form.title}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      title: event.target.value,
                    }))
                  }
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 font-normal"
                />
              </label>

              <label className="block text-sm font-medium text-gray-700">
                Descrição / informações
                <textarea
                  maxLength={5000}
                  rows={4}
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 font-normal"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-gray-700">
                  Data inicial
                  <input
                    required
                    type="date"
                    value={form.startDate}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        startDate: event.target.value,
                      }))
                    }
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 font-normal"
                  />
                </label>
                <label className="block text-sm font-medium text-gray-700">
                  Data final
                  <input
                    required
                    type="date"
                    value={form.endDate}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        endDate: event.target.value,
                      }))
                    }
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 font-normal"
                  />
                </label>
              </div>
              <p className="-mt-3 text-xs text-gray-500">
                Um evento pode durar no máximo 15 dias, contando as datas inicial e final.
              </p>

              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700">
                  Documento para download (opcional)
                </p>
                <ImageUpload
                  images={form.documentUrl ? [form.documentUrl] : []}
                  fileType="file"
                  accept=".pdf,application/pdf"
                  multiple={false}
                  setImages={setDocument}
                  onFileUploaded={(file) =>
                    setForm((current) => ({
                      ...current,
                      documentName: file.name,
                    }))
                  }
                />
                {form.documentUrl && form.documentName && (
                  <p className="text-xs text-gray-500">
                    Documento anexado: {form.documentName}
                  </p>
                )}
              </div>

              {error && (
                <p role="alert" className="text-sm text-red-600">
                  {error}
                </p>
              )}

              <footer className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  disabled={saving}
                  onClick={resetForm}
                  className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-md bg-[#092070] px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
                >
                  {saving
                    ? "Salvando..."
                    : editingId
                      ? "Salvar alterações"
                      : "Cadastrar evento"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}
