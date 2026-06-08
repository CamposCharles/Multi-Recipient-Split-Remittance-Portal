# Multi-Recipient Split Remittance Portal

The Multi-Recipient Split Remittance Portal is a Stellar-backed single-page MVP for Overseas Filipino Workers (OFWs) to split and distribute funds to family members. It enables users to specify a lump sum in USDC and allocate percentage shares to multiple Philippine Stellar addresses simultaneously, bundling payments into a single atomic multi-operation transaction with a sub-cent flat fee.

## Core Idea

Instead of performing separate transfer sessions and paying stacked fees to send money to parents, siblings, or tuition savings, this portal allows OFWs to manage family distribution templates. Sliders automatically balance to ensure allocations sum to exactly 100%, and the Stellar SDK compiles the results into a sequence of native Payment operations inside a single transaction envelope.

## Features

- Interactive proportional auto-balancing sliders for percentage allocation.
- Dynamic conversion of split amounts based on the lump sum input.
- Secure, mock-compatible Freighter wallet integration.
- Soroban smart contract managing split remittance templates and compliance proofs.
- Batch CSV importer for custom recipient lists.
- Real-time on-chain transaction simulation outputs.

## Project Structure

```text
app/
  api/remittance/split/route.ts   Remittance split template builder
  api/payments/quote/route.ts     Paid compliance verification quote
  api/stellar/ledger/route.ts     Stellar RPC health check / event list
  api/verify/route.ts             Template audit checker
components/
  SplitConsole.tsx                Split Remittance interactive dashboard
contracts/
  SplitRemittance/                Soroban template contract
remittance-split/
  remittance-split.ts             Remittance split payload builder
data/
  project.ts                      Preset template configs and events
lib/
  stellar.ts, remittance.ts, standards.ts, zk.ts
```

## Stellar Details

- Network: Stellar testnet
- RPC: `https://soroban-testnet.stellar.org`
- Contract module: `SplitRemittance`
- Local contract alias: `CREMIT-SPLIT-34`
- Asset rails: XLM for fees, USDC SAC for split settlements
- Required deployment variable: `NEXT_PUBLIC_STELLAR_CONTRACT_ID`

After deployment, set the real contract ID in `.env.local`.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Create `.env.local`:

```bash
NEXT_PUBLIC_STELLAR_NETWORK=testnet
NEXT_PUBLIC_STELLAR_RPC_URL=https://soroban-testnet.stellar.org
NEXT_PUBLIC_STELLAR_CONTRACT_ID=your_deployed_contract_id
```

## Soroban Contract

```bash
cd contracts/SplitRemittance
cargo check
```

Important functions:

- `split_remittance`
- `get_split_template`
- `verify_compliance_signature`
- `revoke_template`
- `register_zk_compliance`

## Remittance API Example

```bash
POST /api/remittance/split
```

## Track

Financial inclusion, cross-border payment efficiency, and reduced remittance fees for OFWs.



RealliveNase
