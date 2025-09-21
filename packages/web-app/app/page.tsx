'use client'

import Header from "@/components/Header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"
import {
  Shield,
  Zap,
  Globe,
  Lock,
  TrendingUp,
  CheckCircle,
  ArrowRight
} from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-[#333333] mb-6">
            Sobre Sprout Protocol
          </h1>
          <p className="text-xl md:text-2xl text-[#333333]/80 mb-8 max-w-4xl mx-auto">
            Revolucionando los micro-préstamos a través de finanzas descentralizadas, construido sobre EVM + Celestia para
            servicios financieros transparentes, seguros y accesibles.
          </p>
        </div>

        {/* Mission Section */}
        <div className="mb-16">
          <Card className="bg-[#006D77] text-white">
            <CardContent className="p-12 text-center">
              <h2 className="text-3xl font-bold mb-6">Nuestra Misión</h2>
              <p className="text-xl opacity-90 max-w-4xl mx-auto">
                Democratizar el acceso al crédito aprovechando la reputación y comportamiento on-chain,
                permitiendo a cualquier persona con una wallet digital acceder a micro-préstamos sin las
                barreras de la banca tradicional.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <Card className="bg-white border-none shadow-lg">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-[#006D77] rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-[#333333] mb-2">Seguridad Descentralizada</h3>
              <p className="text-[#333333]/70">
                Construido sobre blockchains compatibles con EVM con Celestia para disponibilidad de datos,
                asegurando máxima seguridad y transparencia.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white border-none shadow-lg">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-[#FF6B35] rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-[#333333] mb-2">Acceso Instantáneo</h3>
              <p className="text-[#333333]/70">
                Obtén aprobación para micro-préstamos en minutos usando tu reputación on-chain
                en lugar de verificaciones de crédito tradicionales.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white border-none shadow-lg">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-[#8DD3C7] rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-[#333333]" />
              </div>
              <h3 className="text-xl font-semibold text-[#333333] mb-2">Acceso Global</h3>
              <p className="text-[#333333]/70">
                Disponible para cualquier persona con conexión a internet y una wallet digital,
                rompiendo las barreras geográficas.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* How It Works */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">Cómo Funciona</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#006D77] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">1</span>
              </div>
              <h3 className="text-lg font-semibold text-[#333333] mb-2">Conectar Wallet</h3>
              <p className="text-[#333333]/70 text-sm">
                Conecta tu wallet de Ethereum para acceder al protocolo
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#FF6B35] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">2</span>
              </div>
              <h3 className="text-lg font-semibold text-[#333333] mb-2">Obtener Score</h3>
              <p className="text-[#333333]/70 text-sm">
                Nuestro algoritmo analiza tu comportamiento on-chain y asigna un puntaje crediticio
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#8DD3C7] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-[#333333]">3</span>
              </div>
              <h3 className="text-lg font-semibold text-[#333333] mb-2">Solicitar Préstamo</h3>
              <p className="text-[#333333]/70 text-sm">
                Solicita un micro-préstamo hasta tu límite de crédito con 20% de colateral
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">4</span>
              </div>
              <h3 className="text-lg font-semibold text-[#333333] mb-2">Recibir Fondos</h3>
              <p className="text-[#333333]/70 text-sm">
                Recibe tu préstamo instantáneamente y comienza a construir tu historial crediticio
              </p>
            </div>
          </div>
        </div>

        {/* Technology Stack */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">Stack Tecnológico</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Lock className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-[#333333] mb-2">Compatible con EVM</h3>
                <p className="text-[#333333]/70 text-sm">
                  Construido sobre blockchains compatibles con Ethereum para máxima compatibilidad
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Globe className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-[#333333] mb-2">Integración con Celestia</h3>
                <p className="text-[#333333]/70 text-sm">
                  Aprovechando Celestia para disponibilidad de datos y arquitectura blockchain modular
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-[#333333] mb-2">Smart Contracts</h3>
                <p className="text-[#333333]/70 text-sm">
                  Préstamos automatizados a través de smart contracts auditados
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Benefits */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">¿Por qué Elegir Sprout?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">Sin Historial Crediticio Requerido</h3>
                  <p className="text-[#333333]/70">
                    Tu comportamiento on-chain sirve como tu historial crediticio
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">Transparente y Justo</h3>
                  <p className="text-[#333333]/70">
                    Todas las transacciones y algoritmos de puntuación son transparentes y verificables
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">Bajas Comisiones</h3>
                  <p className="text-[#333333]/70">
                    Comisiones mínimas gracias a la automatización y eliminación de intermediarios
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">Privacidad Preservada</h3>
                  <p className="text-[#333333]/70">
                    Solo se utilizan datos on-chain públicos, no se requiere información personal
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">Proceso Automatizado</h3>
                  <p className="text-[#333333]/70">
                    Todo el proceso de préstamo es automatizado e instantáneo
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">Construye Reputación</h3>
                  <p className="text-[#333333]/70">
                    Cada préstamo pagado mejora tu score y límites futuros
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">Sin Fronteras</h3>
                  <p className="text-[#333333]/70">
                    Accesible desde cualquier lugar del mundo las 24/7
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">Código Abierto</h3>
                  <p className="text-[#333333]/70">
                    Protocolo completamente auditado y de código abierto
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center bg-gradient-to-r from-[#006D77] to-[#8DD3C7] rounded-2xl p-12 text-white">
          <h2 className="text-3xl font-bold mb-4">¿Listo para comenzar?</h2>
          <p className="text-xl opacity-90 mb-8">
            Únete a la revolución de las finanzas descentralizadas y accede a micro-préstamos instantáneos
          </p>
          <Link 
            href="/app" 
            className="inline-flex items-center bg-white text-[#006D77] px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors"
          >
            Lanzar App
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  )
}
