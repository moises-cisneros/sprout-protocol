'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function Footer() {
  const pathname = usePathname()

  // Hide footer on app pages
  if (pathname?.startsWith('/app')) {
    return null
  }

  return (
    <footer className="bg-neutral-800 text-white mt-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <span className="text-2xl font-bold text-accent-500">Sprout Protocol</span>
            </div>
            <p className="text-neutral-300 mb-4 max-w-md">
              Micro-préstamos descentralizados con scoring crediticio on-chain. 
              Construido sobre EVM + Celestia para transparencia verificable.
            </p>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-white">Recursos</h4>
            <ul className="space-y-2">
              <li>
                <Link 
                  href="/api-docs" 
                  className="text-neutral-300 hover:text-accent-500 transition-colors"
                >
                  API Documentation
                </Link>
              </li>
              <li>
                <a 
                  href="https://github.com/sprout-protocol" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-neutral-300 hover:text-accent-500 transition-colors"
                >
                  GitHub
                </a>
              </li>
              <li>
                <Link 
                  href="/about" 
                  className="text-neutral-300 hover:text-accent-500 transition-colors"
                >
                  Sobre el Protocolo
                </Link>
              </li>
            </ul>
          </div>

          {/* Community */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-white">Comunidad</h4>
            <ul className="space-y-2">
              <li>
                <a 
                  href="https://twitter.com/sprout_protocol" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-neutral-300 hover:text-accent-500 transition-colors"
                >
                  Twitter
                </a>
              </li>
              <li>
                <a 
                  href="https://discord.gg/sprout-protocol" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-neutral-300 hover:text-accent-500 transition-colors"
                >
                  Discord
                </a>
              </li>
              <li>
                <Link 
                  href="/contact" 
                  className="text-neutral-300 hover:text-accent-500 transition-colors"
                >
                  Contacto
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-neutral-700 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <div className="flex space-x-6 mb-4 md:mb-0">
            <Link 
              href="/privacy" 
              className="text-neutral-400 hover:text-accent-500 transition-colors text-sm"
            >
              Privacy Policy
            </Link>
            <Link 
              href="/terms" 
              className="text-neutral-400 hover:text-accent-500 transition-colors text-sm"
            >
              Terms of Service
            </Link>
          </div>
          <p className="text-neutral-400 text-sm">
            © 2024 Sprout Protocol. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  )
}
