"use client"

import React from "react"
import Link from "next/link"
import dynamic from "next/dynamic"
import { Inter } from "next/font/google"
import "../globals.css"

const inter = Inter({ subsets: ["latin"] })
const AppWalletButton = dynamic(() => import("@/components/AppWalletButton"), { ssr: false })

export default function AppAreaLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className={inter.className}>
            <header className="bg-white/95 backdrop-blur-sm border-b border-border sticky top-0 z-50">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <Link href="/" className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                                <span className="text-primary-foreground font-bold text-sm">S</span>
                            </div>
                            <span className="font-bold text-lg text-foreground">Sprout App</span>
                        </Link>

                        <div className="flex items-center space-x-4">
                            <AppWalletButton />
                        </div>
                    </div>
                </div>
            </header>

            <main>{children}</main>
        </div>
    )
}
