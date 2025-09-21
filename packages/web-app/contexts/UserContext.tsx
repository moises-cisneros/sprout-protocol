'use client'

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { useWallet } from './WalletContext'
import useSWR from 'swr'

interface User {
  id: string
  address: string
  creditScore: number
  maxLoanAmount: number
  totalBorrowed: number
  totalRepaid: number
  activeLoans: number
  reputation: number
}

interface UserContextType {
  user: User | null
  isLoading: boolean
  error: string | null
  refreshUser: () => void
}

const UserContext = createContext<UserContextType | undefined>(undefined)

export function useUser() {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}

interface UserProviderProps {
  children: ReactNode
}

// Fetcher function for SWR
const fetcher = async (url: string): Promise<User> => {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('Failed to fetch user data')
  }
  return response.json()
}

export function UserProvider({ children }: UserProviderProps) {
  const { account, isConnected } = useWallet()
  const [user, setUser] = useState<User | null>(null)

  // Fetch user data when wallet is connected
  const { data, error, isLoading, mutate } = useSWR(
    isConnected && account ? `/api/users/${account}` : null,
    fetcher,
    {
      refreshInterval: 30000, // Refresh every 30 seconds
      revalidateOnFocus: true,
    }
  )

  useEffect(() => {
    if (data) {
      setUser(data)
    } else if (!isConnected) {
      setUser(null)
    }
  }, [data, isConnected])

  const refreshUser = () => {
    mutate()
  }

  const value: UserContextType = {
    user,
    isLoading,
    error: error?.message || null,
    refreshUser,
  }

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}

