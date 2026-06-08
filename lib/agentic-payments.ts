export const paymentPolicy = {
  rail: "x402 split validation routing",
  price: "$0.0001",
  network: 'stellar:testnet',
  asset: 'USDC via Stellar Asset Contract',
  facilitator: process.env.X402_FACILITATOR_URL || 'https://channels.openzeppelin.com/x402/testnet',
  mppMode: "channel-ready",
  settlementNote: "Split compliance validations are billed at a flat rate of $0.0001 per payment operation, payable in USDC SAC or XLM on-chain."
};

export function paymentRequiredResponse() {
  return {
    status: 402,
    x402Version: 2,
    scheme: 'exact',
    network: paymentPolicy.network,
    price: paymentPolicy.price,
    payTo: process.env.STELLAR_RECIPIENT || 'G_TESTNET_RECIPIENT_REQUIRED',
    asset: paymentPolicy.asset,
    facilitator: paymentPolicy.facilitator,
    nextStep: 'Client signs Stellar auth entries; compliance anchor settles via the USDC SAC on-chain.'
  };
}
