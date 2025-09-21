export interface JWTPayload {
  userId: string;
  walletAddress: string;
  iat?: number;
  exp?: number;
}

export interface NonceResponse {
  nonce: string;
  message: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    walletAddress: string;
  };
}

export interface EIP712Domain {
  name: string;
  version: string;
  chainId: number;
  verifyingContract?: string;
}

export interface EIP712Message {
  nonce: string;
  timestamp: number;
  walletAddress: string;
}

export interface SignatureVerificationData {
  domain: EIP712Domain;
  types: {
    Message: Array<{ name: string; type: string }>;
  };
  message: EIP712Message;
  signature: string;
}