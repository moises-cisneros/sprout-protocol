"use client"

import React from "react"
import { useWallet } from "@/contexts/WalletContext"
import { Wallet } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function AppWalletButton() {
    const { account, isConnected, connectWallet, disconnectWallet, isConnecting } = useWallet()

    const short = account ? `${account.slice(0, 6)}...${account.slice(-4)}` : null

    return (
        <div className="relative">
            <div className="flex items-center space-x-2">
                {!isConnected ? (
                    <Button
                        onClick={connectWallet}
                        className="flex items-center space-x-2 bg-secondary text-secondary-foreground shadow-sm border border-transparent hover:scale-[1.02] transition-transform"
                        disabled={isConnecting}
                    >
                        <Wallet className="w-4 h-4" />
                        <span className="text-sm font-medium">{isConnecting ? 'Conectando...' : 'Conectar'}</span>
                    </Button>
                ) : (
                    <div className="flex items-center space-x-2">
                        <div className="px-3 py-1 bg-green-100 rounded text-sm">{short}</div>
                        <Button variant="outline" size="sm" onClick={disconnectWallet}>Desconectar</Button>
                    </div>
                )}
            </div>
        </div>
    )
}
