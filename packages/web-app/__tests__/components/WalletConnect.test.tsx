import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { WalletConnect } from '@/components/WalletConnect'
import { WalletProvider } from '@/contexts/WalletContext'

// Mock the wallet context
const mockConnectWallet = jest.fn()
const mockDisconnectWallet = jest.fn()

jest.mock('@/contexts/WalletContext', () => ({
  useWallet: () => ({
    account: null,
    isConnected: false,
    isConnecting: false,
    connectWallet: mockConnectWallet,
    disconnectWallet: mockDisconnectWallet,
    error: null,
  }),
  WalletProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

describe('WalletConnect', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders connect wallet button when not connected', () => {
    render(<WalletConnect />)
    
    expect(screen.getByText('Connect Your Wallet')).toBeInTheDocument()
    expect(screen.getByText('Connect Wallet')).toBeInTheDocument()
    expect(screen.getByText('Connect your MetaMask wallet to access Sprout Protocol')).toBeInTheDocument()
  })

  it('calls connectWallet when connect button is clicked', () => {
    render(<WalletConnect />)
    
    const connectButton = screen.getByText('Connect Wallet')
    fireEvent.click(connectButton)
    
    expect(mockConnectWallet).toHaveBeenCalledTimes(1)
  })

  it('shows loading state when connecting', () => {
    jest.mocked(require('@/contexts/WalletContext').useWallet).mockReturnValue({
      account: null,
      isConnected: false,
      isConnecting: true,
      connectWallet: mockConnectWallet,
      disconnectWallet: mockDisconnectWallet,
      error: null,
    })

    render(<WalletConnect />)
    
    expect(screen.getByText('Connecting...')).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('shows error message when there is an error', () => {
    jest.mocked(require('@/contexts/WalletContext').useWallet).mockReturnValue({
      account: null,
      isConnected: false,
      isConnecting: false,
      connectWallet: mockConnectWallet,
      disconnectWallet: mockDisconnectWallet,
      error: 'MetaMask is not installed',
    })

    render(<WalletConnect />)
    
    expect(screen.getByText('MetaMask is not installed')).toBeInTheDocument()
  })

  it('shows connected state when wallet is connected', () => {
    jest.mocked(require('@/contexts/WalletContext').useWallet).mockReturnValue({
      account: '0x1234567890abcdef1234567890abcdef12345678',
      isConnected: true,
      isConnecting: false,
      connectWallet: mockConnectWallet,
      disconnectWallet: mockDisconnectWallet,
      error: null,
    })

    render(<WalletConnect />)
    
    expect(screen.getByText('Connected')).toBeInTheDocument()
    expect(screen.getByText('0x1234...5678')).toBeInTheDocument()
    expect(screen.getByText('Disconnect')).toBeInTheDocument()
  })

  it('calls disconnectWallet when disconnect button is clicked', () => {
    jest.mocked(require('@/contexts/WalletContext').useWallet).mockReturnValue({
      account: '0x1234567890abcdef1234567890abcdef12345678',
      isConnected: true,
      isConnecting: false,
      connectWallet: mockConnectWallet,
      disconnectWallet: mockDisconnectWallet,
      error: null,
    })

    render(<WalletConnect />)
    
    const disconnectButton = screen.getByText('Disconnect')
    fireEvent.click(disconnectButton)
    
    expect(mockDisconnectWallet).toHaveBeenCalledTimes(1)
  })
})

