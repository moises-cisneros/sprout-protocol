export interface LoanEligibilityOutput {
  creditScore: number
  loanLimit: number
  comision: number
}

// Mock implementation: returns deterministic values based on address hash
export async function checkLoanEligibility({ walletAddress }: { walletAddress: string }): Promise<LoanEligibilityOutput> {
  // simple pseudo-random deterministic values
  const seed = walletAddress ? walletAddress.split('').reduce((s, c) => s + c.charCodeAt(0), 0) : 42
  const creditScore = Math.min(100, Math.max(0, (seed % 90) + 10))
  const loanLimit = Math.min(400, ((seed % 300) + 50))
  const comision = +(1 + ((seed % 5))).toFixed(2)
  // simulate delay
  await new Promise((r) => setTimeout(r, 300))
  return { creditScore, loanLimit, comision }
}
