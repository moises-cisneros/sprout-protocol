import { Button } from "@/components/ui/button"
import Link from "next/link"

export function Navigation() {
  return (
    <header className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/">
              <h1 className="text-2xl font-bold text-[#006D77] cursor-pointer">Sprout Protocol</h1>
            </Link>
          </div>
          <nav className="hidden md:flex space-x-8">
            <Link href="/about" className="text-[#333333] hover:text-[#006D77] transition-colors">
              Sobre
            </Link>
            <Link href="/for-partners" className="text-[#333333] hover:text-[#006D77] transition-colors">
              Para Socios
            </Link>
            <Link href="/api-docs" className="text-[#333333] hover:text-[#006D77] transition-colors">
              Documentación API
            </Link>
            <Link href="/contact" className="text-[#333333] hover:text-[#006D77] transition-colors">
              Contacto
            </Link>
            <Link href="/app" target="_blank" rel="noopener noreferrer">
              <Button className="bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white rounded-lg">Lanzar App</Button>
            </Link>
          </nav>
          {/* Mobile menu button */}
          <div className="md:hidden">
            <Link href="/app" target="_blank" rel="noopener noreferrer">
              <Button size="sm" className="bg-[#FF6B35] hover:bg-[#FF6B35]/90 text-white rounded-lg">
                Lanzar App
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}
