export const zkPolicy = {
  enabled: false,
  primitive: "ZK Membership Proofs + Nullifier registry",
  statement: "ZK verification enables OFWs to prove compliance with local AML checks without publishing their family members' private Stellar addresses on-chain.",
  capabilityGate: "Verify protocol standard compliance, network CAP status, and soroban-sdk validation prior to mainnet deployment.",
  replayProtection: "Bind each zero-knowledge proof to the specific transaction nonce, sender address, and total amount to avoid double-spend or replay attacks."
};
