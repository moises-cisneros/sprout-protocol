import { BlockchainListenerService } from '@/services/blockchainListenerService';
import { LoanManagementService } from '@/services/loanManagementService';

// Initialize services
const blockchainListener = new BlockchainListenerService();
const loanManagement = new LoanManagementService();

// Start services
export const startBackgroundServices = () => {
    console.log('🚀 Starting background services...');
    
    // Start blockchain event listeners
    blockchainListener.startListening();
    
    // Start loan management cron jobs
    loanManagement.startCronJobs();
    
    console.log('✅ All background services started');
};

// Graceful shutdown
export const stopBackgroundServices = () => {
    console.log('🛑 Stopping background services...');
    
    blockchainListener.stopListening();
    loanManagement.stopCronJobs();
    
    console.log('✅ All background services stopped');
};

// Export services for manual operations
export { blockchainListener, loanManagement };