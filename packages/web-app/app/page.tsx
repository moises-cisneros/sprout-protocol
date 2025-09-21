'use client'

import Header from "@/components/Header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"

export default function LandingPage() {
  const handleLaunchApp = () => {
    window.open('/app', '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        <div className="text-center max-w-5xl mx-auto">
          <h1 className="text-heading text-neutral-800 mb-6 animate-fade-in">
            Impulsa tu Liquidez con Micro-Préstamos Descentralizados
          </h1>
          <p className="text-subheading text-neutral-600 mb-8 animate-slide-up">
            Accede a préstamos en USDT usando tu historial on-chain como garantía. 
            Construido sobre EVM + Celestia para transparencia verificable.
          </p>
          <button
            onClick={handleLaunchApp}
            className="btn-accent text-lg px-8 py-4 animate-slide-up"
          >
            Launch App
          </button>
        </div>

        {/* Features Grid */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 animate-fade-in">
          <Card className="card hover:shadow-glow transition-all duration-300">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-neutral-800 mb-2">Préstamos Instantáneos</h3>
              <p className="text-neutral-600">Obtén préstamos de 0-400 USDT basados en tu score crediticio on-chain</p>
            </CardContent>
          </Card>

          <Card className="card hover:shadow-glow transition-all duration-300">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-secondary-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-neutral-800 mb-2">Score Crediticio Dinámico</h3>
              <p className="text-neutral-600">
                Evaluación basada en antigüedad de wallet, historial y comportamiento on-chain
              </p>
            </CardContent>
          </Card>

          <Card className="card hover:shadow-glow transition-all duration-300">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-accent-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-neutral-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-neutral-800 mb-2">Colateral Mínimo</h3>
              <p className="text-neutral-600">Solo 20% de colateral en USDT con gestión automática de mora</p>
            </CardContent>
          </Card>
        </div>

        {/* Stats Section */}
        <div className="mt-20 bg-primary-500 rounded-2xl p-8 md:p-12 text-white">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Protocolo Confiable y Transparente</h2>
            <p className="text-xl opacity-90">
              Construido sobre tecnología blockchain para máxima seguridad y transparencia
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-accent-500 mb-2">400 USDT</div>
              <div className="text-lg opacity-90">Préstamo Máximo</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-accent-500 mb-2">20%</div>
              <div className="text-lg opacity-90">Colateral Requerido</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-accent-500 mb-2">15 días</div>
              <div className="text-lg opacity-90">Período de Gracia</div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
