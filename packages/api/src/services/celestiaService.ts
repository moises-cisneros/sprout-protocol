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
  async submitData(data: any, dataType: string): Promise<CelestiaSubmissionResult> {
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

    return this.submitData(dataPackage, 'credit_score');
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

    return this.submitData(dataPackage, 'loan_application');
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

    return this.submitData(dataPackage, 'loan_repayment');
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
}