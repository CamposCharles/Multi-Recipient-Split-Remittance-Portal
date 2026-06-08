import * as StellarSdk from "@stellar/stellar-sdk";
export const stellarConfig={network:process.env.NEXT_PUBLIC_STELLAR_NETWORK||'testnet',rpcUrl:process.env.NEXT_PUBLIC_STELLAR_RPC_URL||'https://soroban-testnet.stellar.org',horizonUrl:process.env.NEXT_PUBLIC_STELLAR_HORIZON_URL||'https://horizon-testnet.stellar.org',networkPassphrase:StellarSdk.Networks.TESTNET,caip2:'stellar:testnet'};
export function getRpcServer(){return new StellarSdk.rpc.Server(stellarConfig.rpcUrl)}
export function getHorizonServer(){return new StellarSdk.Horizon.Server(stellarConfig.horizonUrl)}
export async function getLatestLedgerSnapshot(){return getRpcServer().getLatestLedger()}
