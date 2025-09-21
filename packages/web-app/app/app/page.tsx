'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
// input removed: not used in this simplified page
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { checkLoanEligibility, LoanEligibilityOutput } from '@/ai/flows/loan-eligibility-checker'
import { useToast } from '@/hooks/use-toast'
import { useWallet } from '@/contexts/WalletContext'
import { useEffect } from 'react'


export default function App() {
  const { account, isConnected } = useWallet()
  const [, setLoadingEligibility] = useState(false)
  const [eligibilityData, setEligibilityData] = useState<LoanEligibilityOutput | null>(null)
  const [loanAmount, setLoanAmount] = useState(100)
  const [repaymentDays, setRepaymentDays] = useState(15)
  const [purpose, setPurpose] = useState('')
  const { toast } = useToast()

  // When the wallet connects, automatically fetch eligibility
  useEffect(() => {
    let mounted = true
    const doCheck = async () => {
      if (!isConnected) return
      setLoadingEligibility(true)
      try {
        const walletAddress = (window as any).ethereum && (window as any).ethereum.selectedAddress ? (window as any).ethereum.selectedAddress : account || '0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B'
        const data = await checkLoanEligibility({ walletAddress })
        if (!mounted) return
        setEligibilityData(data)
        setLoanAmount(Math.min(100, data.loanLimit, 400))
      } catch (error) {
        console.error(error)
        toast({
          variant: 'destructive',
          title: 'Error de Elegibilidad',
          description: 'No se pudo verificar la elegibilidad de la wallet. Por favor, inténtalo de nuevo.',
        })
      } finally {
        if (mounted) setLoadingEligibility(false)
      }
    }

    doCheck()
    return () => { mounted = false }
  }, [isConnected, account])

  const collateral = eligibilityData ? loanAmount * 0.2 : 0
  const maxLoan = Math.min(eligibilityData?.loanLimit || 0, 400)

  const handleRequestLoan = () => {
    toast({
      title: 'Confirmación Requerida',
      description: `Por favor, confirma la transacción en tu wallet para un préstamo de ${loanAmount.toFixed(2)} USDT.`,
      className: 'bg-accent text-accent-foreground',
    })
  }

  // Always render the loans UI; wallet connection is available in the header

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-5xl">
      <div className="grid md:grid-cols-3 gap-6 items-start">
        <Card className="md:col-span-1 glassy p-6">
          <CardHeader>
            <CardTitle>Score Crediticio</CardTitle>
            <CardDescription>Basado en tu actividad on-chain.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center gap-4 pt-2">
            <div className="relative h-32 w-32">
              <svg className="w-full h-full" viewBox="0 0 36 36">
                <path className="text-border" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" strokeWidth="3"></path>
                <path className="text-primary transition-all duration-500" strokeDasharray={`${eligibilityData?.creditScore || 0}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" strokeWidth="3" strokeLinecap="round" transform="rotate(-90 18 18)"></path>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-3xl font-bold text-primary">{eligibilityData?.creditScore}</div>
            </div>
            <p className="font-medium">Límite de Préstamo: <span className="text-primary font-bold">{maxLoan.toFixed(2)} USDT</span></p>
          </CardContent>
        </Card>

  <Card className="md:col-span-2 glassy p-6">
          <CardHeader>
            <CardTitle>Calculadora de Préstamo</CardTitle>
            <CardDescription>Ajusta el monto de tu préstamo.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="loan-amount">Monto del préstamo: <span className="font-bold text-primary">{loanAmount.toFixed(2)} USDT</span></Label>
              <Slider
                id="loan-amount"
                min={0}
                max={maxLoan}
                step={10}
                value={[loanAmount]}
                onValueChange={(value) => {
                  // value may be number[] | undefined depending on underlying component, guard it
                  if (Array.isArray(value) && typeof value[0] === 'number') setLoanAmount(value[0])
                }}
                disabled={maxLoan <= 0}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="repayment-days">Tiempo de pago: <span className="font-bold text-primary">{repaymentDays} días</span></Label>
              <Slider
                id="repayment-days"
                min={1}
                max={30}
                step={1}
                value={[repaymentDays]}
                onValueChange={(value) => {
                  if (Array.isArray(value) && typeof value[0] === 'number') setRepaymentDays(value[0])
                }}
              />
            </div>
            {/* Propósito (opcional) */}
            <div className="space-y-2">
              <Label htmlFor="purpose">Propósito (opcional)</Label>
              <textarea
                id="purpose"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="Describe brevemente para qué usarás el préstamo (opcional)"
                className="w-full bg-input border border-border rounded-md p-3 text-sm resize-none h-24 focus:outline-none focus:ring-2 focus:ring-ring/50"
              />
            </div>
          </CardContent>
        </Card>

  <Card className="md:col-span-3 glassy p-6">
          <CardHeader>
            <CardTitle>Resumen de Transacción</CardTitle>
          </CardHeader>
          <CardContent className="grid sm:grid-cols-4 gap-4 text-center">
            <div className="bg-muted p-4 rounded-lg shadow-sm">
              <p className="text-sm text-muted-foreground">Monto Solicitado</p>
              <p className="text-2xl font-bold">{loanAmount.toFixed(2)}</p>
            </div>
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">Colateral (20%)</p>
              <p className="text-2xl font-bold">{collateral.toFixed(2)}</p>
            </div>
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">Comisión</p>
              <p className="text-2xl font-bold">{eligibilityData?.comision.toFixed(2)} USDT</p>
            </div>
            <div className="bg-muted p-4 rounded-lg ring-2 ring-primary">
              <p className="text-sm text-muted-foreground">Neto a Recibir</p>
              <p className="text-2xl font-bold text-primary">{loanAmount.toFixed(2)} USDT</p>
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full ui-cta" size="lg" onClick={handleRequestLoan} disabled={loanAmount <= 0}>Confirmar y Recibir Préstamo</Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
