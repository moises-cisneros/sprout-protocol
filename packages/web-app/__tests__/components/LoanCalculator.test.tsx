import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { LoanCalculator } from '@/components/LoanCalculator'
import { UserProvider } from '@/contexts/UserContext'

// Mock the user context
const mockUser = {
  id: '1',
  address: '0x1234567890abcdef1234567890abcdef12345678',
  creditScore: 750,
  maxLoanAmount: 400,
  totalBorrowed: 0,
  totalRepaid: 0,
  activeLoans: 0,
  reputation: 85,
}

jest.mock('@/contexts/UserContext', () => ({
  useUser: () => ({
    user: mockUser,
    isLoading: false,
    error: null,
    refreshUser: jest.fn(),
  }),
  UserProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

describe('LoanCalculator', () => {
  it('renders loan calculator form', () => {
    render(<LoanCalculator />)
    
    expect(screen.getByText('Loan Calculator')).toBeInTheDocument()
    expect(screen.getByText('Loan Amount (USDT)')).toBeInTheDocument()
    expect(screen.getByText('Duration (Days)')).toBeInTheDocument()
    expect(screen.getByText('Max: 400 USDT')).toBeInTheDocument()
  })

  it('updates loan amount when slider is moved', () => {
    render(<LoanCalculator />)
    
    const amountInput = screen.getByDisplayValue('100')
    fireEvent.change(amountInput, { target: { value: '200' } })
    
    expect(amountInput).toHaveValue(200)
  })

  it('updates duration when input is changed', () => {
    render(<LoanCalculator />)
    
    const durationInput = screen.getByDisplayValue('30')
    fireEvent.change(durationInput, { target: { value: '60' } })
    
    expect(durationInput).toHaveValue(60)
  })

  it('calculates collateral amount correctly', () => {
    render(<LoanCalculator />)
    
    const amountInput = screen.getByDisplayValue('100')
    fireEvent.change(amountInput, { target: { value: '200' } })
    
    expect(screen.getByText('40.00 USDT')).toBeInTheDocument() // 20% of 200
  })

  it('shows interest rate based on duration', () => {
    render(<LoanCalculator />)
    
    // Test 30 days (5% rate)
    const durationInput = screen.getByDisplayValue('30')
    fireEvent.change(durationInput, { target: { value: '30' } })
    
    expect(screen.getByText('5.0%')).toBeInTheDocument()
    
    // Test 60 days (8% rate)
    fireEvent.change(durationInput, { target: { value: '60' } })
    
    expect(screen.getByText('8.0%')).toBeInTheDocument()
  })

  it('calls onCalculate when calculate button is clicked', () => {
    const mockOnCalculate = jest.fn()
    render(<LoanCalculator onCalculate={mockOnCalculate} />)
    
    const calculateButton = screen.getByText('Calculate Loan')
    fireEvent.click(calculateButton)
    
    expect(mockOnCalculate).toHaveBeenCalledWith(100, 30)
  })

  it('disables calculate button when amount exceeds credit limit', () => {
    render(<LoanCalculator />)
    
    const amountInput = screen.getByDisplayValue('100')
    fireEvent.change(amountInput, { target: { value: '500' } })
    
    expect(screen.getByText('Amount exceeds your credit limit')).toBeInTheDocument()
    expect(screen.getByText('Calculate Loan')).toBeDisabled()
  })

  it('shows connect wallet message when user is not available', () => {
    jest.mocked(require('@/contexts/UserContext').useUser).mockReturnValue({
      user: null,
      isLoading: false,
      error: null,
      refreshUser: jest.fn(),
    })

    render(<LoanCalculator />)
    
    expect(screen.getByText('Connect Wallet to Continue')).toBeInTheDocument()
    expect(screen.getByText('Connect your wallet to see your credit limit and calculate loans')).toBeInTheDocument()
  })
})
