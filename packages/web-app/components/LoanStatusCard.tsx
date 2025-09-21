'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { 
  Clock, 
  DollarSign, 
  Calendar, 
  AlertCircle, 
  CheckCircle, 
  XCircle,
  ExternalLink 
} from 'lucide-react'
import { useUser } from '@/contexts/UserContext'

interface Loan {
  id: string
  amount: number
  borrowedAt: string
  dueDate: string
  status: 'active' | 'repaid' | 'overdue' | 'defaulted'
  interestRate: number
  totalAmount: number
  repaidAmount: number
  collateralAmount: number
  txHash?: string
}

interface LoanStatusCardProps {
  loan?: Loan
  className?: string
}

export function LoanStatusCard({ loan, className }: LoanStatusCardProps) {
  const { user } = useUser()

  // Mock loan data if none provided
  const mockLoan: Loan = loan || {
    id: '1',
    amount: 200,
    borrowedAt: '2024-01-15T10:00:00Z',
    dueDate: '2024-02-15T10:00:00Z',
    status: 'active',
    interestRate: 0.08,
    totalAmount: 216,
    repaidAmount: 50,
    collateralAmount: 40,
    txHash: '0x1234...5678'
  }

  const currentLoan = loan || mockLoan

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-blue-100 text-blue-800'
      case 'repaid':
        return 'bg-green-100 text-green-800'
      case 'overdue':
        return 'bg-yellow-100 text-yellow-800'
      case 'defaulted':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <Clock className="w-4 h-4" />
      case 'repaid':
        return <CheckCircle className="w-4 h-4" />
      case 'overdue':
        return <AlertCircle className="w-4 h-4" />
      case 'defaulted':
        return <XCircle className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  const getDaysRemaining = (dueDate: string) => {
    const due = new Date(dueDate)
    const now = new Date()
    const diffTime = due.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return Math.max(0, diffDays)
  }

  const daysRemaining = getDaysRemaining(currentLoan.dueDate)
  const repaymentProgress = (currentLoan.repaidAmount / currentLoan.totalAmount) * 100
  const remainingAmount = currentLoan.totalAmount - currentLoan.repaidAmount

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatCurrency = (amount: number) => {
    return `${amount.toFixed(2)} USDT`
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <DollarSign className="w-5 h-5" />
            <span>Loan #{currentLoan.id}</span>
          </CardTitle>
          <Badge className={getStatusColor(currentLoan.status)}>
            <div className="flex items-center space-x-1">
              {getStatusIcon(currentLoan.status)}
              <span className="capitalize">{currentLoan.status}</span>
            </div>
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Loan Amount and Progress */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Total Amount</span>
            <span className="text-lg font-semibold">{formatCurrency(currentLoan.totalAmount)}</span>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Repaid</span>
              <span>{formatCurrency(currentLoan.repaidAmount)}</span>
            </div>
            <Progress value={repaymentProgress} className="h-2" />
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Remaining</span>
              <span className="font-medium">{formatCurrency(remainingAmount)}</span>
            </div>
          </div>
        </div>

        {/* Loan Details */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Principal</span>
            <div className="font-medium">{formatCurrency(currentLoan.amount)}</div>
          </div>
          <div>
            <span className="text-gray-600">Interest Rate</span>
            <div className="font-medium">{(currentLoan.interestRate * 100).toFixed(1)}%</div>
          </div>
          <div>
            <span className="text-gray-600">Collateral</span>
            <div className="font-medium">{formatCurrency(currentLoan.collateralAmount)}</div>
          </div>
          <div>
            <span className="text-gray-600">Days Remaining</span>
            <div className={`font-medium ${daysRemaining <= 7 ? 'text-red-600' : 'text-gray-900'}`}>
              {daysRemaining} days
            </div>
          </div>
        </div>

        {/* Dates */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Borrowed</span>
            <span>{formatDate(currentLoan.borrowedAt)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Due Date</span>
            <span className={daysRemaining <= 7 ? 'text-red-600 font-medium' : ''}>
              {formatDate(currentLoan.dueDate)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2">
          {currentLoan.status === 'active' && (
            <Button className="w-full bg-[#006D77] hover:bg-[#006D77]/90 text-white">
              Make Payment
            </Button>
          )}
          
          {currentLoan.txHash && (
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => window.open(`https://etherscan.io/tx/${currentLoan.txHash}`, '_blank')}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              View Transaction
            </Button>
          )}
        </div>

        {/* Warning for overdue loans */}
        {currentLoan.status === 'overdue' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-yellow-600" />
              <span className="text-sm text-yellow-800 font-medium">
                Loan is overdue. Please make payment to avoid penalties.
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

