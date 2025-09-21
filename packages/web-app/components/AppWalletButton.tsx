"use client"

import React, { useState } from "react"
import { useWallet } from "@/contexts/WalletContext"
import { Wallet, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { WalletConnect } from "@/components/WalletConnect"

export default function AppWalletButton() {
    const { account, isConnected } = useWallet()
    const [open, setOpen] = useState(false)

    const short = account ? `${account.slice(0, 6)}...${account.slice(-4)}` : null

    return (
        <div className="fixed top-4 right-4 z-50">
            <div className="flex items-center space-x-2">
                <Button
                    onClick={() => setOpen((s) => !s)}
                    className="flex items-center space-x-2 bg-white/90 shadow-sm border"
                >
                    <Wallet className="w-4 h-4" />
                    <span className="text-sm font-medium">
                        {isConnected ? short : "Connect"}
                    </span>
                    <ChevronDown className="w-3 h-3" />
                </Button>
            </div>

            {open && (
                <div className="mt-2 w-80">
                    <WalletConnect />
                </div>
            )}
        </div>
    )
}
