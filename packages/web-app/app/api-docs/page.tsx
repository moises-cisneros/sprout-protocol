'use client'

import { Footer } from "@/components/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Code,
  Copy,
  CheckCircle,
  ArrowRight,
  Globe,
  Lock,
  Zap,
  Users
} from "lucide-react"
import { useState } from "react"
import { Navigation } from "@/components/navigation"

export default function ApiDocsPage() {
  const [copiedEndpoint, setCopiedEndpoint] = useState<string | null>(null)

  const copyToClipboard = (text: string, endpoint: string) => {
    navigator.clipboard.writeText(text)
    setCopiedEndpoint(endpoint)
    setTimeout(() => setCopiedEndpoint(null), 2000)
  }

  const endpoints = [
    {
      method: "GET",
      path: "/api/v1/users/{address}/credit-score",
      description: "Get credit score for a user address",
      color: "bg-green-500",
      example: {
        request: `curl -X GET "https://api.sproutprotocol.com/v1/users/0x1234...5678/credit-score" \\
  -H "Authorization: Bearer YOUR_API_KEY"`,
        response: `{
  "address": "0x1234...5678",
  "creditScore": 750,
  "maxLoanAmount": 300,
  "reputation": 85,
  "lastUpdated": "2024-01-15T10:00:00Z"
}`
      }
    },
    {
      method: "POST",
      path: "/api/v1/loans/request",
      description: "Request a new loan",
      color: "bg-blue-500",
      example: {
        request: `curl -X POST "https://api.sproutprotocol.com/v1/loans/request" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -d '{
    "amount": 200,
    "duration": 30,
    "purpose": "Emergency funds"
  }'`,
        response: `{
  "loanId": "loan_123456",
  "status": "pending",
  "amount": 200,
  "collateralRequired": 40,
  "interestRate": 0.05,
  "dueDate": "2024-02-15T10:00:00Z"
}`
      }
    },
    {
      method: "GET",
      path: "/api/v1/loans/{id}/status",
      description: "Get loan status and details",
      color: "bg-green-500",
      example: {
        request: `curl -X GET "https://api.sproutprotocol.com/v1/loans/loan_123456/status" \\
  -H "Authorization: Bearer YOUR_API_KEY"`,
        response: `{
  "loanId": "loan_123456",
  "status": "active",
  "amount": 200,
  "repaidAmount": 50,
  "remainingAmount": 150,
  "dueDate": "2024-02-15T10:00:00Z",
  "interestRate": 0.05
}`
      }
    },
    {
      method: "POST",
      path: "/api/v1/loans/{id}/repay",
      description: "Make a loan repayment",
      color: "bg-yellow-500",
      example: {
        request: `curl -X POST "https://api.sproutprotocol.com/v1/loans/loan_123456/repay" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -d '{
    "amount": 50,
    "txHash": "0xabcdef..."
  }'`,
        response: `{
  "success": true,
  "transactionId": "tx_789012",
  "remainingAmount": 100,
  "nextPaymentDue": "2024-02-01T10:00:00Z"
}`
      }
    },
    {
      method: "GET",
      path: "/api/v1/pool/stats",
      description: "Get lending pool statistics",
      color: "bg-green-500",
      example: {
        request: `curl -X GET "https://api.sproutprotocol.com/v1/pool/stats" \\
  -H "Authorization: Bearer YOUR_API_KEY"`,
        response: `{
  "totalPoolSize": 1250000,
  "totalLenders": 342,
  "averageAPY": 0.085,
  "activeLoans": 89,
  "defaultRate": 0.021
}`
      }
    }
  ]

  return (
    <div className="min-h-screen bg-[#F2F2F2]">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-[#333333] mb-6">
            API Documentation
          </h1>
          <p className="text-xl md:text-2xl text-[#333333]/80 mb-8 max-w-4xl mx-auto">
            Comprehensive API documentation for integrating Sprout Protocol into your platform
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-[#006D77] hover:bg-[#006D77]/90 text-white">
              <Code className="w-5 h-5 mr-2" />
              Get API Key
            </Button>
            <Button size="lg" variant="outline" className="border-[#006D77] text-[#006D77] hover:bg-[#006D77] hover:text-white">
              <Globe className="w-5 h-5 mr-2" />
              View on GitHub
            </Button>
          </div>
        </div>

        {/* Quick Start */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">Quick Start</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-[#006D77] rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-white">1</span>
                </div>
                <h3 className="text-xl font-semibold text-[#333333] mb-2">Get API Key</h3>
                <p className="text-[#333333]/70">
                  Sign up and get your API key from the dashboard
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-[#FF6B35] rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-white">2</span>
                </div>
                <h3 className="text-xl font-semibold text-[#333333] mb-2">Make Request</h3>
                <p className="text-[#333333]/70">
                  Use our REST API to integrate lending functionality
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-[#8DD3C7] rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-[#333333]">3</span>
                </div>
                <h3 className="text-xl font-semibold text-[#333333] mb-2">Go Live</h3>
                <p className="text-[#333333]/70">
                  Deploy your integration and start serving users
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* API Endpoints */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">API Endpoints</h2>

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="examples">Code Examples</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {endpoints.map((endpoint, index) => (
                <Card key={index} className="bg-white border-none shadow-lg">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <Badge className={`${endpoint.color} text-white`}>
                          {endpoint.method}
                        </Badge>
                        <code className="text-lg font-mono">{endpoint.path}</code>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(endpoint.path, endpoint.path)}
                      >
                        {copiedEndpoint === endpoint.path ? (
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                    <p className="text-[#333333]/70 mt-2">{endpoint.description}</p>
                  </CardHeader>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="examples" className="space-y-6">
              {endpoints.map((endpoint, index) => (
                <Card key={index} className="bg-white border-none shadow-lg">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <Badge className={`${endpoint.color} text-white`}>
                          {endpoint.method}
                        </Badge>
                        <code className="text-lg font-mono">{endpoint.path}</code>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(endpoint.example.request, `request-${index}`)}
                        >
                          {copiedEndpoint === `request-${index}` ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                    <p className="text-[#333333]/70 mt-2">{endpoint.description}</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Request</h4>
                      <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
                        <pre className="text-green-400 text-sm">
                          <code>{endpoint.example.request}</code>
                        </pre>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Response</h4>
                      <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
                        <pre className="text-blue-400 text-sm">
                          <code>{endpoint.example.response}</code>
                        </pre>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
          </Tabs>
        </div>

        {/* Authentication */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">Authentication</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="bg-white border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Lock className="w-6 h-6" />
                  <span>API Key Authentication</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-[#333333]/70">
                  All API requests require authentication using your API key. Include it in the Authorization header.
                </p>
                <div className="bg-gray-900 rounded-lg p-4">
                  <pre className="text-green-400 text-sm">
                    <code>Authorization: Bearer YOUR_API_KEY</code>
                  </pre>
                </div>
                <p className="text-sm text-gray-600">
                  You can get your API key from the dashboard after signing up.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="w-6 h-6" />
                  <span>Rate Limiting</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-[#333333]/70">
                  API requests are rate limited to ensure fair usage and system stability.
                </p>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Free Tier:</span>
                    <span className="text-sm font-medium">100 requests/hour</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Pro Tier:</span>
                    <span className="text-sm font-medium">1,000 requests/hour</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Enterprise:</span>
                    <span className="text-sm font-medium">10,000 requests/hour</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* SDKs and Libraries */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-[#333333] mb-12">SDKs & Libraries</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Code className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-[#333333] mb-2">JavaScript</h3>
                <p className="text-[#333333]/70 text-sm mb-4">
                  Official JavaScript SDK for web applications
                </p>
                <Button size="sm" variant="outline" className="w-full">
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Install
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Code className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-[#333333] mb-2">Python</h3>
                <p className="text-[#333333]/70 text-sm mb-4">
                  Python SDK for backend integrations
                </p>
                <Button size="sm" variant="outline" className="w-full">
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Install
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Code className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-[#333333] mb-2">React</h3>
                <p className="text-[#333333]/70 text-sm mb-4">
                  React components for easy integration
                </p>
                <Button size="sm" variant="outline" className="w-full">
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Install
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Code className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-[#333333] mb-2">Node.js</h3>
                <p className="text-[#333333]/70 text-sm mb-4">
                  Node.js SDK for server-side applications
                </p>
                <Button size="sm" variant="outline" className="w-full">
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Install
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Support */}
        <div className="bg-[#006D77] rounded-2xl p-8 md:p-12 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Need Help?</h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Our developer support team is here to help you integrate Sprout Protocol successfully.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-[#006D77] hover:bg-gray-100">
              <Users className="w-5 h-5 mr-2" />
              Contact Support
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-[#006D77]">
              <Globe className="w-5 h-5 mr-2" />
              Join Discord
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}