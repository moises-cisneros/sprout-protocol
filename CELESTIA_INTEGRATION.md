# Integración de Celestia en Sprout Protocol

## Visión General

Sprout Protocol utiliza Celestia como capa de disponibilidad de datos (DA) para proporcionar transparencia y verificabilidad en el proceso de préstamos DeFi. Esta integración asegura que todos los estados crediticios y cambios de reputación estén disponibles públicamente para auditoría.

## Flujo de Integración

### Fase 1: Solicitud de Préstamo (API)

```bash
Usuario → dApp → API Sprout → Celestia DA
```

1. **Consulta de Historial**: La API consulta el historial crediticio del usuario
2. **Cálculo de Score**: Se calcula el score crediticio (0-100) basado en análisis on-chain
3. **Hash del Estado**: Se genera un Merkle root del estado crediticio completo
4. **Subida a Celestia**: El hash se almacena en Celestia para transparencia
5. **Respuesta**: Se incluye la referencia de Celestia en la respuesta

### Fase 2: Colateral y Desembolso

```bash
Usuario → Contrato EVM → Event Listener → Celestia DA
```

1. **Depósito de Colateral**: Usuario deposita colateral en el contrato
2. **Desembolso**: El contrato transfiere el préstamo al usuario
3. **Evento Blockchain**: Se emite evento `LoanDisbursed`
4. **Hash de Reputación**: Se sube hash del nuevo estado de reputación a Celestia

### Fase 3: Reembolso Directo

```bash
Usuario → Contrato EVM → Event Listener → Celestia DA
```

1. **Pago**: Usuario realiza pago directamente al contrato
2. **Evento Blockchain**: Se emite evento `LoanRepaid`
3. **Actualización**: Se actualiza score de reputación positivamente
4. **Hash a Celestia**: Se almacena nuevo hash de estado en Celestia

### Fase 4: Liquidación Automatizada

```bash
Cron Job → Contrato EVM → Event Listener → Celestia DA
```

1. **Detección**: Cron job detecta préstamos vencidos >15 días
2. **Liquidación**: Se ejecuta liquidación automática
3. **Penalización**: Se reduce score crediticio ("Funa")
4. **Hash Final**: Se almacena hash del estado final en Celestia

## Estructura de Datos en Celestia

### Credit State Hash

```typescript
{
  type: 'credit_state_hash',
  walletAddress: string,
  creditScore: number,
  merkleRoot: string,
  timestamp: number,
  phase: 'loan_application'
}
```

### Reputation State Hash

```typescript
{
  type: 'reputation_state_hash',
  walletAddress: string,
  loanId: string,
  eventType: 'loan_disbursed' | 'loan_repaid' | 'loan_liquidated',
  reputationScore: number,
  merkleRoot: string,
  timestamp: number,
  phase: string
}
```

### Liquidation State Hash

```typescript
{
  type: 'liquidation_state_hash',
  loanId: string,
  walletAddress: string,
  merkleRoot: string,
  liquidationData: {
    overduedays: number,
    collateralAmount: string,
    newReputationScore: number,
    automated: true
  },
  timestamp: number,
  phase: 'automated_liquidation'
}
```

## API Endpoints

### POST /api/loans/apply

Aplica para un préstamo. Automáticamente sube el hash del estado crediticio a Celestia.

**Respuesta incluye**:

```json
{
  "celestiaData": {
    "hash": "merkle_root_hash",
    "height": 123456,
    "commitment": "celestia_commitment",
    "message": "Credit state hash stored in Celestia for transparency"
  }
}
```

### GET /api/loans/celestia/history/:walletAddress

Obtiene el historial completo de hashes almacenados en Celestia para una wallet.

## Configuración

### Variables de Entorno

```bash
# Celestia Integration (Hackathon)
CELESTIA_NODE_URL="https://rpc-blockspacerace.pops.one"
CELESTIA_NAMESPACE_ID="sprout_protocol_namespace_hex"
CELESTIA_AUTH_TOKEN="your_celestia_auth_token"
```

### Namespace Configuration

- **Namespace**: `sprout-protocol` (convertido a hex)
- **Data Types**: Almacena hashes Merkle de estados crediticios y reputación
- **Retention**: Datos permanentes para auditoría histórica

## Servicios Implementados

### CelestiaService

- `submitCreditStateHash()`: Sube hash de estado crediticio
- `submitReputationStateHash()`: Sube hash de estado de reputación  
- `submitLiquidationStateHash()`: Sube hash de liquidación
- `getCreditHashHistory()`: Obtiene historial de crédito
- `getReputationHashHistory()`: Obtiene historial de reputación
- `verifyCelestiaHash()`: Verifica integridad de datos

### Integración en Servicios

- **WalletAnalysisService**: Integra Celestia en análisis crediticio
- **BlockchainListenerService**: Sube hashes en eventos de contratos
- **LoanController**: Incluye referencias de Celestia en respuestas API

## Beneficios para el Hackathon

1. **Transparencia**: Todos los cambios de score crediticio están públicamente verificables
2. **Auditoría**: Historial inmutable de decisiones crediticias
3. **Descentralización**: No dependemos de bases de datos centralizadas para la verdad
4. **Innovación**: Uso pionero de DA layers en DeFi crediticio
5. **Escalabilidad**: Celestia permite almacenamiento eficiente de grandes volúmenes de datos

## Testing & Demo

Para el hackathon, el sistema incluye:

- **Fallback Mode**: Si Celestia falla, continúa operando normalmente
- **Mock Data**: Simulación de hashes para demo sin conectividad real
- **Logging**: Logs detallados de todas las operaciones Celestia
- **API Endpoints**: Endpoints para verificar integración desde frontend

## Ventaja Competitiva

Esta integración posiciona a Sprout Protocol como el primer protocolo de préstamos DeFi que usa Celestia para garantizar la disponibilidad y transparencia de datos crediticios, creando un estándar de confianza en el ecosistema.
