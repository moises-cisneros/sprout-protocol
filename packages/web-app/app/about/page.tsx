import Header from "@/components/Header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"
import {
  Shield,
  Zap,
  Globe,
  Users,
  Lock,
  TrendingUp,
  CheckCircle,
  ArrowRight
} from "lucide-react"
import Link from "next/link"

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-[#333333] mb-6">
            About Sprout Protocol
          </h1>
          <p className="text-xl md:text-2xl text-[#333333]/80 mb-8 max-w-4xl mx-auto">
            Revolutionizing micro-lending through decentralized finance, built on EVM + Celestia for
            transparent, secure, and accessible financial services.
          </p>
        </div>

        {/* Mission Section */}
        <div className="mb-16">
          <Card className="bg-[#006D77] text-white">
            <CardContent className="p-12 text-center">
              <h2 className="text-3xl font-bold mb-6">Our Mission</h2>
              <p className="text-xl opacity-90 max-w-4xl mx-auto">
                To democratize access to credit by leveraging on-chain reputation and behavior,
                enabling anyone with a digital wallet to access micro-loans without traditional
                banking barriers.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <Card className="bg-white border-none shadow-lg">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-[#006D77] rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-[#333333] mb-2">Decentralized Security</h3>
              <p className="text-[#333333]/70">
                Built on EVM-compatible blockchains with Celestia for data availability,
                ensuring maximum security and transparency.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white border-none shadow-lg">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-[#FF6B35] rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-[#333333] mb-2">Instant Access</h3>
              <p className="text-[#333333]/70">
                Get approved for micro-loans in minutes using your on-chain reputation
                instead of traditional credit checks.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white border-none shadow-lg">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-[#8DD3C7] rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-[#333333]" />
              </div>
              <h3 className="text-xl font-semibold text-[#333333] mb-2">Global Access</h3>
              <p className="text-[#333333]/70">
                Available to anyone with an internet connection and a digital wallet,
                breaking down geographical barriers.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* How It Works */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#006D77] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">1</span>
              </div>
              <h3 className="text-lg font-semibold text-[#333333] mb-2">Connect Wallet</h3>
              <p className="text-[#333333]/70 text-sm">
                Connect your Ethereum wallet to access the protocol
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#FF6B35] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">2</span>
              </div>
              <h3 className="text-lg font-semibold text-[#333333] mb-2">Get Scored</h3>
              <p className="text-[#333333]/70 text-sm">
                Our algorithm analyzes your on-chain behavior and assigns a credit score
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#8DD3C7] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-[#333333]">3</span>
              </div>
              <h3 className="text-lg font-semibold text-[#333333] mb-2">Request Loan</h3>
              <p className="text-[#333333]/70 text-sm">
                Request a micro-loan up to your credit limit with 20% collateral
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">4</span>
              </div>
              <h3 className="text-lg font-semibold text-[#333333] mb-2">Get Funded</h3>
              <p className="text-[#333333]/70 text-sm">
                Receive your loan instantly and start building your credit history
              </p>
            </div>
          </div>
        </div>

        {/* Technology Stack */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">Technology Stack</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Lock className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-[#333333] mb-2">EVM Compatible</h3>
                <p className="text-[#333333]/70 text-sm">
                  Built on Ethereum-compatible blockchains for maximum compatibility
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Globe className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-[#333333] mb-2">Celestia Integration</h3>
                <p className="text-[#333333]/70 text-sm">
                  Leveraging Celestia for data availability and modular blockchain architecture
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-[#333333] mb-2">Smart Contracts</h3>
                <p className="text-[#333333]/70 text-sm">
                  Automated lending and borrowing through audited smart contracts
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Benefits */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">Why Choose Sprout?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">No Credit History Required</h3>
                  <p className="text-[#333333]/70">
                    Your on-chain behavior serves as your credit history
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">Transparent & Fair</h3>
                  <p className="text-[#333333]/70">
                    All transactions and scoring algorithms are transparent and verifiable
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">Low Collateral Requirements</h3>
                  <p className="text-[#333333]/70">
                    Only 20% collateral required, much lower than traditional DeFi protocols
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">Instant Approval</h3>
                  <p className="text-[#333333]/70">
                    Get approved for loans in minutes, not days or weeks
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">Global Access</h3>
                  <p className="text-[#333333]/70">
                    Available to anyone with an internet connection and digital wallet
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-[#333333] mb-1">Build Credit History</h3>
                  <p className="text-[#333333]/70">
                    Every successful repayment improves your credit score and loan limits
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="bg-[#006D77] rounded-2xl p-8 md:p-12 text-white mb-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Protocol Statistics</h2>
            <p className="text-xl opacity-90">
              Growing ecosystem of users and lenders
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-[#8DD3C7] mb-2">1,250+</div>
              <div className="text-lg opacity-90">Active Users</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-[#8DD3C7] mb-2">$2.5M+</div>
              <div className="text-lg opacity-90">Total Volume</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-[#8DD3C7] mb-2">342</div>
              <div className="text-lg opacity-90">Lenders</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-[#8DD3C7] mb-2">2.1%</div>
              <div className="text-lg opacity-90">Default Rate</div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <h2 className="text-3xl font-bold text-[#333333] mb-6">Ready to Get Started?</h2>
          <p className="text-xl text-[#333333]/80 mb-8 max-w-2xl mx-auto">
            Join thousands of users who are already building their credit history and accessing
            micro-loans through Sprout Protocol.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/app">
              <button className="bg-[#006D77] hover:bg-[#006D77]/90 text-white text-lg px-8 py-4 rounded-lg flex items-center space-x-2 mx-auto sm:mx-0">
                <span>Launch App</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </Link>
            <Link href="/for-partners">
              <button className="bg-[#8DD3C7] hover:bg-[#8DD3C7]/90 text-[#333333] text-lg px-8 py-4 rounded-lg flex items-center space-x-2 mx-auto sm:mx-0">
                <Users className="w-5 h-5" />
                <span>For Partners</span>
              </button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}