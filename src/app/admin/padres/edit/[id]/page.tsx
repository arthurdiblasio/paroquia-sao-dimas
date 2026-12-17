import { notFound } from "next/navigation"

import { PriestForm } from "@/components/admin/priest-form"
import { fetchInternalApiOrNull } from "@/lib/internal-api"

type PriestItem = {
  id: string
  name: string
  birthDate: string
  birthCity: string
  birthState: string | null
  photoUrl: string | null
  startDate: string
  endDate: string | null
  deathDate: string | null
  termStartYear: number | null
  termEndYear: number | null
  isCurrent: boolean
  achievements: string | null
}

function toDateInput(value: string | null) {
  return value ? value.slice(0, 10) : ""
}

type Props = {
  params: Promise<{ id: string }>
}

export default async function EditPriestPage({ params }: Props) {
  const { id } = await params
  const priest = await fetchInternalApiOrNull<PriestItem>(`/api/padres/${id}`)

  if (!priest) {
    notFound()
  }

  const startYear = priest.termStartYear ?? new Date(priest.startDate).getUTCFullYear()
  const endYear = priest.termEndYear ?? (priest.endDate ? new Date(priest.endDate).getUTCFullYear() : null)

  return (
    <PriestForm
      mode="edit"
      priestId={priest.id}
      initialValues={{
        name: priest.name,
        birthDate: toDateInput(priest.birthDate),
        birthCity: priest.birthCity,
        birthState: priest.birthState ?? "",
        photoUrl: priest.photoUrl ?? "",
        startYear: String(startYear),
        endYear: endYear === null ? "" : String(endYear),
        isCurrent: priest.isCurrent,
        deathDate: toDateInput(priest.deathDate),
        achievements: priest.achievements ?? "",
      }}
    />
  )
}
