'use client'

import React from 'react'
import { CreditScoreDisplay } from '@/components/CreditScoreDisplay'
import { LoanStatusCard } from '@/components/LoanStatusCard'
import { LoanCalculator } from '@/components/LoanCalculator'
import { TransactionHistory } from '@/components/TransactionHistory'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useUser } from '@/contexts/UserContext'
import {
  DollarSign,
  TrendingUp,
  Shield,
  Clock
} from 'lucide-react'
import Link from 'next/link'

export default function AppDashboard() {
  const { user, isLoading } = useUser()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-48 bg-gray-200 rounded"></div>
              ))}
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
          <div>
            <h1 className="text-3xl font-bold text-neutral-800 mb-2">Dashboard</h1>
            <p className="text-neutral-600">
              Gestiona tus préstamos y monitorea tu score crediticio
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-primary-500" />
                </div>
                <div>
                  <p className="text-sm text-neutral-600">Disponible</p>
                  <p className="text-xl font-bold text-neutral-800">
                    {user?.maxLoanAmount || 400} USDT
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-accent-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-accent-500" />
                </div>
                <div>
                  <p className="text-sm text-neutral-600">Credit Score</p>
                  <p className="text-xl font-bold text-neutral-800">
                    {user?.creditScore || 85}/100
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-secondary-100 rounded-full flex items-center justify-center">
                  <Shield className="w-5 h-5 text-secondary-500" />
                </div>
                <div>
                  <p className="text-sm text-neutral-600">Préstamos Activos</p>
                  <p className="text-xl font-bold text-neutral-800">1</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center">
                  <Clock className="w-5 h-5 text-neutral-500" />
                </div>
                <div>
                  <p className="text-sm text-neutral-600">Próximo Pago</p>
                  <p className="text-xl font-bold text-neutral-800">15 días</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="loan" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="loan">Solicitar Préstamo</TabsTrigger>
            <TabsTrigger value="manage">Gestionar Préstamos</TabsTrigger>
            <TabsTrigger value="history">Historial</TabsTrigger>
          </TabsList>

          <TabsContent value="loan" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <CreditScoreDisplay />
                <LoanCalculator />
              </div>
              <div>
                <LoanStatusCard />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="manage" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Préstamos Activos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="border border-neutral-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">Préstamo #001</span>
                          <span className="text-sm text-accent-500 bg-accent-100 px-2 py-1 rounded">
                            Activo
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-neutral-600">Monto:</span>
                            <span className="ml-1 font-medium">200 USDT</span>
                          </div>
                          <div>
                            <span className="text-neutral-600">Colateral:</span>
                            <span className="ml-1 font-medium">40 USDT</span>
                          </div>
                          <div>
                            <span className="text-neutral-600">Vencimiento:</span>
                            <span className="ml-1 font-medium">15 días</span>
                          </div>
                          <div>
                            <span className="text-neutral-600">Comisión:</span>
                            <span className="ml-1 font-medium">2.5%</span>
                          </div>
                        </div>
                        <div className="mt-4 flex space-x-2">
                          <button className="btn-primary text-sm">
                            Pagar Préstamo
                          </button>
                          <Link href="/app/loans" className="btn-secondary text-sm">
                            Ver Detalles
                          </Link>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle>Acciones Rápidas</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Link href="/app/lend" className="btn-accent w-full text-center block">
                      Pool de Prestamistas
                    </Link>
                    <Link href="/app/loans" className="btn-secondary w-full text-center block">
                      Gestionar Préstamos
                    </Link>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="history">
            <TransactionHistory />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
