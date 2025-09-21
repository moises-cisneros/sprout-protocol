'use client'

import React, { useState } from 'react'
import { WalletConnect } from '@/components/WalletConnect'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useWallet } from '@/contexts/WalletContext'
import { useUser } from '@/contexts/UserContext'
import { 
  TrendingUp, 
  DollarSign, 
  Shield, 
  Clock,
  CheckCircle,
  BarChart3,
  Users,
  ArrowLeft
} from 'lucide-react'
import Link from 'next/link'

export default function LendPage() {
  const { isConnected } = useWallet()
  const { isLoading } = useUser()
  const [contributionAmount, setContributionAmount] = useState(100)

  const poolStats = {
    totalPoolSize: 50000,
    totalLenders: 127,
    averageAPY: 8.5,
    totalLoans: 89,
    activeLoans: 34,
    defaultRate: 2.1
  }

  const userLending = {
    contributedAmount: 500,
    earnedInterest: 12.5,
    activePositions: 3,
    totalEarnings: 45.8
  }

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-background">
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center mb-4">
                <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                  <span className="text-white font-bold text-lg">S</span>
                </div>
              </div>
              <h1 className="text-3xl font-bold text-neutral-800 mb-2">
                Sprout Protocol
              </h1>
              <p className="text-neutral-600">
                Conecta tu wallet para contribuir al pool de préstamos
              </p>
            </div>
            <WalletConnect />
          </div>
        </main>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="h-48 bg-gray-200 rounded"></div>
              <div className="h-48 bg-gray-200 rounded"></div>
              <div className="h-48 bg-gray-200 rounded"></div>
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
            Pool de Prestamistas
          </h1>
          <p className="text-neutral-600">
            Contribuye al pool y gana intereses de los préstamos
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-primary-500" />
                </div>
                <div>
                  <p className="text-sm text-neutral-600">Pool Total</p>
                  <p className="text-xl font-bold text-neutral-800">
                    {poolStats.totalPoolSize.toLocaleString()} USDT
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
                  <p className="text-sm text-neutral-600">APY Promedio</p>
                  <p className="text-xl font-bold text-neutral-800">
                    {poolStats.averageAPY}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-secondary-100 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 text-secondary-500" />
                </div>
                <div>
                  <p className="text-sm text-neutral-600">Prestamistas</p>
                  <p className="text-xl font-bold text-neutral-800">
                    {poolStats.totalLenders}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="contribute" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="contribute">Contribuir</TabsTrigger>
            <TabsTrigger value="positions">Mis Posiciones</TabsTrigger>
            <TabsTrigger value="analytics">Analíticas</TabsTrigger>
          </TabsList>

          <TabsContent value="contribute" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle>Contribuir al Pool</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="amount">Monto a Contribuir (USDT)</Label>
                    <Input
                      id="amount"
                      type="number"
                      value={contributionAmount}
                      onChange={(e) => setContributionAmount(Number(e.target.value))}
                      min="10"
                      className="mt-1"
                    />
                  </div>

                  <div className="bg-neutral-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-neutral-800 mb-2">Proyección</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Contribución:</span>
                        <span>{contributionAmount} USDT</span>
                      </div>
                      <div className="flex justify-between">
                        <span>APY estimado:</span>
                        <span>{poolStats.averageAPY}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Ganancia mensual:</span>
                        <span>{((contributionAmount * poolStats.averageAPY) / 100 / 12).toFixed(2)} USDT</span>
                      </div>
                      <div className="flex justify-between border-t pt-2 font-medium">
                        <span>Ganancia anual:</span>
                        <span>{((contributionAmount * poolStats.averageAPY) / 100).toFixed(2)} USDT</span>
                      </div>
                    </div>
                  </div>

                  <Button className="btn-primary w-full" disabled={contributionAmount < 10}>
                    Contribuir al Pool
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Estado del Pool</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Utilización del Pool</span>
                      <span>68%</span>
                    </div>
                    <Progress value={68} className="h-2" />
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-neutral-600">Préstamos activos:</span>
                      <span className="ml-1 font-medium">{poolStats.activeLoans}</span>
                    </div>
                    <div>
                      <span className="text-neutral-600">Total préstamos:</span>
                      <span className="ml-1 font-medium">{poolStats.totalLoans}</span>
                    </div>
                    <div>
                      <span className="text-neutral-600">Tasa de default:</span>
                      <span className="ml-1 font-medium">{poolStats.defaultRate}%</span>
                    </div>
                    <div>
                      <span className="text-neutral-600">Disponible:</span>
                      <span className="ml-1 font-medium">16,000 USDT</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 text-sm">
                    <Shield className="w-4 h-4 text-accent-500" />
                    <span className="text-neutral-600">
                      Pool asegurado con contratos auditados
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="positions" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Mis Contribuciones</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="border border-neutral-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="font-semibold">Posición #001</h3>
                            <p className="text-sm text-neutral-600">Iniciada: 10 Ene 2024</p>
                          </div>
                          <Badge variant="secondary" className="bg-accent-100 text-accent-700">
                            Activa
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                          <div>
                            <span className="text-neutral-600">Contribuido:</span>
                            <span className="ml-1 font-medium">500 USDT</span>
                          </div>
                          <div>
                            <span className="text-neutral-600">Ganado:</span>
                            <span className="ml-1 font-medium text-accent-500">+12.5 USDT</span>
                          </div>
                          <div>
                            <span className="text-neutral-600">APY actual:</span>
                            <span className="ml-1 font-medium">8.2%</span>
                          </div>
                          <div>
                            <span className="text-neutral-600">Días activo:</span>
                            <span className="ml-1 font-medium">18</span>
                          </div>
                        </div>

                        <div className="flex space-x-2">
                          <Button variant="outline" className="text-sm">
                            Retirar
                          </Button>
                          <Button variant="outline" className="text-sm">
                            Añadir Fondos
                          </Button>
                        </div>
                      </div>

                      <div className="text-center py-8 text-neutral-500">
                        <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p>No tienes más posiciones activas</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div>
                <Card>
                  <CardHeader>
                    <CardTitle>Resumen Personal</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-neutral-800">
                        {userLending.contributedAmount}
                      </div>
                      <div className="text-sm text-neutral-600">USDT Contribuidos</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-accent-500">
                        +{userLending.totalEarnings}
                      </div>
                      <div className="text-sm text-neutral-600">USDT Ganados</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary-500">
                        {userLending.activePositions}
                      </div>
                      <div className="text-sm text-neutral-600">Posiciones Activas</div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="w-5 h-5 mr-2" />
                    Rendimiento del Pool
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-accent-500 mb-2">
                        {poolStats.averageAPY}%
                      </div>
                      <p className="text-neutral-600">APY Promedio (30 días)</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="text-center">
                        <div className="font-medium">Mejor mes</div>
                        <div className="text-accent-500">12.3%</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium">Peor mes</div>
                        <div className="text-neutral-600">5.8%</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Métricas de Riesgo</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Tasa de Default</span>
                      <span className="text-sm font-medium">{poolStats.defaultRate}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Score Promedio</span>
                      <span className="text-sm font-medium">78/100</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Colateral Total</span>
                      <span className="text-sm font-medium">22%</span>
                    </div>
                    
                    <div className="flex items-center space-x-2 text-sm text-accent-600">
                      <CheckCircle className="w-4 h-4" />
                      <span>Riesgo: Bajo</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

