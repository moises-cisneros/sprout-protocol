'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown, Minus, Shield, Star } from 'lucide-react'
import { useUser } from '@/contexts/UserContext'

interface CreditScoreDisplayProps {
  className?: string
}

export function CreditScoreDisplay({ className }: CreditScoreDisplayProps) {
  const { user, isLoading } = useUser()

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-8 bg-gray-200 rounded w-3/4"></div>
            <div className="h-2 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!user) {
    return (
      <Card className={className}>
        <CardContent className="p-6 text-center">
          <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Credit Score</h3>
          <p className="text-gray-600 text-sm">
            Connect your wallet to see your credit score and loan eligibility
          </p>
        </CardContent>
      </Card>
    )
  }

  const creditScore = user.creditScore
  const maxScore = 1000
  const scorePercentage = (creditScore / maxScore) * 100

  const getScoreColor = (score: number) => {
    if (score >= 800) return 'text-green-600'
    if (score >= 600) return 'text-yellow-600'
    if (score >= 400) return 'text-orange-600'
    return 'text-red-600'
  }

  const getScoreLabel = (score: number) => {
    if (score >= 800) return 'Excellent'
    if (score >= 600) return 'Good'
    if (score >= 400) return 'Fair'
    return 'Poor'
  }

  const getScoreBadgeVariant = (score: number) => {
    if (score >= 800) return 'default'
    if (score >= 600) return 'secondary'
    if (score >= 400) return 'outline'
    return 'destructive'
  }

  const getTrendIcon = () => {
    // This would be calculated based on historical data
    const trend = 'up' // Placeholder
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-green-600" />
      case 'down':
        return <TrendingDown className="w-4 h-4 text-red-600" />
      default:
        return <Minus className="w-4 h-4 text-gray-600" />
    }
  }

  const getScoreFactors = () => {
    return [
      { label: 'Wallet Age', value: 'High', impact: 'positive' },
      { label: 'Transaction History', value: 'Medium', impact: 'positive' },
      { label: 'DeFi Activity', value: 'High', impact: 'positive' },
      { label: 'Repayment History', value: 'Good', impact: 'positive' },
    ]
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Star className="w-5 h-5" />
          <span>Credit Score</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Main Score Display */}
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="text-4xl font-bold text-gray-900">{creditScore}</div>
            <div className="text-sm text-gray-500">out of {maxScore}</div>
            <div className="absolute -top-2 -right-2">
              {getTrendIcon()}
            </div>
          </div>
          
          <div className="space-y-2">
            <Badge variant={getScoreBadgeVariant(creditScore)} className="text-sm">
              {getScoreLabel(creditScore)}
            </Badge>
            <Progress value={scorePercentage} className="w-full h-2" />
          </div>
        </div>

        {/* Score Breakdown */}
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-900">Score Factors</h4>
          <div className="space-y-3">
            {getScoreFactors().map((factor, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{factor.label}</span>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium">{factor.value}</span>
                  {factor.impact === 'positive' ? (
                    <TrendingUp className="w-4 h-4 text-green-600" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-600" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Loan Eligibility */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="font-semibold text-gray-900 mb-2">Loan Eligibility</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Max Loan Amount:</span>
              <span className="font-medium">{user.maxLoanAmount} USDT</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Collateral Required:</span>
              <span className="font-medium">20%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Interest Rate:</span>
              <span className="font-medium">
                {creditScore >= 800 ? '5%' : creditScore >= 600 ? '8%' : '12%'}
              </span>
            </div>
          </div>
        </div>

        {/* Reputation Score */}
        <div className="border-t pt-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-900">Reputation Score</span>
            <div className="flex items-center space-x-2">
              <span className="text-lg font-bold text-[#006D77]">{user.reputation}</span>
              <Star className="w-4 h-4 text-yellow-500" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

