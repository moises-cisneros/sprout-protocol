'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Search, 
  ExternalLink, 
  Download, 
  Filter,
  ArrowUpDown,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react'
import { useUser } from '@/contexts/UserContext'

interface Transaction {
  id: string
  type: 'borrow' | 'repay' | 'collateral_add' | 'collateral_remove' | 'liquidation'
  amount: number
  timestamp: string
  txHash: string
  status: 'pending' | 'confirmed' | 'failed'
  blockNumber?: number
  gasUsed?: number
}

interface TransactionHistoryProps {
  className?: string
}

export function TransactionHistory({ className }: TransactionHistoryProps) {
  const { user } = useUser()
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'type'>('date')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  // Mock transaction data
  const mockTransactions: Transaction[] = [
    {
      id: '1',
      type: 'borrow',
      amount: 200,
      timestamp: '2024-01-15T10:00:00Z',
      txHash: '0x1234567890abcdef1234567890abcdef12345678',
      status: 'confirmed',
      blockNumber: 19000000,
      gasUsed: 150000
    },
    {
      id: '2',
      type: 'repay',
      amount: 50,
      timestamp: '2024-01-20T14:30:00Z',
      txHash: '0xabcdef1234567890abcdef1234567890abcdef12',
      status: 'confirmed',
      blockNumber: 19001000,
      gasUsed: 120000
    },
    {
      id: '3',
      type: 'collateral_add',
      amount: 40,
      timestamp: '2024-01-15T10:05:00Z',
      txHash: '0x9876543210fedcba9876543210fedcba98765432',
      status: 'confirmed',
      blockNumber: 19000001,
      gasUsed: 100000
    },
    {
      id: '4',
      type: 'repay',
      amount: 100,
      timestamp: '2024-01-25T09:15:00Z',
      txHash: '0xfedcba9876543210fedcba9876543210fedcba98',
      status: 'pending',
    },
    {
      id: '5',
      type: 'borrow',
      amount: 150,
      timestamp: '2024-01-10T16:45:00Z',
      txHash: '0x5555555555555555555555555555555555555555',
      status: 'failed',
    }
  ]

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'borrow':
        return 'Borrow'
      case 'repay':
        return 'Repay'
      case 'collateral_add':
        return 'Add Collateral'
      case 'collateral_remove':
        return 'Remove Collateral'
      case 'liquidation':
        return 'Liquidation'
      default:
        return type
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'borrow':
        return 'bg-blue-100 text-blue-800'
      case 'repay':
        return 'bg-green-100 text-green-800'
      case 'collateral_add':
        return 'bg-purple-100 text-purple-800'
      case 'collateral_remove':
        return 'bg-orange-100 text-orange-800'
      case 'liquidation':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-600" />
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-600" />
      default:
        return <Clock className="w-4 h-4 text-gray-600" />
    }
  }

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatAmount = (amount: number, type: string) => {
    const sign = type === 'borrow' || type === 'collateral_add' ? '+' : '-'
    return `${sign}${amount.toFixed(2)} USDT`
  }

  const formatTxHash = (hash: string) => {
    return `${hash.slice(0, 6)}...${hash.slice(-4)}`
  }

  const filteredTransactions = mockTransactions
    .filter(tx => {
      const matchesSearch = tx.txHash.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           getTypeLabel(tx.type).toLowerCase().includes(searchTerm.toLowerCase())
      const matchesFilter = filterType === 'all' || tx.type === filterType
      return matchesSearch && matchesFilter
    })
    .sort((a, b) => {
      let comparison = 0
      switch (sortBy) {
        case 'date':
          comparison = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
          break
        case 'amount':
          comparison = a.amount - b.amount
          break
        case 'type':
          comparison = a.type.localeCompare(b.type)
          break
      }
      return sortOrder === 'asc' ? comparison : -comparison
    })

  const handleSort = (column: 'date' | 'amount' | 'type') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(column)
      setSortOrder('desc')
    }
  }

  const exportTransactions = () => {
    const csvContent = [
      ['Date', 'Type', 'Amount (USDT)', 'Status', 'Transaction Hash'],
      ...filteredTransactions.map(tx => [
        formatDate(tx.timestamp),
        getTypeLabel(tx.type),
        tx.amount.toString(),
        tx.status,
        tx.txHash
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'transactions.csv'
    a.click()
    window.URL.revokeObjectURL(url)
  }

  if (!user) {
    return (
      <Card className={className}>
        <CardContent className="p-6 text-center">
          <p className="text-gray-600">Connect your wallet to view transaction history</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Transaction History</CardTitle>
          <Button variant="outline" size="sm" onClick={exportTransactions}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#006D77]"
            aria-label="Filter transactions by type"
          >
            <option value="all">All Types</option>
            <option value="borrow">Borrow</option>
            <option value="repay">Repay</option>
            <option value="collateral_add">Add Collateral</option>
            <option value="collateral_remove">Remove Collateral</option>
            <option value="liquidation">Liquidation</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('date')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Date</span>
                    <ArrowUpDown className="w-4 h-4" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('type')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Type</span>
                    <ArrowUpDown className="w-4 h-4" />
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('amount')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Amount</span>
                    <ArrowUpDown className="w-4 h-4" />
                  </div>
                </TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Transaction</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell className="text-sm">
                    {formatDate(tx.timestamp)}
                  </TableCell>
                  <TableCell>
                    <Badge className={getTypeColor(tx.type)}>
                      {getTypeLabel(tx.type)}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">
                    {formatAmount(tx.amount, tx.type)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      {getStatusIcon(tx.status)}
                      <span className="capitalize text-sm">{tx.status}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(`https://etherscan.io/tx/${tx.txHash}`, '_blank')}
                      className="text-xs"
                    >
                      <ExternalLink className="w-3 h-3 mr-1" />
                      {formatTxHash(tx.txHash)}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {filteredTransactions.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No transactions found</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
