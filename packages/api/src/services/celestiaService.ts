import axios from 'axios';
import crypto from 'crypto';
import config from '@/config';
import { AppError } from '@/middleware/errorHandler';

export interface CelestiaSubmissionResult {
  height: number;
  commitment: string;
  namespace: string;
  shareStart: number;
  shareLength: number;
}

export interface CelestiaRetrievalResult {
  data: string;
  height: number;
  namespace: string;
}

export class CelestiaService {
  private readonly nodeUrl: string;
  private readonly namespaceId: string;
  private readonly authToken: string;

  constructor() {
    this.nodeUrl = config.celestia.nodeUrl;
    this.namespaceId = config.celestia.namespaceId;
    this.authToken = config.celestia.authToken;
  }

  /**
   * Submit data to Celestia for data availability
   */
  async submitData(data: any): Promise<CelestiaSubmissionResult> {
    try {
      if (!this.nodeUrl || !this.namespaceId) {
        throw new AppError('Celestia configuration missing', 500);
      }

      // Convert data to bytes
      const dataString = JSON.stringify(data);
      const dataBytes = Buffer.from(dataString, 'utf8').toString('base64');

      // Submit blob to Celestia
      const response = await axios.post(
        `${this.nodeUrl}/blob/submit`,
        {
          namespace_id: this.namespaceId,
          data: dataBytes,
          gas_limit: 80000,
          fee: 2000,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.authToken}`,
          },
          timeout: 30000, // 30 second timeout
        }
      );

      if (response.status !== 200) {
        throw new AppError('Failed to submit data to Celestia', 500);
      }

      const result = response.data;
      
      return {
        height: result.height,
        commitment: result.commitment,
        namespace: this.namespaceId,
        shareStart: result.share_start || 0,
        shareLength: result.share_length || 0,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message || 'Celestia submission failed';
        throw new AppError(message, 500);
      }
      
      throw new AppError('Failed to submit data to Celestia', 500);
    }
  }

  /**
   * Retrieve data from Celestia
   */
  async retrieveData(
    height: number,
    namespace?: string
  ): Promise<CelestiaRetrievalResult> {
    try {
      const targetNamespace = namespace || this.namespaceId;

      const response = await axios.get(
        `${this.nodeUrl}/blob/get/${height}/${targetNamespace}`,
        {
          headers: {
            'Authorization': `Bearer ${this.authToken}`,
          },
          timeout: 30000,
        }
      );

      if (response.status !== 200) {
        throw new AppError('Failed to retrieve data from Celestia', 404);
      }

      const result = response.data;
      
      // Decode base64 data
      const decodedData = Buffer.from(result.data, 'base64').toString('utf8');
      
      return {
        data: decodedData,
        height: result.height,
        namespace: targetNamespace,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          throw new AppError('Data not found in Celestia', 404);
        }
        const message = error.response?.data?.message || 'Celestia retrieval failed';
        throw new AppError(message, 500);
      }
      
      throw new AppError('Failed to retrieve data from Celestia', 500);
    }
  }

  /**
   * Get the latest block height
   */
  async getLatestHeight(): Promise<number> {
    try {
      const response = await axios.get(`${this.nodeUrl}/header/latest`, {
        headers: {
          'Authorization': `Bearer ${this.authToken}`,
        },
        timeout: 10000,
      });

      return response.data.header.height;
    } catch (error) {
      throw new AppError('Failed to get latest Celestia height', 500);
    }
  }

  /**
   * Hash data for integrity verification
   */
  hashData(data: any): string {
    const dataString = JSON.stringify(data);
    return crypto.createHash('sha256').update(dataString).digest('hex');
  }

  /**
   * Submit credit score data to Celestia
   */
  async submitCreditScore(
    userId: string,
    creditScoreData: any
  ): Promise<CelestiaSubmissionResult> {
    const dataPackage = {
      type: 'credit_score',
      userId,
      timestamp: Date.now(),
      data: creditScoreData,
      hash: this.hashData(creditScoreData),
    };

    return this.submitData(dataPackage);
  }

  /**
   * Submit loan application to Celestia
   */
  async submitLoanApplication(
    loanId: string,
    applicationData: any
  ): Promise<CelestiaSubmissionResult> {
    const dataPackage = {
      type: 'loan_application',
      loanId,
      timestamp: Date.now(),
      data: applicationData,
      hash: this.hashData(applicationData),
    };

    return this.submitData(dataPackage);
  }

  /**
   * Submit loan repayment to Celestia
   */
  async submitLoanRepayment(
    loanId: string,
    repaymentData: any
  ): Promise<CelestiaSubmissionResult> {
    const dataPackage = {
      type: 'loan_repayment',
      loanId,
      timestamp: Date.now(),
      data: repaymentData,
      hash: this.hashData(repaymentData),
    };

    return this.submitData(dataPackage);
  }

  /**
   * Verify data integrity by comparing hashes
   */
  verifyDataIntegrity(originalData: any, retrievedHash: string): boolean {
    const calculatedHash = this.hashData(originalData);
    return calculatedHash === retrievedHash;
  }

  /**
   * Check if Celestia node is healthy
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.nodeUrl}/header/latest`, {
        headers: {
          'Authorization': `Bearer ${this.authToken}`,
        },
        timeout: 5000,
      });

      return response.status === 200;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get namespace information
   */
  async getNamespaceInfo(): Promise<any> {
    try {
      const response = await axios.get(
        `${this.nodeUrl}/namespaced_shares/${this.namespaceId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.authToken}`,
          },
          timeout: 10000,
        }
      );

      return response.data;
    } catch (error) {
      throw new AppError('Failed to get namespace info', 500);
    }
  }

  /**
   * Submit loan disbursement data to Celestia
   */
  async submitLoanDisbursement(loanId: number, data: any): Promise<CelestiaSubmissionResult> {
    return this.submitData({
      ...data,
      type: 'loan_disbursement',
      loanId
    });
  }

  /**
   * Submit loan liquidation data to Celestia
   */
  async submitLoanLiquidation(loanId: number, data: any): Promise<CelestiaSubmissionResult> {
    return this.submitData({
      ...data,
      type: 'loan_liquidation',
      loanId
    });
  }

  /**
   * Submit reputation update data to Celestia
   */
  async submitReputationUpdate(userAddress: string, data: any): Promise<CelestiaSubmissionResult> {
    return this.submitData({
      ...data,
      type: 'reputation_update',
      userAddress
    });
  }

  // ===== MÉTODOS ESPECÍFICOS PARA EL DIAGRAMA DE FLUJO =====

  /**
   * Fase 1: Sube hash del estado crediticio (Merkle root) a Celestia
   * Se ejecuta después del cálculo de score crediticio
   */
  async submitCreditStateHash(
    walletAddress: string,
    creditScore: number,
    creditData: any
  ): Promise<{hash: string, celestiaResult: CelestiaSubmissionResult}> {
    // Crear Merkle root del estado crediticio
    const merkleData = {
      walletAddress,
      creditScore,
      timestamp: Date.now(),
      transactionHistory: creditData.transactionHistory || [],
      defiInteractions: creditData.defiInteractions || [],
      liquidityScore: creditData.liquidityScore || 0,
      riskFactors: creditData.riskFactors || {}
    };

    const merkleRoot = this.createMerkleRoot(merkleData);
    
    const dataPackage = {
      type: 'credit_state_hash',
      walletAddress,
      creditScore,
      merkleRoot,
      timestamp: Date.now(),
      phase: 'loan_application'
    };

    const celestiaResult = await this.submitData(dataPackage);
    
    return {
      hash: merkleRoot,
      celestiaResult
    };
  }

  /**
   * Fase 3: Sube nuevo hash de reputación después de eventos de préstamo
   */
  async submitReputationStateHash(
    walletAddress: string,
    loanId: string,
    eventType: 'loan_disbursed' | 'loan_repaid' | 'loan_liquidated',
    reputationScore: number,
    eventData: any
  ): Promise<{hash: string, celestiaResult: CelestiaSubmissionResult}> {
    // Crear Merkle root del estado de reputación
    const merkleData = {
      walletAddress,
      loanId,
      eventType,
      reputationScore,
      timestamp: Date.now(),
      loanAmount: eventData.loanAmount || 0,
      paymentHistory: eventData.paymentHistory || [],
      liquidationReason: eventData.liquidationReason || null
    };

    const merkleRoot = this.createMerkleRoot(merkleData);
    
    const dataPackage = {
      type: 'reputation_state_hash',
      walletAddress,
      loanId,
      eventType,
      reputationScore,
      merkleRoot,
      timestamp: Date.now(),
      phase: eventType
    };

    const celestiaResult = await this.submitData(dataPackage);
    
    return {
      hash: merkleRoot,
      celestiaResult
    };
  }

  /**
   * Fase 4: Sube hash del nuevo estado después de liquidaciones automáticas
   */
  async submitLiquidationStateHash(
    loanId: string,
    walletAddress: string,
    liquidationData: any
  ): Promise<{hash: string, celestiaResult: CelestiaSubmissionResult}> {
    const merkleData = {
      loanId,
      walletAddress,
      liquidationReason: 'overdue_payment',
      overduedays: liquidationData.overduedays,
      collateralAmount: liquidationData.collateralAmount,
      newReputationScore: liquidationData.newReputationScore,
      timestamp: Date.now(),
      automated: true
    };

    const merkleRoot = this.createMerkleRoot(merkleData);
    
    const dataPackage = {
      type: 'liquidation_state_hash',
      loanId,
      walletAddress,
      merkleRoot,
      liquidationData: merkleData,
      timestamp: Date.now(),
      phase: 'automated_liquidation'
    };

    const celestiaResult = await this.submitData(dataPackage);
    
    return {
      hash: merkleRoot,
      celestiaResult
    };
  }

  /**
   * Crear Merkle root de los datos
   */
  private createMerkleRoot(data: any): string {
    // Serializar datos de forma determinística
    const serializedData = JSON.stringify(data, Object.keys(data).sort());
    
    // Crear hash SHA-256
    return crypto.createHash('sha256')
      .update(serializedData)
      .digest('hex');
  }

  /**
   * Verificar integridad de un hash en Celestia
   */
  async verifyCelestiaHash(
    height: number,
    expectedHash: string,
    dataType: string
  ): Promise<boolean> {
    try {
      const retrievedData = await this.retrieveData(height);
      const parsedData = JSON.parse(retrievedData.data);
      
      if (parsedData.type !== dataType) {
        return false;
      }
      
      // Verificar que el hash coincida
      return parsedData.merkleRoot === expectedHash;
    } catch (error) {
      console.error('Error verifying Celestia hash:', error);
      return false;
    }
  }

  /**
   * Obtener historial de hashes de crédito para una wallet
   */
  async getCreditHashHistory(_walletAddress: string): Promise<any[]> {
    try {
      // En un entorno real, esto haría una consulta más sofisticada
      // Por ahora retornamos un array vacío como placeholder
      return [];
    } catch (error) {
      console.error('Error getting credit hash history:', error);
      return [];
    }
  }

  /**
   * Obtener historial de hashes de reputación para una wallet
   */
  async getReputationHashHistory(_walletAddress: string): Promise<any[]> {
    try {
      // En un entorno real, esto haría una consulta más sofisticada
      // Por ahora retornamos un array vacío como placeholder
      return [];
    } catch (error) {
      console.error('Error getting reputation hash history:', error);
      return [];
    }
  }
}