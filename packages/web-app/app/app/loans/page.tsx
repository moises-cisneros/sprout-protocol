'use client'

import React from 'react'
import { LoanCalculator } from '@/components/LoanCalculator'
import { LoanStatusCard } from '@/components/LoanStatusCard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useUser } from '@/contexts/UserContext'
import { ArrowLeft, Plus, Clock, DollarSign } from 'lucide-react'
import Link from 'next/link'

export default function LoansPage() {
  const { isLoading } = useUser()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-96 bg-gray-200 rounded"></div>
              <div className="h-96 bg-gray-200 rounded"></div>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/app" className="flex items-center text-neutral-600 hover:text-neutral-800">
              <ArrowLeft className="w-5 h-5 mr-2" />
              Volver al Dashboard
            </Link>
          </div>
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h1 className="text-3xl font-bold text-neutral-800 mb-2">
            Gestión de Préstamos
          </h1>
          <p className="text-neutral-600">
            Solicita nuevos préstamos y gestiona los existentes
          </p>
        </div>

        <Tabs defaultValue="request" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="request">Solicitar Préstamo</TabsTrigger>
            <TabsTrigger value="active">Préstamos Activos</TabsTrigger>
          </TabsList>

          <TabsContent value="request" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Plus className="w-5 h-5 mr-2" />
                      Nueva Solicitud de Préstamo
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-neutral-600">
                      Utiliza la calculadora para determinar los términos de tu préstamo
                      y luego procede con la solicitud.
                    </p>
                    <Button className="btn-primary w-full">
                      Solicitar Préstamo
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <LoanCalculator />
                <LoanStatusCard />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="active" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Préstamos Activos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="border border-neutral-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="font-semibold">Préstamo #001</h3>
                            <p className="text-sm text-neutral-600">Creado: 15 Ene 2024</p>
                          </div>
                          <span className="text-sm text-accent-500 bg-accent-100 px-3 py-1 rounded-full">
                            Activo
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div className="space-y-1">
                            <div className="flex items-center text-sm">
                              <DollarSign className="w-4 h-4 mr-1 text-neutral-500" />
                              <span className="text-neutral-600">Monto:</span>
                              <span className="ml-1 font-medium">200 USDT</span>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center text-sm">
                              <span className="text-neutral-600">Total a pagar:</span>
                              <span className="ml-1 font-medium">205 USDT</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex space-x-2">
                          <Button className="btn-primary text-sm">
                            Pagar Préstamo
                          </Button>
                          <Button variant="outline" className="text-sm">
                            Ver Detalles
                          </Button>
                        </div>
                      </div>

                      <div className="text-center py-8 text-neutral-500">
                        <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p>No tienes más préstamos activos</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div>
                <Card>
                  <CardHeader>
                    <CardTitle>Resumen</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-neutral-800">1</div>
                      <div className="text-sm text-neutral-600">Préstamos Activos</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-accent-500">205</div>
                      <div className="text-sm text-neutral-600">USDT por Pagar</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary-500">15</div>
                      <div className="text-sm text-neutral-600">Días Restantes</div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

