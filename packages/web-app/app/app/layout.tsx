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
            <header className="sticky top-4 z-50">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="px-4 py-3 header-glass rounded-2xl flex items-center justify-between h-16">
                        <Link href="/" className="flex items-center space-x-2">
                            <img src="/Isotipo_Sprout_Protocol.png" alt="Sprout" className="w-8 h-8 object-contain" />
                            <span className="font-bold text-lg text-primary">Sprout App</span>
                        </Link>

                        <div className="flex items-center space-x-4">
                            <AppWalletButton />
                        </div>
                    </div>
                </div>
            </header>

            <main className="relative min-h-screen overflow-hidden">
                {/* decorative animated gradient background (no images) */}
                <div className="absolute inset-0 -z-20 app-animated-bg" aria-hidden="true" />
                <div className="absolute inset-0 -z-10" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.04), rgba(0,0,0,0.10))' }} aria-hidden="true" />
                <div className="relative">{children}</div>
            </main>
        </div>
    )
}
