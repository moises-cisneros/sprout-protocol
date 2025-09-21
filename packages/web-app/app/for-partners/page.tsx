import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Code, 
  Zap, 
  Shield, 
  Users, 
  ArrowRight,
  CheckCircle,
  Globe,
  Lock,
  TrendingUp,
  DollarSign
} from "lucide-react"
import Link from "next/link"

export default function ForPartnersPage() {
  return (
    <div className="min-h-screen bg-[#F2F2F2]">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-[#333333] mb-6">
            For Integration Partners
          </h1>
          <p className="text-xl md:text-2xl text-[#333333]/80 mb-8 max-w-4xl mx-auto">
            Integrate Sprout Protocol into your platform and offer micro-lending services 
            to your users with our comprehensive API and SDK.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/api-docs">
              <Button size="lg" className="bg-[#006D77] hover:bg-[#006D77]/90 text-white">
                <Code className="w-5 h-5 mr-2" />
                View API Documentation
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="border-[#006D77] text-[#006D77] hover:bg-[#006D77] hover:text-white">
              <Users className="w-5 h-5 mr-2" />
              Contact Sales
            </Button>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">Why Partner With Us?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-[#006D77] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-[#333333] mb-2">Easy Integration</h3>
                <p className="text-[#333333]/70">
                  Simple REST API and SDK for quick integration into your existing platform
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-[#FF6B35] rounded-full flex items-center justify-center mx-auto mb-4">
                  <DollarSign className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-[#333333] mb-2">Revenue Sharing</h3>
                <p className="text-[#333333]/70">
                  Earn a percentage of transaction fees from loans originated through your platform
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-[#8DD3C7] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-[#333333]" />
                </div>
                <h3 className="text-xl font-semibold text-[#333333] mb-2">Risk Management</h3>
                <p className="text-[#333333]/70">
                  Built-in risk assessment and over-collateralization for secure lending
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Integration Options */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">Integration Options</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="bg-white border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Code className="w-6 h-6" />
                  <span>API Integration</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-[#333333]/70">
                  Integrate directly with our REST API for full control over the user experience.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">RESTful API endpoints</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Comprehensive documentation</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Webhook support</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Rate limiting and monitoring</span>
                  </div>
                </div>
                <Button className="w-full bg-[#006D77] hover:bg-[#006D77]/90 text-white">
                  <ArrowRight className="w-4 h-4 mr-2" />
                  View API Docs
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="w-6 h-6" />
                  <span>Widget Integration</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-[#333333]/70">
                  Embed our pre-built widgets into your platform for quick implementation.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Pre-built UI components</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Customizable styling</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Mobile responsive</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Easy JavaScript integration</span>
                  </div>
                </div>
                <Button className="w-full bg-[#8DD3C7] hover:bg-[#8DD3C7]/90 text-[#333333]">
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Get Widget Code
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Features */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">What You Get</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Globe className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-[#333333] mb-2">Global Reach</h3>
                <p className="text-[#333333]/70 text-sm">
                  Access to users worldwide through our decentralized network
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Lock className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-[#333333] mb-2">Secure & Compliant</h3>
                <p className="text-[#333333]/70 text-sm">
                  Built with security and compliance in mind
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-[#333333] mb-2">Scalable</h3>
                <p className="text-[#333333]/70 text-sm">
                  Handle high transaction volumes with our scalable infrastructure
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-6 h-6 text-yellow-600" />
                </div>
                <h3 className="text-lg font-semibold text-[#333333] mb-2">Support</h3>
                <p className="text-[#333333]/70 text-sm">
                  Dedicated support team to help with integration
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* API Endpoints Preview */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">API Endpoints</h2>
          <div className="bg-gray-900 rounded-lg p-6 overflow-x-auto">
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <Badge className="bg-green-500 text-white">GET</Badge>
                <code className="text-green-400">/api/v1/users/{`{address}`}/credit-score</code>
              </div>
              <div className="flex items-center space-x-4">
                <Badge className="bg-blue-500 text-white">POST</Badge>
                <code className="text-blue-400">/api/v1/loans/request</code>
              </div>
              <div className="flex items-center space-x-4">
                <Badge className="bg-green-500 text-white">GET</Badge>
                <code className="text-green-400">/api/v1/loans/{`{id}`}/status</code>
              </div>
              <div className="flex items-center space-x-4">
                <Badge className="bg-yellow-500 text-white">POST</Badge>
                <code className="text-yellow-400">/api/v1/loans/{`{id}`}/repay</code>
              </div>
              <div className="flex items-center space-x-4">
                <Badge className="bg-green-500 text-white">GET</Badge>
                <code className="text-green-400">/api/v1/pool/stats</code>
              </div>
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">Partnership Tiers</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="bg-white border-none shadow-lg">
              <CardHeader>
                <CardTitle className="text-center">Starter</CardTitle>
                <div className="text-center">
                  <span className="text-3xl font-bold">2%</span>
                  <span className="text-gray-600"> revenue share</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">API Access</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Basic Support</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Documentation</span>
                  </div>
                </div>
                <Button className="w-full" variant="outline">
                  Get Started
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg border-2 border-[#006D77]">
              <CardHeader>
                <CardTitle className="text-center">Professional</CardTitle>
                <div className="text-center">
                  <span className="text-3xl font-bold">1.5%</span>
                  <span className="text-gray-600"> revenue share</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Everything in Starter</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Priority Support</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Custom Integration</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Analytics Dashboard</span>
                  </div>
                </div>
                <Button className="w-full bg-[#006D77] hover:bg-[#006D77]/90 text-white">
                  Get Started
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardHeader>
                <CardTitle className="text-center">Enterprise</CardTitle>
                <div className="text-center">
                  <span className="text-3xl font-bold">1%</span>
                  <span className="text-gray-600"> revenue share</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Everything in Professional</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Dedicated Support</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">White-label Solution</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Custom Features</span>
                  </div>
                </div>
                <Button className="w-full" variant="outline">
                  Contact Sales
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-[#006D77] rounded-2xl p-8 md:p-12 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Partner With Us?</h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Join our growing ecosystem of partners and start offering micro-lending services to your users today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-[#006D77] hover:bg-gray-100">
              <Code className="w-5 h-5 mr-2" />
              Start Integration
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-[#006D77]">
              <Users className="w-5 h-5 mr-2" />
              Schedule Demo
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}