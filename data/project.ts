export type CredentialRecord = {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  issuer: string;
  region: string;
  status: string;
  details: readonly string[];
  protectedFields: string;
  hashInput: string;
  storedHash: string | null;
  revoked: boolean;
  publicOnly: boolean;
};

export type ProjectConfig = typeof project;

export const project = {
  number: "34",
  slug: "34-stellar-split-remit",
  title: "Multi-Recipient Split Remittance Portal",
  productName: "Stellar SplitRemit",
  logo: { mark: "SR", label: "SplitRemit", walletSuffix: "REMIT" },
  subtitle: "An OFW-centric single-page app where you allocate remittance percentages to multiple Philippine Stellar addresses and send them in a single, low-fee, multi-op transaction.",
  audience: "For Overseas Filipino Workers (OFWs), families, and Stellar payment corridor users.",
  problem: "Traditional remittance services charge stacked fees and require multiple transactions to send money to different family members.",
  impact: "By bundling multiple payments into a single on-chain transaction set, Stellar executes all transfers instantly for a single sub-cent flat fee.",
  primaryAction: "Create Split Remittance",
  layout: "remittance",
  accent: "#8b5cf6", // Modern Violet
  searchPlaceholder: "Search saved family templates, addresses, or currencies...",
  filters: ["Active Splits", "Saved Templates", "Verified Recipients", "Low Fee", "High Priority"],
  requiresConsent: true,
  consentText: "I authorize bundling these transactions and agree to destination wallet verification.",
  metrics: [
    { value: "3.5 sec", label: "average transaction settling time" },
    { value: "100%", label: "efficiency with multi-op batching" },
    { value: "1/100¢", label: "average cost per destination payment" },
    { value: "24/7", label: "active PHP-USDC corridors for cash-out" }
  ],
  workflow: [
    { title: "Set Lump Sum & Split Shares", body: "Type in your total transfer amount and use sliders to allocate percentages to your recipients dynamically." },
    { title: "Compile Multi-Op Tx", body: "The portal bundles individual payment operations into a single on-chain transaction transaction envelope." },
    { title: "Single Wallet Signature", body: "Sign just once using Freighter or secure wallet integration to authorize all payments at the same time." },
    { title: "Instant Settlement", body: "Stellar network executes the payments simultaneously, notifying each recipient address instantly." }
  ],
  integrations: [
    { name: "Stellar Anchors", body: "Integration with Coins.ph and GCash corridors for fast cash-out in PHP." },
    { name: "Freighter API", body: "Cryptographic signing for multi-op transaction bundles directly in the browser." },
    { name: "Compliance Guard", body: "Sanctions list checks and destination verification before executing splits." },
    { name: "Audit Explorer", body: "Direct mapping of payment outputs to Stellar Expert ledger queries." }
  ],
  records: [
    {
      id: "remit-001",
      name: "Aquino Family Support",
      primary: "Lump sum: $500.00 USDC",
      secondary: "Created 2026-05-23",
      issuer: "G_SENDER_AQUINO",
      region: "NCR",
      status: "Verified",
      details: ["3 Recipients (Parents, Sibling, Tuition)", "Splits: 50% Parents, 30% Tuition, 20% Sibling", "USDC SAC Auto-Route"],
      protectedFields: "sender, recipients, percentages, asset_contract, timestamp, multi_sig_threshold",
      hashInput: "Aquino Family Support|500.00|3 recipients|50,30,20|USDC|G_SENDER_AQUINO|2026-05-23",
      storedHash: null,
      revoked: false,
      publicOnly: true
    },
    {
      id: "remit-002",
      name: "Ong Education & Health",
      primary: "Lump sum: $800.00 USDC",
      secondary: "Created 2026-06-01",
      issuer: "G_SENDER_ONG",
      region: "Visayas",
      status: "Verified",
      details: ["2 Recipients (Tuition, Emergency Fund)", "Splits: 70% Tuition, 30% Emergency", "XLM Native-Route"],
      protectedFields: "sender, recipients, percentages, asset_contract, timestamp, multi_sig_threshold",
      hashInput: "Ong Education & Health|800.00|2 recipients|70,30|XLM|G_SENDER_ONG|2026-06-01",
      storedHash: null,
      revoked: false,
      publicOnly: true
    },
    {
      id: "remit-003",
      name: "Flagged High-Risk Test",
      primary: "Lump sum: $1000.00 USDC",
      secondary: "Flagged 2026-06-05",
      issuer: "G_SENDER_UNKNOWN",
      region: "International",
      status: "Suspended",
      details: ["1 Unverified Recipient Address", "Stellar Anchor Compliance Block", "Risk level: critical"],
      protectedFields: "sender, recipients, percentages, asset_contract, timestamp, multi_sig_threshold",
      hashInput: "Flagged High-Risk Test|1000.00|1 recipient|100|USDC|G_SENDER_UNKNOWN|2026-06-05",
      storedHash: "stellar:feedface",
      revoked: true,
      publicOnly: true
    }
  ],
  ledger: [
    { time: "2026-06-08 11:02", event: "Multi-Op Split Settled", actor: "G_SENDER_AQUINO", record: "Aquino Family Support", tx: "ST34A7712D" },
    { time: "2026-06-08 11:08", event: "Quote generated", actor: "Compliance Anchor", record: "Fee quote 0.0001 XLM", tx: "ST34B4219A" },
    { time: "2026-06-08 11:19", event: "Split Template Created", actor: "G_SENDER_ONG", record: "Ong Education & Health", tx: "ST34C4E11F" },
    { time: "2026-06-08 11:31", event: "Remittance Suspended", actor: "Compliance Desk", record: "Flagged High-Risk Test", tx: "ST34D9B81E" }
  ],
  action: {
    title: "Configure Remittance Split",
    body: "Generate a multi-operation transaction template for Freighter signing. Specify amount and configure recipient allocations.",
    submit: "Simulate Split Execution",
    success: "Multi-Recipient Split Remittance executed! All payments submitted to Stellar network as a single atomic transaction. Gas fee: 0.0001 XLM.",
    fields: [
      { label: "Lump Sum Amount (USDC)", name: "amount", placeholder: "500" },
      { label: "Recipient Configuration", name: "recipients", placeholder: "Parents (50%), Siblings (30%), Tuition (20%)" },
      { label: "Compliance & Purpose Notes", name: "proof", type: "textarea", placeholder: "Explain remittance purpose for SEP-31 compliance check" }
    ]
  },
  batch: {
    title: "Batch Address Import",
    body: "Paste multiple recipient CSV rows in the format `Name, Address, Percentage` to import custom lists instantly.",
    placeholder: "Nanay, GDJ4K3K2L2..., 50\nKuya, GDJSK3K2L9..., 30\nSavings, GDHJF8F7G5..., 20",
    submit: "Parse & Import Recipients"
  },
  signal: {
    title: "Stellar Multi-Op Advantage",
    body: "Instead of paying individual fees for multiple transfers, Stellar lets us chain payment operations inside one transaction. Sign once, pay once.",
    items: ["Operation Chaining", "Freighter Auto-Signing", "Atomic Rollback Protection"]
  },
  contractMethods: [
    "split_remittance(sender, recipients, shares, amount, token)",
    "get_split_template(template_id)",
    "verify_compliance_signature(sender, compliance_hash)",
    "revoke_template(template_id)",
    "register_zk_compliance(nullifier)"
  ],
  stellar: {
    caip2: "stellar:testnet",
    network: "testnet",
    rpcUrl: "https://soroban-testnet.stellar.org",
    horizonUrl: "https://horizon-testnet.stellar.org",
    contractAlias: "CREMIT-SPLIT-34",
    contractModule: "SplitRemittance",
    anchor: "Coins.ph & GCash Corridors",
    finality: "3-5 seconds",
    asset: "USDC + XLM (Fees)",
    paymentRail: "x402 split validation routing"
  },
  standards: [
    { id: "SEP-0010", note: "Web auth for verification and secure corridor setup." },
    { id: "SEP-0024", note: "Standard for interactive deposit/withdrawal anchors." },
    { id: "SEP-0031", note: "Cross-border remittance protocol compliance API." },
    { id: "SEP-0041", note: "Token standard for Stellar Asset Contract (SAC) USDC." },
    { id: "CAP-0059", note: "Cryptographic validation of receiver compliance profiles." }
  ],
  zk: {
    enabled: false,
    statement: "Future ZK compliance upgrades will verify that recipients aren't on high-risk lists without revealing their identities on-chain.",
    primitive: "ZK Membership Proofs + Nullifier registry"
  }
} as const;
