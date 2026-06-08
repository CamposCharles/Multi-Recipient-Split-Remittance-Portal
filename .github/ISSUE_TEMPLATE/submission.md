---
name: StellarX Submission
about: Submit Multi-Recipient Split Remittance Portal for judging
title: "Team #__ - Multi-Recipient Split Remittance Portal"
labels: submission
assignees: ""
---

## Project Name
Multi-Recipient Split Remittance Portal

## One-Line Description
A Stellar-backed single-page application where Overseas Filipino Workers (OFWs) configure a lump sum and allocate percentage shares to multiple Philippine family members simultaneously using a single low-fee transaction.

## Track
Track 1 Remittance & Cross-Border

## Problem It Solves
Overseas Filipino Workers (OFWs) frequently need to distribute money to multiple family members (parents, siblings, children) separately. This process incurs multiple transaction sessions, complex coordination, and stacked transaction fees that eat into their hard-earned money.

## How It Uses Stellar
The project uses Stellar's native multi-operation transaction bundling. It maps the outputs of an interactive React percentage slider directly into a sequence of native Payment operations using the Stellar SDK, executing it in a single atomic transaction set for a flat, sub-cent fee.

It integrates a Soroban contract named `SplitRemittance` to store and manage template splits, verify compliance hashes, and register zero-knowledge compliance proofs to protect user privacy.

## GitHub Repository
https://github.com/CamposCharles/Multi-Recipient-Split-Remittance-Portal

## Network & Deployment
- Network: testnet
- Live app URL (if any): runs locally — see README
- Contract IDs / asset issuers (if any): Contract source included in `contracts/SplitRemittance`; deploy to Stellar testnet and set `NEXT_PUBLIC_STELLAR_CONTRACT_ID`. Asset rail prepared for XLM and testnet USDC SAC.

## Team
- Charles Dustin M. Campos — @CamposCharles

## Novelty Note (optional, for bonus points)
By bundling payments atomically, this portal ensures all recipients receive their funds at the exact same second or the transaction rolls back entirely, preventing partial successes. It uses a custom proportional slider auto-balancer to eliminate rounding errors.

## Anything Else
Current limitation: compliance databases and anchor off-ramps are simulated locally. Future roadmap includes direct integration with GCash/Coins.ph SEP-24 anchors and automated real-time compliance routing.
