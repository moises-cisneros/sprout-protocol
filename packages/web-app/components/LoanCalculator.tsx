'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Calculator, AlertTriangle } from 'lucide-react'
import { useUser } from '@/contexts/UserContext'

interface LoanCalculatorProps {
  onCalculate?: (amount: number, duration: number) => void
  className?: string
}

export function LoanCalculator({ onCalculate, className }: LoanCalculatorProps) {
  const { user } = useUser()
  const [loanAmount, setLoanAmount] = useState(100)
  const [duration, setDuration] = useState(30)
  const [collateralAmount, setCollateralAmount] = useState(0)
  const [interestRate, setInterestRate] = useState(0)
  const [totalRepayment, setTotalRepayment] = useState(0)

  const maxLoanAmount = user?.maxLoanAmount || 400
  const minLoanAmount = 10

  // Calculate loan details
  useEffect(() => {
    const collateral = loanAmount * 0.2 // 20% collateral requirement
    const rate = duration <= 30 ? 0.05 : duration <= 60 ? 0.08 : 0.12 // Interest rates based on duration
    const interest = loanAmount * rate
    const total = loanAmount + interest

    setCollateralAmount(collateral)
    setInterestRate(rate * 100)
    setTotalRepayment(total)
  }, [loanAmount, duration])

  const handleAmountChange = (value: number[]) => {
    const v = value && value[0] !== undefined ? value[0] : minLoanAmount
    setLoanAmount(Math.min(Math.max(v, minLoanAmount), maxLoanAmount))
  }

  const handleDurationChange = (value: number[]) => {
    const v = value && value[0] !== undefined ? value[0] : 7
    setDuration(v)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value) || 0
    setLoanAmount(Math.min(Math.max(value, minLoanAmount), maxLoanAmount))
  }

  const handleCalculate = () => {
    if (onCalculate) {
      onCalculate(loanAmount, duration)
    }
  }

  const isAmountValid = loanAmount >= minLoanAmount && loanAmount <= maxLoanAmount
  const isAmountExceeded = loanAmount > maxLoanAmount

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Calculator className="w-5 h-5" />
          <span>Calculadora de Préstamo</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Loan Amount */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="loan-amount">Monto del Préstamo (USDT)</Label>
            <Badge variant="outline" className="text-xs">
              Max: {maxLoanAmount} USDT
            </Badge>
          </div>
          <div className="space-y-2">
            <Slider
              value={[loanAmount]}
              onValueChange={handleAmountChange}
              min={minLoanAmount}
              max={maxLoanAmount}
              step={10}
              className="w-full"
            />
            <div className="flex items-center space-x-2">
              <Input
                id="loan-amount"
                type="number"
                value={loanAmount}
                onChange={handleInputChange}
                min={minLoanAmount}
                max={maxLoanAmount}
                className={`w-24 ${!isAmountValid ? 'border-red-500' : ''}`}
              />
              <span className="text-sm text-gray-500">USDT</span>
            </div>
            {isAmountExceeded && (
              <div className="flex items-center space-x-1 text-red-600 text-sm">
                <AlertTriangle className="w-4 h-4" />
                <span>El monto excede tu límite de crédito</span>
              </div>
            )}
          </div>
        </div>

        {/* Duration */}
        <div className="space-y-3">
          <Label htmlFor="duration">Plazo (días)</Label>
          <div className="space-y-2">
            <Slider
              value={[duration]}
              onValueChange={handleDurationChange}
              min={7}
              max={90}
              step={1}
              className="w-full"
            />
            <div className="flex items-center space-x-2">
              <Input
                id="duration"
                type="number"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value) || 7)}
                min={7}
                max={90}
                className="w-24"
              />
              <span className="text-sm text-gray-500">días</span>
            </div>
          </div>
        </div>

        {/* Loan Summary */}
        <div className="bg-gray-50 rounded-lg p-4 space-y-3">
          <h4 className="font-semibold text-gray-900">Resumen del Préstamo</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Principal:</span>
              <span className="font-medium">{loanAmount} USDT</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Tasa de Interés:</span>
              <span className="font-medium">{interestRate.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Plazo:</span>
              <span className="font-medium">{duration} días</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Colateral requerido:</span>
              <span className="font-medium">{collateralAmount.toFixed(2)} USDT</span>
            </div>
            <div className="border-t pt-2">
              <div className="flex justify-between font-semibold">
                <span>Total Repayment:</span>
                <span className="text-[#006D77]">{totalRepayment.toFixed(2)} USDT</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <Button
          onClick={handleCalculate}
          disabled={!isAmountValid || !user}
          className="w-full bg-[#006D77] hover:bg-[#006D77]/90 text-white"
        >
          {user ? 'Calcular Préstamo' : 'Conecta la Wallet para continuar'}
        </Button>

        {!user && (
          <p className="text-xs text-gray-500 text-center">
            Conecta tu wallet para ver tu límite de crédito y calcular préstamos
          </p>
        )}
      </CardContent>
    </Card>
  )
}

