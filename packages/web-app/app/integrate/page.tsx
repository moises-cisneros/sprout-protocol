import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function IntegratePage() {
  return (
    <div className="min-h-screen bg-[#F2F2F2]">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-[#333333] mb-6 text-balance">
            Integra Sprout Protocol en tu dApp o Wallet
          </h1>
          <p className="text-xl md:text-2xl text-[#333333]/80 max-w-4xl mx-auto text-pretty">
            Ofrece micro-préstamos a tus usuarios mediante nuestra API simple y segura.
          </p>
        </div>

        {/* Integration Steps */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-[#333333] text-center mb-12">Pasos de Integración</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-[#006D77] rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl">
                  1
                </div>
                <h3 className="text-lg font-semibold text-[#333333] mb-2">Regístrate para obtener una API Key</h3>
                <p className="text-[#333333]/70 text-sm">
                  Crea tu cuenta de desarrollador y obtén credenciales de acceso seguras
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-[#FF6B35] rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl">
                  2
                </div>
                <h3 className="text-lg font-semibold text-[#333333] mb-2">Consulta nuestra documentación</h3>
                <p className="text-[#333333]/70 text-sm">
                  Revisa endpoints de scoring y préstamos con ejemplos completos
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-[#8DD3C7] rounded-full flex items-center justify-center mx-auto mb-4 text-[#333333] font-bold text-xl">
                  3
                </div>
                <h3 className="text-lg font-semibold text-[#333333] mb-2">Implementa el flujo de préstamos</h3>
                <p className="text-[#333333]/70 text-sm">Integra los endpoints en tu aplicación usando nuestro SDK</p>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-[#006D77] rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl">
                  4
                </div>
                <h3 className="text-lg font-semibold text-[#333333] mb-2">Gestiona préstamos</h3>
                <p className="text-[#333333]/70 text-sm">
                  Monitorea y administra préstamos a través de nuestro dashboard
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Developer Features */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-[#333333] text-center mb-12">Características para Desarrolladores</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-8">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-[#006D77] rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-[#333333] mb-2">
                      API RESTful con documentación completa
                    </h3>
                    <p className="text-[#333333]/70">
                      Endpoints bien documentados con ejemplos de código, esquemas de respuesta y casos de uso
                      detallados.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-8">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-[#FF6B35] rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 17h5l-5 5v-5zM4.828 7l2.828 2.828L5.828 12l2.828 2.828L4.828 17H1l4-5-4-5h3.828z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-[#333333] mb-2">Webhooks para eventos de préstamos</h3>
                    <p className="text-[#333333]/70">
                      Recibe notificaciones en tiempo real sobre cambios de estado, pagos y liquidaciones de préstamos.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-8">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-[#8DD3C7] rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-[#333333]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-[#333333] mb-2">SDK para fácil integración</h3>
                    <p className="text-[#333333]/70">
                      Librerías oficiales para JavaScript, Python y otros lenguajes populares con métodos simplificados.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-none shadow-lg">
              <CardContent className="p-8">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-[#006D77] rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-[#333333] mb-2">
                      Soporte para múltiples wallets y redes
                    </h3>
                    <p className="text-[#333333]/70">
                      Compatible con MetaMask, WalletConnect y otras wallets populares en múltiples redes EVM.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Code Examples */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-[#333333] text-center mb-12">Ejemplos de Código</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="bg-[#333333] border-none shadow-lg">
              <CardHeader>
                <CardTitle className="text-[#8DD3C7] text-lg">Consultar Score Crediticio</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-sm text-gray-300 overflow-x-auto">
                  <code>{`// JavaScript SDK
import { SproutClient } from '@sprout/sdk';

const client = new SproutClient({
  apiKey: 'your-api-key'
});

const score = await client.getCreditScore({
  walletAddress: '0x...'
});

console.log('Credit Score:', score.value);
console.log('Max Loan:', score.maxLoanAmount);`}</code>
                </pre>
              </CardContent>
            </Card>

            <Card className="bg-[#333333] border-none shadow-lg">
              <CardHeader>
                <CardTitle className="text-[#8DD3C7] text-lg">Crear Préstamo</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-sm text-gray-300 overflow-x-auto">
                  <code>{`// Crear nuevo préstamo
const loan = await client.createLoan({
  walletAddress: '0x...',
  amount: 100, // USDT
  duration: 30, // días
  collateral: 20, // USDT (20%)
  purpose: 'Liquidez temporal'
});

console.log('Loan ID:', loan.id);
console.log('Status:', loan.status);`}</code>
                </pre>
              </CardContent>
            </Card>

            <Card className="bg-[#333333] border-none shadow-lg">
              <CardHeader>
                <CardTitle className="text-[#8DD3C7] text-lg">API REST Endpoints</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-sm text-gray-300 overflow-x-auto">
                  <code>{`// GET /api/v1/credit-score/:address
curl -X GET \\
  "https://api.sprout.finance/v1/credit-score/0x..." \\
  -H "Authorization: Bearer your-api-key"

// POST /api/v1/loans
curl -X POST \\
  "https://api.sprout.finance/v1/loans" \\
  -H "Authorization: Bearer your-api-key" \\
  -H "Content-Type: application/json" \\
  -d '{"amount": 100, "duration": 30}'`}</code>
                </pre>
              </CardContent>
            </Card>

            <Card className="bg-[#333333] border-none shadow-lg">
              <CardHeader>
                <CardTitle className="text-[#8DD3C7] text-lg">Webhook Configuration</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-sm text-gray-300 overflow-x-auto">
                  <code>{`// Configurar webhook
const webhook = await client.createWebhook({
  url: 'https://your-app.com/webhook',
  events: [
    'loan.created',
    'loan.funded',
    'loan.repaid',
    'loan.defaulted'
  ]
});

// Manejar eventos
app.post('/webhook', (req, res) => {
  const { event, data } = req.body;
  console.log('Event:', event, data);
});`}</code>
                </pre>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-[#006D77] rounded-2xl p-8 md:p-12 text-white text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">¿Listo para Integrar?</h2>
          <p className="text-xl opacity-90 mb-8">Comienza a ofrecer micro-préstamos a tus usuarios en minutos</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-[#8DD3C7] hover:bg-[#8DD3C7]/90 text-[#333333] text-lg px-8 py-4">
              Ver Documentación
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white text-white hover:bg-white hover:text-[#006D77] text-lg px-8 py-4 bg-transparent"
            >
              Obtener API Key
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
