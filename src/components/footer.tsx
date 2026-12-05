import Link from "next/link"
import { Instagram, Facebook, Youtube } from "lucide-react"
import Image from "next/image"

export default function Footer() {
  return (
    <footer className="bg-primary text-white mt-20">
      <div className="mx-auto max-w-[1200px] px-6 py-12 grid gap-10 md:grid-cols-3">

        {/* Navegação */}
        <div className="space-y-4 md:col-span-2">
          <h3 className="text-lg font-semibold">Navegação</h3>

          <nav className="flex flex-col gap-2 text-sm">
            <Link href="/">Início</Link>
            <Link href="/noticias">Notícias</Link>
            <Link href="/igrejas">Comunidades</Link>
            <Link href="/historia">História da Paróquia</Link>
            <Link href="/biblioteca">Biblioteca</Link>
            <Link href="/missas">Missas</Link>
            <Link href="/pastorais">Pastorais</Link>
            <Link href="/prestacao-contas">Prestação de Contas</Link>
            <Link href="/agendamentos">Agendamentos</Link>
          </nav>
        </div>

        {/* Redes sociais */}
        <div className="space-y-4 md:col-span-1">
          <h3 className="text-lg font-semibold">Redes Sociais</h3>

          <div className="flex gap-4">
            <a href="https://www.instagram.com/paroquiasaodimasvj" target="_blank" rel="noreferrer noopener" className="hover:text-secondary">
              <Instagram size={22} />
            </a>

            <a href="https://www.facebook.com/paroquiasaodimasvj" target="_blank" rel="noreferrer noopener" className="hover:text-secondary">
              <Facebook size={22} />
            </a>

            <a href="https://www.youtube.com/@paroquiasaodimasvj" target="_blank" rel="noreferrer noopener" className="hover:text-secondary">
              <Youtube size={22} />
            </a>
          </div>
          <div className="w-full align-middle">
            <Image
              src="/logo.png"
              alt="Paróquia São Dimas"
              width={40}
              height={40}
            />
          </div>
        </div>
      </div>

      {/* Linha inferior */}
      <div className="border-t border-white/20">
        <div className="mx-auto max-w-[1200px] px-6 py-4 text-center text-sm">
          © {new Date().getFullYear()} Paróquia São Dimas — Desenvolvido por{" "}
          <a href="https://diblasiotech.com.br/" target="_blank" rel="noreferrer noopener" className="hover:text-secondary/80 text-secondary">
            Di Blasio Tech
          </a>
        </div>
      </div>
    </footer>
  )
}