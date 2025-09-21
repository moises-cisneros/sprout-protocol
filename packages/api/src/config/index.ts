import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

interface Config {
    port: number;
    nodeEnv: string;
    database: {
        url: string;
    };
    supabase: {
        url: string;
        anonKey: string;
        serviceRoleKey: string;
    };
    jwt: {
        secret: string;
        expiresIn: string;
    };
    blockchain: {
        polygonRpcUrl: string;
        mantleRpcUrl: string;
        mantleChainId: number;
        privateKey: string;
        contractAddress: string;
        sproutMainAddress: string;
        sproutPoolAddress: string;
        sproutReputationAddress: string;
        usdtAddress: string;
    };
    celestia: {
        nodeUrl: string;
        namespaceId: string;
        authToken: string;
    };
    rateLimit: {
        windowMs: number;
        maxRequests: number;
    };
    admin: {
        apiKey: string;
    };
}

const config: Config = {
    port: parseInt(process.env.PORT || '3001', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
    database: {
        url: process.env.DATABASE_URL || '',
    },
    supabase: {
        url: process.env.SUPABASE_URL || '',
        anonKey: process.env.SUPABASE_ANON_KEY || '',
        serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    },
    jwt: {
        secret: process.env.JWT_SECRET || 'fallback-secret-key',
        expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    },
    blockchain: {
        polygonRpcUrl: process.env.POLYGON_RPC_URL || 'https://polygon-rpc.com',
        mantleRpcUrl: process.env.MANTLE_RPC_URL || 'https://rpc.testnet.mantle.xyz',
        mantleChainId: parseInt(process.env.MANTLE_CHAIN_ID || '5001', 10),
        privateKey: process.env.PRIVATE_KEY || '',
        contractAddress: process.env.SMART_CONTRACT_ADDRESS || '',
        sproutMainAddress: process.env.SPROUT_MAIN_ADDRESS || '',
        sproutPoolAddress: process.env.SPROUT_POOL_ADDRESS || '',
        sproutReputationAddress: process.env.SPROUT_REPUTATION_ADDRESS || '',
        usdtAddress: process.env.USDT_ADDRESS_MANTLE || '',
    },
    celestia: {
        nodeUrl: process.env.CELESTIA_NODE_URL || '',
        namespaceId: process.env.CELESTIA_NAMESPACE_ID || '',
        authToken: process.env.CELESTIA_AUTH_TOKEN || '',
    },
    rateLimit: {
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
        maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
    },
    admin: {
        apiKey: process.env.ADMIN_API_KEY || '',
    },
};

// Validate required environment variables
const requiredEnvVars = [
    'DATABASE_URL',
    'JWT_SECRET',
    'SUPABASE_URL',
    'SUPABASE_ANON_KEY',
];

const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar]);

if (missingEnvVars.length > 0) {
    console.error(
        `Missing required environment variables: ${missingEnvVars.join(', ')}`
    );
    process.exit(1);
}

export default config;