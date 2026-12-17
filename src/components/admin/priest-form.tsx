"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { ImageUpload } from "@/components/ui/image-upload"
import { Input } from "@/components/ui/input"

type PriestFormValues = {
  name: string
  birthDate: string
  birthCity: string
  birthState: string
  photoUrl: string
  startYear: string
  endYear: string
  isCurrent: boolean
  deathDate: string
  achievements: string
}

type Props = {
  mode: "create" | "edit"
  priestId?: string
  initialValues?: PriestFormValues
}

const defaultValues: PriestFormValues = {
  name: "",
  birthDate: "",
  birthCity: "",
  birthState: "",
  photoUrl: "",
  startYear: "",
  endYear: "",
  isCurrent: false,
  deathDate: "",
  achievements: "",
}

function getDateInputValue(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

function getPastMaxDate() {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)

  return getDateInputValue(yesterday)
}

function validatePriest(values: PriestFormValues) {
  const currentYear = new Date().getFullYear()

  if (!values.name.trim() || !values.birthDate || !values.birthCity.trim() || !values.birthState.trim() || !values.startYear) {
    return "Preencha o nome, nascimento, cidade e estado ou país de nascimento, e ano inicial da gestão."
  }

  if (values.birthDate >= getDateInputValue(new Date())) {
    return "A data de nascimento precisa ser anterior a hoje."
  }

  const startYear = Number(values.startYear)
  const endYear = values.endYear ? Number(values.endYear) : null
  const birthYear = Number(values.birthDate.slice(0, 4))

  if (!Number.isInteger(startYear) || startYear < 1900 || startYear > currentYear) {
    return "Informe um ano inicial válido para a gestão."
  }

  if (startYear <= birthYear) {
    return "O início da gestão precisa ser posterior ao ano de nascimento."
  }

  if (values.isCurrent && values.endYear) {
    return "Remova o ano final ou desmarque a opção de gestão vigente."
  }

  if (!values.isCurrent && (!endYear || !Number.isInteger(endYear))) {
    return "Informe o ano final ou marque que a gestão ainda está vigente."
  }

  if (endYear !== null && (endYear < startYear || endYear > currentYear)) {
    return "O ano final deve ser igual ou posterior ao ano inicial e não pode ser futuro."
  }

  if (values.deathDate && values.deathDate >= getDateInputValue(new Date())) {
    return "A data de falecimento precisa ser anterior a hoje."
  }

  return null
}

export function PriestForm({ mode, priestId, initialValues = defaultValues }: Props) {
  const router = useRouter()
  const [values, setValues] = useState(initialValues)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const pastMaxDate = getPastMaxDate()
  const currentYear = new Date().getFullYear()

  function updateField<K extends keyof PriestFormValues>(field: K, value: PriestFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function handlePhotoChange(action: React.SetStateAction<string[]>) {
    const nextImages = typeof action === "function"
      ? action(values.photoUrl ? [values.photoUrl] : [])
      : action

    updateField("photoUrl", nextImages[0] ?? "")
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const validationMessage = validatePriest(values)
    if (validationMessage) {
      setErrorMessage(validationMessage)
      return
    }

    setIsSubmitting(true)
    setErrorMessage("")

    try {
      const response = await fetch(mode === "edit" && priestId ? `/api/padres/${priestId}` : "/api/padres", {
        method: mode === "edit" ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          birthDate: values.birthDate,
          birthCity: values.birthCity.trim(),
          birthState: values.birthState.trim(),
          photoUrl: values.photoUrl.trim() || null,
          startYear: Number(values.startYear),
          endYear: values.isCurrent ? null : Number(values.endYear),
          isCurrent: values.isCurrent,
          deathDate: values.deathDate || null,
          achievements: values.achievements.trim(),
        }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => null)
        setErrorMessage(data?.error ?? "Não foi possível salvar o pároco.")
        return
      }

      router.push("/admin/padres")
      router.refresh()
    } catch {
      setErrorMessage("Não foi possível conectar ao servidor. Tente novamente.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          {mode === "create" ? "Cadastrar pároco" : "Editar pároco"}
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Registre a biografia, o período de gestão e os principais feitos do pároco.
        </p>
      </div>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-gray-700">Nome completo *</span>
        <Input
          required
          placeholder="Nome completo"
          value={values.name}
          onChange={(event) => updateField("name", event.target.value)}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-gray-700">Data de nascimento *</span>
          <Input
            type="date"
            required
            max={pastMaxDate}
            value={values.birthDate}
            onChange={(event) => updateField("birthDate", event.target.value)}
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-gray-700">Cidade onde nasceu *</span>
          <Input
            required
            placeholder="Cidade"
            value={values.birthCity}
            onChange={(event) => updateField("birthCity", event.target.value)}
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-gray-700">Estado ou país de nascimento *</span>
          <Input
            required
            placeholder="MG, RJ, Holanda..."
            value={values.birthState}
            onChange={(event) => updateField("birthState", event.target.value)}
          />
        </label>
      </div>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-gray-700">Foto</span>
        <ImageUpload
          images={values.photoUrl ? [values.photoUrl] : []}
          fileType="image"
          multiple={false}
          setImages={handlePhotoChange}
        />
      </label>

      <section className="space-y-4 rounded-xl border border-gray-200 bg-gray-50/60 p-4 sm:p-5">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Período de gestão</h2>
          <p className="mt-1 text-sm text-gray-600">Informe os anos em que esteve à frente da paróquia.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-700">Ano inicial *</span>
            <Input
              type="number"
              required
              min={1900}
              max={currentYear}
              placeholder="Ex.: 2022"
              value={values.startYear}
              onChange={(event) => updateField("startYear", event.target.value)}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-700">Ano final</span>
            <Input
              type="number"
              min={values.startYear ? Number(values.startYear) : 1900}
              max={currentYear}
              disabled={values.isCurrent}
              required={!values.isCurrent}
              placeholder={values.isCurrent ? "Gestão vigente" : "Ex.: 2024"}
              value={values.endYear}
              onChange={(event) => updateField("endYear", event.target.value)}
            />
          </label>
        </div>

        <label className="flex items-start gap-3 rounded-lg bg-white p-3 text-sm text-gray-700 ring-1 ring-gray-200">
          <input
            type="checkbox"
            checked={values.isCurrent}
            onChange={(event) => {
              updateField("isCurrent", event.target.checked)
              if (event.target.checked) updateField("endYear", "")
            }}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 accent-[#092070]"
          />
          <span>
            <span className="block font-medium">Esta gestão ainda está vigente</span>
            <span className="mt-0.5 block text-xs text-gray-500">
              Marque esta opção para identificar o pároco atual.
            </span>
          </span>
        </label>
      </section>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-gray-700">Principais feitos na paróquia</span>
        <textarea
          rows={9}
          maxLength={20000}
          placeholder={"Descreva as realizações do pároco.\n\nSepare os assuntos em parágrafos para facilitar a leitura."}
          value={values.achievements}
          onChange={(event) => updateField("achievements", event.target.value)}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm leading-7 text-gray-700 shadow-sm outline-none transition focus:border-[#092070] focus:ring-2 focus:ring-[#092070]/10"
        />
        <span className="mt-1 block text-right text-xs text-gray-400">
          {values.achievements.length}/20.000 caracteres
        </span>
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-gray-700">Data de falecimento</span>
        <Input
          type="date"
          max={pastMaxDate}
          value={values.deathDate}
          onChange={(event) => updateField("deathDate", event.target.value)}
        />
      </label>

      {errorMessage && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      <div className="flex justify-end border-t pt-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Salvando..." : "Salvar pároco"}
        </Button>
      </div>
    </form>
  )
}
