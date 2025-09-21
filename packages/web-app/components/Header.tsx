"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import dynamic from "next/dynamic"

// Load the AppWalletButton dynamically to avoid client/server mismatch in server components
const AppWalletButton = dynamic(() => import("@/components/AppWalletButton"), { ssr: false })

export default function Header() {
    const pathname = usePathname()
    const [isMenuOpen, setIsMenuOpen] = useState(false)

    // Hide header on app page
    if (pathname?.startsWith("/app")) {
        return null
    }

    const navigationItems = [
        { name: "About", href: "/about" },
        { name: "For Partners", href: "/partners" },
        { name: "Contact", href: "/contact" },
    ]

    const handleLaunchApp = () => {
        // Launch the app area directly
        window.open("/app", "_blank", "noopener,noreferrer")
    }

    return (
        <header className="bg-white/95 backdrop-blur-sm border-b border-border sticky top-0 z-50">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                            <span className="text-primary-foreground font-bold text-sm">S</span>
                        </div>
                        <span className="font-bold text-xl text-foreground">
                            Sprout Protocol
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center space-x-8">
                        {navigationItems.map((item) => (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`text-sm font-medium transition-colors hover:text-primary ${pathname === item.href
                                    ? "text-primary"
                                    : "text-muted-foreground"
                                    }`}
                            >
                                {item.name}
                            </Link>
                        ))}
                        <Button
                            onClick={handleLaunchApp}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground"
                        >
                            Lanzar App
                        </Button>
                        <AppWalletButton />
                    </nav>

                    {/* Mobile menu button */}
                    <button
                        className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    >
                        <span className="sr-only">Abrir menú principal</span>
                        {isMenuOpen ? (
                            <X className="block h-6 w-6" aria-hidden="true" />
                        ) : (
                            <Menu className="block h-6 w-6" aria-hidden="true" />
                        )}
                    </button>
                </div>

                {/* Mobile Navigation */}
                {isMenuOpen && (
                    <div className="md:hidden">
                        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-border">
                            {navigationItems.map((item) => (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${pathname === item.href
                                        ? "text-primary bg-primary/10"
                                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                                        }`}
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    {item.name}
                                </Link>
                            ))}
                            <div className="px-3 py-2">
                                <Button
                                    onClick={() => {
                                        handleLaunchApp()
                                        setIsMenuOpen(false)
                                    }}
                                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                                >
                                    Lanzar App
                                </Button>
                                <div className="mt-2">
                                    <AppWalletButton />
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </header>
    )
}