# 🌱 Sprout Protocol

**Micro-Préstamos Descentralizados con Colateral Inteligente**

Sprout Protocol es una plataforma de micro-préstamos descentralizada que combina la transparencia de blockchain con un sistema de scoring crediticio basado en comportamiento on-chain. Los usuarios pueden acceder a préstamos rápidos con solo 20% de colateral, mientras que los prestamistas ganan intereses atractivos en un pool de liquidez gestionado algorítmicamente.

## 🎯 Características Principales

### Para Prestatarios

- **Préstamos Rápidos**: Aprobación en 2-24 horas
- **Colateral Mínimo**: Solo 20% del monto del préstamo
- **Scoring Transparente**: Sistema de reputación basado en comportamiento on-chain
- **Tasas Competitivas**: 3-15% APR según score crediticio
- **Sin KYC**: Acceso completamente descentralizado

### Para Prestamistas

- **Pool de Liquidez**: Depósito automático en préstamos aprobados
- **Retornos Atractivos**: Hasta 15% APR en préstamos de alto riesgo
- **Gestión Automática**: Algoritmos que optimizan la asignación de capital
- **Retiros Flexibles**: Sistema de timelock de 1 día
- **Transparencia Total**: Todos los datos disponibles on-chain

### Para Integradores

- **API REST Completa**: Integración sencilla con cualquier dApp
- **Webhooks**: Notificaciones en tiempo real de eventos
- **SDK TypeScript**: Herramientas de desarrollo incluidas
- **Documentación Completa**: Guías paso a paso

## 🏗️ Arquitectura del Sistema

```mermaid
graph TB
    subgraph "Frontend Layer"
        WA[Web App - Next.js]
        DAPP[dApp Integradora]
    end
    
    subgraph "API Layer"
        API[Sprout API - Express.js]
        AUTH[Auth Service]
        SCORE[Credit Scoring]
    end
    
    subgraph "Blockchain Layer"
        MAIN[SproutMain Contract]
        POOL[SproutPool Contract]
        REP[SproutReputation Contract]
    end
    
    subgraph "Data Layer"
        DB[(PostgreSQL/Supabase)]
        CELESTIA[Celestia DA]
    end
    
    WA --> API
    DAPP --> API
    API --> AUTH
    API --> SCORE
    API --> MAIN
    API --> DB
    API --> CELESTIA
    MAIN --> POOL
    MAIN --> REP
    POOL --> REP
```

## 🔄 Flujo de Préstamo

### Fase 1: Solicitud de Préstamo vía API

1. **Usuario** solicita préstamo a través de dApp integradora
2. **dApp** envía solicitud a API Sprout Protocol
3. **API** consulta historial crediticio y deuda activa on-chain
4. **Sistema** calcula score crediticio (0-100) y términos
5. **Celestia** recibe hash del estado crediticio (Merkle root)
6. **API** responde con aprobación y términos

### Fase 2: Colateral y Desembolso

1. **Usuario** deposita 20% de colateral
2. **Contrato** registra colateral on-chain
3. **API** notifica colateral depositado
4. **Contrato** desembolsa préstamo desde pool
5. **Usuario** recibe USDT en su wallet
6. **Sistema** actualiza estado del préstamo

### Fase 3: Reembolso Directo (On-Chain)

1. **Usuario** paga préstamo directamente al contrato
2. **Contrato** transfiere pago al pool
3. **Sistema** devuelve colateral automáticamente
4. **API** actualiza historial de pagos
5. **Celestia** recibe nuevo hash de reputación

### Fase 4: Gestión de Mora Automatizada

1. **Sistema** detecta préstamos vencidos (>15 días)
2. **Contrato** liquida colateral automáticamente
3. **Sistema** actualiza score crediticio ("Funa")
4. **Celestia** recibe hash del nuevo estado

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 18+
- Yarn 3.2.3+
- PostgreSQL o Supabase
- Wallet Ethereum (MetaMask)
- RPC endpoint de Polygon

### Instalación

1. **Clonar el repositorio:**

```bash
git clone https://github.com/sprout-protocol/sprout-protocol.git
cd sprout-protocol
```

2. **Instalar dependencias:**

```bash
yarn install
```

3. **Configurar variables de entorno:**

```bash
# API
cp packages/api/.env.example packages/api/.env

# Web App
cp packages/web-app/.env.example packages/web-app/.env.local

# Contratos
cp packages/contracts/config.example.env packages/contracts/.env
```

4. **Configurar base de datos:**

```bash
cd packages/api
yarn prisma:generate
yarn prisma:migrate
```

5. **Compilar contratos:**

```bash
cd packages/contracts
yarn compile
yarn test
```

6. **Ejecutar en desarrollo:**

```bash
# Desde la raíz del proyecto
yarn dev
```

Esto iniciará:

- API en `http://localhost:3001`
- Web App en `http://localhost:3000`
- Documentación API en `http://localhost:3001/docs`

## 📦 Estructura del Proyecto

```
sprout-protocol/
├── packages/
│   ├── api/                 # Backend API (Express.js + TypeScript)
│   │   ├── src/
│   │   │   ├── controllers/ # Controladores de endpoints
│   │   │   ├── services/    # Lógica de negocio
│   │   │   ├── middleware/  # Middleware de autenticación y validación
│   │   │   ├── routes/      # Definición de rutas
│   │   │   └── types/       # Tipos TypeScript
│   │   └── prisma/          # Esquema de base de datos
│   │
│   ├── contracts/           # Smart Contracts (Solidity)
│   │   ├── contracts/       # Contratos principales
│   │   │   ├── SproutMain.sol      # Contrato principal de préstamos
│   │   │   ├── SproutPool.sol      # Pool de liquidez
│   │   │   └── SproutReputation.sol # Sistema de reputación
│   │   ├── interfaces/      # Interfaces de contratos
│   │   ├── test/           # Tests de contratos
│   │   └── scripts/        # Scripts de despliegue
│   │
│   ├── web-app/            # Frontend (Next.js + TypeScript)
│   │   ├── app/            # Páginas de la aplicación
│   │   ├── components/     # Componentes React
│   │   ├── contexts/       # Context providers
│   │   └── lib/           # Utilidades
│   │
│   └── common/             # Tipos y utilidades compartidas
│       ├── types.ts        # Tipos TypeScript compartidos
│       └── utils.ts        # Utilidades comunes
│
├── docker-compose.yml      # Configuración Docker para desarrollo
├── docker-compose.prod.yml # Configuración Docker para producción
└── scripts/               # Scripts de utilidad
```

## 🔧 Configuración

### Variables de Entorno

#### API (`packages/api/.env`)

```env
NODE_ENV=development
PORT=3001
DATABASE_URL="postgresql://user:password@localhost:5432/sprout_protocol"
JWT_SECRET="your-jwt-secret"
POLYGON_RPC_URL="https://polygon-rpc.com"
CELESTIA_RPC_URL="https://celestia-rpc.com"
ADMIN_API_KEY="your-admin-key"
SUPABASE_URL="your-supabase-url"
SUPABASE_ANON_KEY="your-supabase-key"
```

#### Web App (`packages/web-app/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your-project-id
NEXT_PUBLIC_CHAIN_ID=137
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
```

#### Contratos (`packages/contracts/.env`)

```env
POLYGON_RPC_URL=https://polygon-rpc.com
PRIVATE_KEY=your-private-key
POLYGONSCAN_API_KEY=your-polygonscan-key
```

## 🧪 Testing

### Ejecutar Tests

```bash
# Todos los tests
yarn test

# Tests específicos
yarn test:api      # Tests del backend
yarn test:web      # Tests del frontend
yarn test:contracts # Tests de contratos
yarn test:e2e      # Tests end-to-end
```

### Coverage

```bash
yarn test -- --coverage
```

## 🚀 Despliegue

### Desarrollo Local con Docker

```bash
docker-compose up -d
```

### Producción

```bash
# Construir todas las imágenes
docker-compose -f docker-compose.prod.yml build

# Desplegar
docker-compose -f docker-compose.prod.yml up -d
```

### Despliegue Manual

#### API

```bash
cd packages/api
yarn build
yarn start
```

#### Web App

```bash
cd packages/web-app
yarn build
yarn start
```

#### Contratos

```bash
cd packages/contracts
yarn deploy:polygon
```

## 📚 Documentación de API

### Autenticación

```typescript
// Obtener nonce para firmar
POST /api/auth/nonce
{
  "walletAddress": "0x742d35Cc6639C0532fEb658431CA5b4B4d1B6eb6"
}

// Verificar firma y obtener token
POST /api/auth/verify
{
  "walletAddress": "0x742d35Cc6639C0532fEb658431CA5b4B4d1B6eb6",
  "signature": "0x...",
  "nonce": "0x..."
}
```

### Préstamos

```typescript
// Solicitar préstamo
POST /api/loans/apply
{
  "amount": "1000.0",
  "collateralAmount": "1200.0",
  "collateralToken": "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174",
  "duration": 30
}

// Obtener estado del préstamo
GET /api/loans/:id

// Procesar pago
POST /api/loans/repay
{
  "loanId": "loan_id",
  "amount": "566.67",
  "txHash": "0x..."
}
```

### Usuario

```typescript
// Obtener perfil y score crediticio
GET /api/user/profile

// Obtener historial de transacciones
GET /api/user/transactions
```

## 🔒 Seguridad

### Características de Seguridad

- **Autenticación EIP-712**: Firma de mensajes estructurados
- **Rate Limiting**: Protección contra abuso de API
- **Validación de Entrada**: Esquemas Zod para todos los endpoints
- **Protección Reentrancy**: Guards en contratos inteligentes
- **Control de Acceso**: Roles y permisos granulares
- **Auditoría de Eventos**: Logs completos de todas las operaciones

### Mejores Prácticas

- Nunca compartir claves privadas
- Usar wallets hardware para grandes cantidades
- Verificar direcciones de contratos antes de interactuar
- Mantener software actualizado
- Usar redes de prueba para desarrollo

## 📊 Métricas y Monitoreo

### Dashboard de Administración

- Total de usuarios registrados
- Volumen total de préstamos
- Tasa de morosidad
- Score crediticio promedio
- Liquidez del pool
- Comisiones generadas

### Eventos On-Chain

```solidity
event LoanRequested(uint256 indexed loanId, address indexed borrower, uint256 amount);
event LoanApproved(uint256 indexed loanId, address indexed borrower, uint256 amount);
event LoanRepaid(uint256 indexed loanId, address indexed borrower, uint256 amount);
event LoanLiquidated(uint256 indexed loanId, address indexed borrower, uint256 collateralSeized);
```

## 🤝 Contribuir

1. Fork el repositorio
2. Crear una rama de feature (`git checkout -b feature/amazing-feature`)
3. Commit los cambios (`git commit -m 'Add amazing feature'`)
4. Push a la rama (`git push origin feature/amazing-feature`)
5. Abrir un Pull Request

### Guías de Contribución

- Seguir las convenciones de código existentes
- Agregar tests para nueva funcionalidad
- Actualizar documentación cuando sea necesario
- Asegurar que todos los tests pasen

## 📄 Licencia

Este proyecto está licenciado bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 🆘 Soporte

### Recursos

- **Documentación**: [docs.sproutprotocol.com](https://docs.sproutprotocol.com)
- **API Docs**: [api.sproutprotocol.com/docs](https://api.sproutprotocol.com/docs)
- **Discord**: [discord.gg/sproutprotocol](https://discord.gg/sproutprotocol)
- **Twitter**: [@SproutProtocol](https://twitter.com/SproutProtocol)

### Contacto

- **Email**: <support@sproutprotocol.com>
- **GitHub Issues**: [github.com/sprout-protocol/sprout-protocol/issues](https://github.com/sprout-protocol/sprout-protocol/issues)

## 🗺️ Roadmap

### Q1 2024

- [x] Lanzamiento de MVP
- [x] Integración con Polygon
- [x] Sistema de scoring crediticio
- [x] API REST completa

### Q2 2024

- [ ] Integración con múltiples chains (Arbitrum, Optimism)
- [ ] SDK para desarrolladores
- [ ] Dashboard avanzado de analytics
- [ ] Programa de referidos

### Q3 2024

- [ ] Préstamos sin colateral (DeFi native)
- [ ] Integración con protocolos DeFi
- [ ] Token de gobernanza (SPROUT)
- [ ] DAO para gobernanza

### Q4 2024

- [ ] Expansión a mercados emergentes
- [ ] Integración con sistemas tradicionales
- [ ] Mobile app nativa
- [ ] Programa de auditoría de seguridad

---

**⚠️ Disclaimer**: Este software se proporciona "tal como está" para fines educativos y de desarrollo. Siempre realice pruebas exhaustivas y auditorías de seguridad antes de desplegar en mainnet.

**🌱 Construyendo el futuro de las finanzas descentralizadas, un préstamo a la vez.**

