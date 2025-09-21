'use client'

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { ethers } from 'ethers'

interface WalletContextType {
  account: string | null
  provider: ethers.BrowserProvider | null
  signer: ethers.JsonRpcSigner | null
  isConnected: boolean
  isConnecting: boolean
  connectWallet: () => Promise<void>
  disconnectWallet: () => void
  error: string | null
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

export function useWallet() {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider')
  }
  return context
}

interface WalletProviderProps {
  children: ReactNode
}

export function WalletProvider({ children }: WalletProviderProps) {
  const [account, setAccount] = useState<string | null>(null)
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null)
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const connectWallet = async () => {
    try {
      setIsConnecting(true)
      setError(null)

      if (!window.ethereum) {
        throw new Error('MetaMask is not installed. Please install MetaMask to continue.')
      }

      const provider = new ethers.BrowserProvider(window.ethereum)
      const accounts = await provider.send('eth_requestAccounts', [])
      
      if (accounts.length === 0) {
        throw new Error('No accounts found')
      }

      const signer = await provider.getSigner()
      const address = await signer.getAddress()

      setAccount(address)
      setProvider(provider)
      setSigner(signer)
      setIsConnected(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect wallet')
      console.error('Wallet connection error:', err)
    } finally {
      setIsConnecting(false)
    }
  }

  const disconnectWallet = () => {
    setAccount(null)
    setProvider(null)
    setSigner(null)
    setIsConnected(false)
    setError(null)
  }

  // Check if wallet is already connected on mount
  useEffect(() => {
    const checkConnection = async () => {
      if (window.ethereum) {
        try {
          const provider = new ethers.BrowserProvider(window.ethereum)
          const accounts = await provider.listAccounts()
          
          if (accounts.length > 0) {
            const signer = await provider.getSigner()
            const address = await signer.getAddress()
            
            setAccount(address)
            setProvider(provider)
            setSigner(signer)
            setIsConnected(true)
          }
        } catch (err) {
          console.error('Error checking wallet connection:', err)
        }
      }
    }

    checkConnection()

    // Listen for account changes (defensive: not all providers implement the same APIs)
    let cleanup = () => {}

    if (window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          disconnectWallet()
        } else {
          connectWallet()
        }
      }

      // Helper to attach listener in a provider-compatible way
      const addListenerSafe = (emitter: any, eventName: string, listener: (...args: any[]) => void) => {
        if (!emitter) return
        try {
          if (typeof emitter.on === 'function') return emitter.on(eventName, listener)
          if (typeof emitter.addListener === 'function') return emitter.addListener(eventName, listener)
          if (typeof emitter.addEventListener === 'function') return emitter.addEventListener(eventName, listener)
        } catch (e) {
          console.warn('Failed to add listener safely', e)
        }
      }

      // Helper to remove listener in a provider-compatible way
      const removeListenerSafe = (emitter: any, eventName: string, listener: (...args: any[]) => void) => {
        if (!emitter) return
        try {
          if (typeof emitter.removeListener === 'function') return emitter.removeListener(eventName, listener)
          if (typeof emitter.off === 'function') return emitter.off(eventName, listener)
          if (typeof emitter.removeEventListener === 'function') return emitter.removeEventListener(eventName, listener)
        } catch (e) {
          console.warn('Failed to remove listener safely', e)
        }
      }

      addListenerSafe(window.ethereum, 'accountsChanged', handleAccountsChanged)

      cleanup = () => {
        // Defensive cleanup: try all removal variations and ignore errors
        try {
          removeListenerSafe(window.ethereum, 'accountsChanged', handleAccountsChanged)
        } catch (e) {
          console.warn('Error cleaning up accountsChanged listener', e)
        }
      }
    }

    return cleanup
  }, [])

  const value: WalletContextType = {
    account,
    provider,
    signer,
    isConnected,
    isConnecting,
    connectWallet,
    disconnectWallet,
    error,
  }

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    ethereum?: any
  }
}

