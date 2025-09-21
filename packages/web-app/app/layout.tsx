import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { WalletProvider } from "@/contexts/WalletContext"
import { UserProvider } from "@/contexts/UserContext"
import { Toaster } from "@/components/ui/toaster"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Sprout Protocol - Micro-Préstamos Descentralizados",
  description:
    "Accede a préstamos en USDT usando tu historial on-chain como garantía. Construido sobre EVM + Celestia.",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <WalletProvider>
          <UserProvider>
            <Suspense fallback={null}>{children}</Suspense>
            <Toaster />
            <Analytics />
          </UserProvider>
        </WalletProvider>
      </body>
    </html>
  )
}
