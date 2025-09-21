import Header from "@/components/Header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"
import {
  Shield,
  Zap,
  Globe,
  Users,
  Lock,
  TrendingUp,
  CheckCircle,
  ArrowRight
} from "lucide-react"
import Link from "next/link"

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-[#333333] mb-6">
            Acerca de Sprout Protocol
          </h1>
          <p className="text-xl md:text-2xl text-[#333333]/80 mb-8 max-w-4xl mx-auto">
            Revolucionando el microlending a través de las finanzas descentralizadas, construido sobre EVM + Celestia para
            servicios financieros transparentes, seguros y accesibles.
          </p>
        </div>

        {/* Mission Section */}
        <div className="mb-16">
          <Card className="bg-[#006D77] text-white">
            <CardContent className="p-12 text-center">
              <h2 className="text-3xl font-bold mb-6">Nuestra misión</h2>
              <p className="text-xl opacity-90 max-w-4xl mx-auto">
                Democratizar el acceso al crédito aprovechando la reputación y el comportamiento on-chain,
                permitiendo que cualquier persona con una wallet digital acceda a micropréstamos sin las barreras
                de la banca tradicional.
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
              <h3 className="text-xl font-semibold text-[#333333] mb-2">Seguridad descentralizada</h3>
              <p className="text-[#333333]/70">
                Construido sobre blockchains compatibles con EVM y Celestia para disponibilidad de datos,
                garantizando máxima seguridad y transparencia.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white border-none shadow-lg">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-[#FF6B35] rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-[#333333] mb-2">Acceso instantáneo</h3>
              <p className="text-[#333333]/70">
                Obtén aprobación para micropréstamos en minutos usando tu reputación on-chain
                en lugar de verificaciones crediticias tradicionales.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white border-none shadow-lg">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-[#8DD3C7] rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-[#333333]" />
              </div>
              <h3 className="text-xl font-semibold text-[#333333] mb-2">Acceso global</h3>
              <p className="text-[#333333]/70">
                Disponible para cualquier persona con conexión a internet y una wallet digital,
                eliminando barreras geográficas.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* How It Works */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">Cómo funciona</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#006D77] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">1</span>
              </div>
              <h3 className="text-lg font-semibold text-[#333333] mb-2">Conecta tu wallet</h3>
              <p className="text-[#333333]/70 text-sm">
                Conecta tu wallet de Ethereum para acceder al protocolo
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#FF6B35] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">2</span>
              </div>
              <h3 className="text-lg font-semibold text-[#333333] mb-2">Obtén tu puntuación</h3>
              <p className="text-[#333333]/70 text-sm">
                Nuestro algoritmo analiza tu comportamiento on-chain y asigna una puntuación crediticia
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#8DD3C7] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-[#333333]">3</span>
              </div>
              <h3 className="text-lg font-semibold text-[#333333] mb-2">Solicita un préstamo</h3>
              <p className="text-[#333333]/70 text-sm">
                Solicita un micropréstamo hasta tu límite de crédito con 20% de colateral
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">4</span>
              </div>
              <h3 className="text-lg font-semibold text-[#333333] mb-2">Recibe fondos</h3>
              <p className="text-[#333333]/70 text-sm">
                Recibe tu préstamo al instante y comienza a construir tu historial crediticio
              </p>
            </div>
          </div>
        </div>

        {/* Technology Stack */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">Tecnologías</h2>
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
                <h3 className="text-lg font-semibold text-[#333333] mb-2">Contratos inteligentes</h3>
                <p className="text-[#333333]/70 text-sm">
                  Préstamos y endeudamiento automatizados mediante contratos inteligentes auditados
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Benefits */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">¿Por qué elegir Sprout?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">No se requiere historial crediticio</h3>
                  <p className="text-[#333333]/70">
                    Tu comportamiento on-chain funciona como tu historial crediticio
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">Transparente y justo</h3>
                  <p className="text-[#333333]/70">
                    Todas las transacciones y algoritmos de puntuación son transparentes y verificables
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">Bajos requisitos de colateral</h3>
                  <p className="text-[#333333]/70">
                    Solo se requiere 20% de colateral, mucho menos que los protocolos DeFi tradicionales
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">Aprobación instantánea</h3>
                  <p className="text-[#333333]/70">
                    Obtén aprobación para préstamos en minutos, no en días o semanas
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">Acceso global</h3>
                  <p className="text-[#333333]/70">
                    Disponible para cualquiera con conexión a internet y una wallet digital
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">Construye historial crediticio</h3>
                  <p className="text-[#333333]/70">
                    Cada reembolso exitoso mejora tu puntuación crediticia y límites de préstamo
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="bg-[#006D77] rounded-2xl p-8 md:p-12 text-white mb-16">
            <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Estadísticas del protocolo</h2>
            <p className="text-xl opacity-90">
              Ecosistema creciente de usuarios y prestamistas
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-[#8DD3C7] mb-2">1,250+</div>
              <div className="text-lg opacity-90">Usuarios activos</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-[#8DD3C7] mb-2">$2.5M+</div>
              <div className="text-lg opacity-90">Volumen total</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-[#8DD3C7] mb-2">342</div>
              <div className="text-lg opacity-90">Prestamistas</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-[#8DD3C7] mb-2">2.1%</div>
              <div className="text-lg opacity-90">Tasa de impago</div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <h2 className="text-3xl font-bold text-[#333333] mb-6">¿Listo para comenzar?</h2>
          <p className="text-xl text-[#333333]/80 mb-8 max-w-2xl mx-auto">
            Únete a miles de usuarios que ya están construyendo su historial crediticio y accediendo
            a micropréstamos a través de Sprout Protocol.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/app">
                <button className="bg-[#006D77] hover:bg-[#006D77]/90 text-white text-lg px-8 py-4 rounded-lg flex items-center space-x-2 mx-auto sm:mx-0">
                <span>Iniciar aplicación</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </Link>
            <Link href="/for-partners">
                <button className="bg-[#8DD3C7] hover:bg-[#8DD3C7]/90 text-[#333333] text-lg px-8 py-4 rounded-lg flex items-center space-x-2 mx-auto sm:mx-0">
                <Users className="w-5 h-5" />
                <span>Para socios</span>
              </button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}