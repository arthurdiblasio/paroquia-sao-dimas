import { CalendarClock, MapPin, Phone } from "lucide-react"

const parishAddress = "Rua Tenente Renato César, 53, Cidade Jardim, CEP 30380-110, Belo Horizonte/MG"

export function ParishContactSection() {
  return (
    <section
      aria-label="Informações da Secretaria Paroquial"
      className="mt-24 border-y border-slate-200 bg-white py-8 sm:mt-32 sm:py-10"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-5 sm:grid-cols-3 sm:gap-8 sm:px-8">
        <div className="col-span-2 flex min-w-0 items-start gap-2.5 sm:col-span-1">
          <MapPin size={19} className="mt-0.5 shrink-0 text-secondary" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-950">Secretaria Paroquial</p>
            <a
              href="https://maps.google.com/?q=Rua+Tenente+Renato+C%C3%A9sar,+53,+Cidade+Jardim,+Belo+Horizonte,+MG"
              target="_blank"
              rel="noreferrer noopener"
              className="mt-0.5 block text-xs leading-5 text-slate-600 underline-offset-2 hover:text-primary hover:underline sm:text-sm"
            >
              {parishAddress}
            </a>
          </div>
        </div>

        <a
          href="tel:+553132962465"
          className="flex items-center gap-2.5 text-sm font-semibold text-slate-900 hover:text-primary"
        >
          <Phone size={18} className="shrink-0 text-secondary" aria-hidden="true" />
          <span>
            <span className="block text-[10px] font-medium uppercase tracking-wide text-slate-500 sm:text-xs">
              Telefone
            </span>
            (31) 3296-2465
          </span>
        </a>

        <div className="flex items-center gap-2.5 text-sm text-slate-700">
          <CalendarClock size={18} className="shrink-0 text-secondary" aria-hidden="true" />
          <span>
            <span className="block text-[10px] font-medium uppercase tracking-wide text-slate-500 sm:text-xs">
              Atendimento
            </span>
            Seg. a sex., 8h às 17h
          </span>
        </div>
      </div>
    </section>
  )
}
