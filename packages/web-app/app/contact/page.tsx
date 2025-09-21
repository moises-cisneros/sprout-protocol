import Header from "@/components/Header"
import { Footer } from "@/components/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Mail,
  MessageSquare,
  Send,
  Clock,
  Globe,
  Users
} from "lucide-react"

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-[#333333] mb-6">
            Contáctanos
          </h1>
          <p className="text-xl md:text-2xl text-[#333333]/80 mb-8 max-w-4xl mx-auto">
            Ponte en contacto con nuestro equipo para soporte, alianzas o consultas generales
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <Card className="bg-white border-none shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MessageSquare className="w-6 h-6" />
                <span>Envíanos un Mensaje</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Nombre</Label>
                  <Input id="firstName" placeholder="Ingresa tu nombre" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Apellido</Label>
                  <Input id="lastName" placeholder="Ingresa tu apellido" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Correo Electrónico</Label>
                <Input id="email" type="email" placeholder="Ingresa tu correo electrónico" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">Asunto</Label>
                <Input id="subject" placeholder="¿Sobre qué es tu consulta?" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Mensaje</Label>
                <Textarea
                  id="message"
                  placeholder="Cuéntanos más sobre tu consulta..."
                  rows={6}
                />
              </div>

              <Button className="w-full bg-[#006D77] hover:bg-[#006D77]/90 text-white">
                <Send className="w-4 h-4 mr-2" />
                Enviar Mensaje
              </Button>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <div className="space-y-8">
            <Card className="bg-white border-none shadow-lg">
              <CardHeader>
                <CardTitle>Ponte en Contacto</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-[#006D77] rounded-full flex items-center justify-center flex-shrink-0">
                    <Mail className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Correo Electrónico</h3>
                    <p className="text-gray-600">support@sproutprotocol.com</p>
                    <p className="text-sm text-gray-500">Respondemos en un plazo de 24 horas</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-[#FF6B35] rounded-full flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Discord</h3>
                    <p className="text-gray-600">Únete a nuestra comunidad</p>
                    <p className="text-sm text-gray-500">Obtén ayuda instantánea de nuestro equipo</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-[#8DD3C7] rounded-full flex items-center justify-center flex-shrink-0">
                    <Globe className="w-5 h-5 text-[#333333]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Sitio Web</h3>
                    <p className="text-gray-600">sproutprotocol.com</p>
                    <p className="text-sm text-gray-500">Visita nuestro sitio principal</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardHeader>
                <CardTitle>Horario de Atención</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Clock className="w-5 h-5 text-[#006D77]" />
                  <div>
                    <p className="font-medium">Lunes - Viernes</p>
                    <p className="text-gray-600">9:00 - 18:00 UTC</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Clock className="w-5 h-5 text-[#006D77]" />
                  <div>
                    <p className="font-medium">Sábado</p>
                    <p className="text-gray-600">10:00 - 16:00 UTC</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Clock className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="font-medium">Domingo</p>
                    <p className="text-gray-600">Cerrado</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardHeader>
                <CardTitle>Enlaces Rápidos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="ghost" className="w-full justify-start">
                  <Users className="w-4 h-4 mr-2" />
                  Para Socios
                </Button>
                <Button variant="ghost" className="w-full justify-start">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Documentación API
                </Button>
                <Button variant="ghost" className="w-full justify-start">
                  <Globe className="w-4 h-4 mr-2" />
                  Sobre
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">Preguntas Frecuentes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-[#333333] mb-2">
                  ¿Cómo empiezo con Sprout Protocol?
                </h3>
                <p className="text-[#333333]/70">
                  Simplemente conecta tu wallet, obtén tu puntaje de crédito y comienza a solicitar micro-préstamos.
                  No se requiere verificación de crédito tradicional.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-[#333333] mb-2">
                  ¿Cuál es el monto mínimo de préstamo?
                </h3>
                <p className="text-[#333333]/70">
                  El monto mínimo es 10 USDT. El máximo depende de tu puntaje y puede llegar hasta 400 USDT.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-[#333333] mb-2">
                  ¿Cómo se calcula mi puntaje de crédito?
                </h3>
                <p className="text-[#333333]/70">
                  Tu puntaje se basa en tu comportamiento on-chain: antigüedad de la wallet, historial de transacciones,
                  actividad en DeFi y historial de pagos.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-[#333333] mb-2">
                  ¿Puedo ser prestamista?
                </h3>
                <p className="text-[#333333]/70">
                  ¡Sí! Puedes contribuir a nuestro pool de préstamos y ganar intereses sobre tu USDT.
                  Consulta nuestra página de préstamos para más detalles.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}