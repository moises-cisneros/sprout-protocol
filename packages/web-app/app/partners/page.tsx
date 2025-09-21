import Header from "@/components/Header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"

export default function PartnersPage() {
    return (
        <div className="min-h-screen bg-background">
            <Header />

            <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
                {/* Hero Section */}
                <div className="text-center max-w-4xl mx-auto mb-16">
                    <h1 className="text-heading text-neutral-800 mb-6">
                        Para Socios: Integra Sprout Protocol en tu dApp o Wallet
                    </h1>
                    <p className="text-xl text-neutral-600 leading-relaxed">
                        Aumenta el engagement de tus usuarios ofreciendo micro-préstamos directamente en tu plataforma.
                        Sin fricción, sin custodia, y con total transparencia.
                    </p>
                </div>

                {/* Benefits of Integration */}
                <div className="mb-20">
                    <h2 className="text-3xl font-bold text-neutral-800 text-center mb-12">
                        Beneficios de la Integración
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <Card className="card hover:shadow-glow transition-all duration-300">
                            <CardContent className="p-8 text-center">
                                <div className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-semibold text-neutral-800 mb-2">
                                    Atrae y Retiene Usuarios
                                </h3>
                                <p className="text-neutral-600">
                                    Ofrece servicios financieros adicionales que mantienen a tus usuarios comprometidos con tu plataforma
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="card hover:shadow-glow transition-all duration-300">
                            <CardContent className="p-8 text-center">
                                <div className="w-16 h-16 bg-secondary-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-semibold text-neutral-800 mb-2">
                                    Nuevas Fuentes de Ingresos
                                </h3>
                                <p className="text-neutral-600">
                                    Genera ingresos adicionales a través de nuestro modelo de comisiones por referidos e integraciones
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="card hover:shadow-glow transition-all duration-300">
                            <CardContent className="p-8 text-center">
                                <div className="w-16 h-16 bg-accent-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-neutral-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-semibold text-neutral-800 mb-2">
                                    Implementación Rápida
                                </h3>
                                <p className="text-neutral-600">
                                    Integra fácilmente con nuestra API documentada y soporte técnico especializado
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="card hover:shadow-glow transition-all duration-300 md:col-span-3">
                            <CardContent className="p-8 text-center">
                                <div className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-semibold text-neutral-800 mb-2">
                                    Experiencia Seamless para tus Usuarios
                                </h3>
                                <p className="text-neutral-600">
                                    Tus usuarios acceden a micro-préstamos sin salir de tu aplicación, manteniendo la experiencia unificada
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* How It Works */}
                <div className="mb-20">
                    <h2 className="text-3xl font-bold text-neutral-800 text-center mb-12">
                        Cómo Funciona la Integración
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                <span className="text-white font-bold text-xl">1</span>
                            </div>
                            <h3 className="text-lg font-semibold text-neutral-800 mb-2">
                                Conexión de Wallet
                            </h3>
                            <p className="text-neutral-600 text-sm">
                                Tus usuarios conectan su wallet como siempre, sin cambios en tu flujo existente
                            </p>
                        </div>

                        <div className="text-center">
                            <div className="w-16 h-16 bg-secondary-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                <span className="text-white font-bold text-xl">2</span>
                            </div>
                            <h3 className="text-lg font-semibold text-neutral-800 mb-2">
                                Análisis Automático
                            </h3>
                            <p className="text-neutral-600 text-sm">
                                Nuestro sistema analiza su historial on-chain de forma segura y privada
                            </p>
                        </div>

                        <div className="text-center">
                            <div className="w-16 h-16 bg-accent-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                <span className="text-neutral-800 font-bold text-xl">3</span>
                            </div>
                            <h3 className="text-lg font-semibold text-neutral-800 mb-2">
                                Opciones de Préstamo
                            </h3>
                            <p className="text-neutral-600 text-sm">
                                Muestras las opciones de préstamo disponibles directamente en tu interfaz
                            </p>
                        </div>

                        <div className="text-center">
                            <div className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                <span className="text-white font-bold text-xl">4</span>
                            </div>
                            <h3 className="text-lg font-semibold text-neutral-800 mb-2">
                                Préstamo Instantáneo
                            </h3>
                            <p className="text-neutral-600 text-sm">
                                Los usuarios solicitan y reciben préstamos sin dejar tu plataforma
                            </p>
                        </div>
                    </div>
                </div>

                {/* Integration Features */}
                <div className="mb-20">
                    <h2 className="text-3xl font-bold text-neutral-800 text-center mb-12">
                        Características de la Integración
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <Card className="card">
                            <CardContent className="p-6">
                                <div className="flex items-start space-x-4">
                                    <div className="w-12 h-12 bg-primary-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-neutral-800 mb-2">
                                            API RESTful Completa
                                        </h3>
                                        <p className="text-neutral-600">
                                            API completamente documentada con endpoints para todas las funcionalidades del protocolo
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="card">
                            <CardContent className="p-6">
                                <div className="flex items-start space-x-4">
                                    <div className="w-12 h-12 bg-secondary-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-neutral-800 mb-2">
                                            Seguridad de Grado Empresarial
                                        </h3>
                                        <p className="text-neutral-600">
                                            Protocolos de seguridad robustos con autenticación y encriptación de datos
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="card">
                            <CardContent className="p-6">
                                <div className="flex items-start space-x-4">
                                    <div className="w-12 h-12 bg-accent-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <svg className="w-6 h-6 text-neutral-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-neutral-800 mb-2">
                                            Soporte Técnico Especializado
                                        </h3>
                                        <p className="text-neutral-600">
                                            Equipo dedicado de desarrolladores para asistir en la integración y mantenimiento
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="card">
                            <CardContent className="p-6">
                                <div className="flex items-start space-x-4">
                                    <div className="w-12 h-12 bg-primary-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-neutral-800 mb-2">
                                            Analytics y Reportes
                                        </h3>
                                        <p className="text-neutral-600">
                                            Dashboard completo con métricas de uso, ingresos y performance de la integración
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* CTA Section */}
                <div className="bg-gradient-to-r from-primary-500 to-secondary-500 rounded-2xl p-8 md:p-12 text-white text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">
                        ¿Listo para Integrar Sprout Protocol?
                    </h2>
                    <p className="text-xl mb-8 opacity-90">
                        Únete a los socios que ya están ofreciendo servicios financieros descentralizados a sus usuarios
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link
                            href="/contact"
                            className="btn-primary bg-white text-primary-500 hover:bg-neutral-100"
                        >
                            Contacta nuestro equipo
                        </Link>
                        <Link
                            href="/api-docs"
                            className="btn-secondary border-2 border-white bg-transparent hover:bg-white hover:text-primary-500"
                        >
                            Explora la documentación
                        </Link>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    )
}