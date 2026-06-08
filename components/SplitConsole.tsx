"use client";

import { useMemo, useState, useTransition } from 'react';
import type { ProjectConfig, CredentialRecord } from '@/data/project';
import { verifySplit } from '@/lib/remittance';

type Props = {
  project: ProjectConfig;
  paymentPolicy: {
    rail: string;
    price: string;
    network: string;
    asset: string;
    facilitator: string;
    mppMode: string;
    settlementNote: string;
  };
  standards: { id: string; note: string }[];
  zkPolicy: {
    enabled: boolean;
    primitive: string;
    statement: string;
    capabilityGate: string;
    replayProtection: string;
  };
};

type Recipient = {
  id: string;
  name: string;
  address: string;
  percentage: number;
};

export function SplitConsole({ project, paymentPolicy, standards, zkPolicy }: Props) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('');
  const [consent, setConsent] = useState(true);
  const [selectedId, setSelectedId] = useState<string>(project.records[0]?.id ?? '');
  const [wallet, setWallet] = useState<string | null>(null);
  
  // Split Remittance State
  const [lumpSum, setLumpSum] = useState<number>(500);
  const [recipients, setRecipients] = useState<Recipient[]>([
    { id: '1', name: 'Nanay & Tatay (Parents)', address: 'GDJ4K3K2L2B5U7Y6T3R2E1W0Q9A8S7D6F5G4H3J2', percentage: 50 },
    { id: '2', name: 'Kuya (College Tuition)', address: 'GDJSK3K2L9B8V7C6X5Z4M3N2B1V0C9X8Z7M6N5B4', percentage: 30 },
    { id: '3', name: 'Bunso (School Allowance)', address: 'GDHJF8F7G5H4J3K2L1M0N9B8V7C6X5Z4M3N2B1V0', percentage: 20 },
  ]);

  const [batchInput, setBatchInput] = useState('');
  const [batchResult, setBatchResult] = useState('Paste CSV rows (Name, Address, Percentage) to import.');
  const [issueResult, setIssueResult] = useState('');
  const [paymentState, setPaymentState] = useState('No verification API quote requested.');
  const [isPending, startTransition] = useTransition();
  const [txDetails, setTxDetails] = useState<string | null>(null);

  // Filter templates list
  const visibleRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    const f = filter.toLowerCase();
    return project.records.filter(record => {
      const haystack = [
        record.name,
        record.primary,
        record.secondary,
        record.issuer,
        record.region,
        record.status,
        ...record.details
      ].join(' ').toLowerCase();
      
      const matchesSearch = !q || haystack.includes(q);
      const matchesFilter = !f || haystack.includes(f);
      return matchesSearch && matchesFilter;
    });
  }, [filter, project.records, query]);

  const selectedRecord = visibleRecords.find(r => r.id === selectedId) || visibleRecords[0] || project.records[0];
  const verification = selectedRecord ? verifySplit(selectedRecord) : null;

  // Load split values from database record
  const loadTemplate = (record: CredentialRecord) => {
    setSelectedId(record.id);
    
    // Attempt to extract lump sum amount (e.g. from "$500.00 USDC")
    const amtMatch = record.primary.match(/\$?([0-9.]+)/);
    const amt = amtMatch ? parseFloat(amtMatch[1]) : 500;
    setLumpSum(amt);

    // Map details or hardcode splits for templates
    if (record.id === 'remit-001') {
      setRecipients([
        { id: '1', name: 'Nanay & Tatay (Parents)', address: 'GDJ4K3K2L2B5U7Y6T3R2E1W0Q9A8S7D6F5G4H3J2', percentage: 50 },
        { id: '2', name: 'Kuya (College Tuition)', address: 'GDJSK3K2L9B8V7C6X5Z4M3N2B1V0C9X8Z7M6N5B4', percentage: 30 },
        { id: '3', name: 'Bunso (School Allowance)', address: 'GDHJF8F7G5H4J3K2L1M0N9B8V7C6X5Z4M3N2B1V0', percentage: 20 },
      ]);
    } else if (record.id === 'remit-002') {
      setRecipients([
        { id: '1', name: 'Wife (Tuition & Living)', address: 'GDJSK3K2L9B8V7C6X5Z4M3N2B1V0C9X8Z7M6N5B4', percentage: 70 },
        { id: '2', name: 'Emergency Savings Account', address: 'GDHJF8F7G5H4J3K2L1M0N9B8V7C6X5Z4M3N2B1V0', percentage: 30 },
      ]);
    } else {
      setRecipients([
        { id: '1', name: 'Unverified Flagged Address', address: 'G_BLOCKED_SANCTION_LIST_WARNING_77', percentage: 100 },
      ]);
    }
  };

  // Auto-balancing range sliders algorithm
  const handleSliderChange = (index: number, newValue: number) => {
    const othersCount = recipients.length - 1;
    if (othersCount === 0) {
      setRecipients(prev => prev.map((r, idx) => idx === index ? { ...r, percentage: 100 } : r));
      return;
    }
    
    const diff = newValue - recipients[index].percentage;
    let updated = recipients.map((r, i) => i === index ? { ...r, percentage: newValue } : { ...r });
    
    const otherIndices = updated.map((_, i) => i).filter(i => i !== index);
    const sumOthers = otherIndices.reduce((sum, i) => sum + updated[i].percentage, 0);
    
    if (sumOthers > 0) {
      let allocatedDiff = 0;
      otherIndices.forEach((i, oIdx) => {
        let share = 0;
        if (oIdx === otherIndices.length - 1) {
          share = -diff - allocatedDiff;
        } else {
          share = Math.round((updated[i].percentage / sumOthers) * (-diff));
          allocatedDiff += share;
        }
        updated[i].percentage = Math.max(0, Math.min(100, updated[i].percentage + share));
      });
    } else {
      let allocatedDiff = 0;
      otherIndices.forEach((i, oIdx) => {
        let share = 0;
        if (oIdx === otherIndices.length - 1) {
          share = (100 - newValue) - allocatedDiff;
        } else {
          share = Math.round((100 - newValue) / othersCount);
          allocatedDiff += share;
        }
        updated[i].percentage = Math.max(0, Math.min(100, share));
      });
    }
    
    // Guarantee strict 100% total
    const sum = updated.reduce((s, r) => s + r.percentage, 0);
    if (sum !== 100) {
      const error = 100 - sum;
      updated[otherIndices[0]].percentage = Math.max(0, updated[otherIndices[0]].percentage + error);
    }
    
    setRecipients(updated);
  };

  const addRecipient = () => {
    const randomHex = Math.random().toString(36).substring(2, 10).toUpperCase();
    const newRecipient: Recipient = {
      id: String(Date.now()),
      name: `Recipient #${recipients.length + 1}`,
      address: `GD${randomHex}3K2L${randomHex}V7C6X5Z4M3N2B1V0C9X8Z7M6N`,
      percentage: 0
    };
    setRecipients([...recipients, newRecipient]);
  };

  const removeRecipient = (id: string) => {
    if (recipients.length <= 1) return;
    const remaining = recipients.filter(r => r.id !== id);
    // Redistribute sum to 100%
    const total = remaining.reduce((s, r) => s + r.percentage, 0);
    if (total > 0) {
      const balanced = remaining.map(r => ({
        ...r,
        percentage: Math.round((r.percentage / total) * 100)
      }));
      // Check sum
      const balancedSum = balanced.reduce((s, r) => s + r.percentage, 0);
      if (balancedSum !== 100) {
        balanced[0].percentage += (100 - balancedSum);
      }
      setRecipients(balanced);
    } else {
      // Divide equally
      const share = Math.round(100 / remaining.length);
      const balanced = remaining.map((r, i) => ({
        ...r,
        percentage: i === remaining.length - 1 ? 100 - (share * (remaining.length - 1)) : share
      }));
      setRecipients(balanced);
    }
  };

  const autoBalanceEqually = () => {
    const share = Math.round(100 / recipients.length);
    const balanced = recipients.map((r, i) => ({
      ...r,
      percentage: i === recipients.length - 1 ? 100 - (share * (recipients.length - 1)) : share
    }));
    setRecipients(balanced);
  };

  const runBatchImport = () => {
    const lines = batchInput.split(/\r?\n/).filter(Boolean);
    if (!lines.length) {
      setBatchResult('Please insert one recipient row per line in CSV format.');
      return;
    }

    try {
      let parsed: Recipient[] = [];
      let totalPercent = 0;
      
      lines.forEach((line, index) => {
        const parts = line.split(',').map(p => p.trim());
        if (parts.length < 3) {
          throw new Error(`Row ${index + 1} lacks columns. Format: Name, Address, Percentage`);
        }
        
        const name = parts[0];
        const address = parts[1];
        const percentage = parseInt(parts[2], 10);
        
        if (isNaN(percentage) || percentage < 0 || percentage > 100) {
          throw new Error(`Row ${index + 1} percentage must be between 0 and 100.`);
        }
        
        if (!address.startsWith('G') || address.length < 10) {
          throw new Error(`Row ${index + 1} address must be a valid Stellar public key (starts with G).`);
        }

        parsed.push({
          id: String(Date.now() + index),
          name,
          address,
          percentage
        });
        totalPercent += percentage;
      });

      if (totalPercent !== 100) {
        setBatchResult(`Parsing completed but split sum is ${totalPercent}%. It must be exactly 100% to run on-chain.`);
        return;
      }

      setRecipients(parsed);
      setBatchResult(`Successfully loaded ${parsed.length} recipients. Sliders updated!`);
    } catch (e: any) {
      setBatchResult(`Error: ${e.message}`);
    }
  };

  const requestPaidApi = () => {
    startTransition(async () => {
      const response = await fetch('/api/payments/quote');
      const body = await response.json();
      setPaymentState(`${body.status} ${body.scheme} Quote: ${body.price} on ${body.network}`);
    });
  };

  // Submit and compile simulated multi-op payment XDR
  const executeSplitRemittance = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if sum equals 100%
    const totalPercentage = recipients.reduce((s, r) => s + r.percentage, 0);
    if (totalPercentage !== 100) {
      setIssueResult(`Transaction Rejected: Total split allocation is ${totalPercentage}%. It must equal 100%.`);
      setTxDetails(null);
      return;
    }

    if (selectedRecord?.revoked) {
      setIssueResult(`Transaction Rejected: Split templates contains flagged compliance violations.`);
      setTxDetails(null);
      return;
    }

    if (!consent) {
      setIssueResult(`Transaction Rejected: Sender consent required for regulatory tracking.`);
      setTxDetails(null);
      return;
    }

    setIssueResult(project.action.success);
    
    // Generate simulated XDR envelope details
    const operations = recipients.map(r => {
      const shareAmount = ((lumpSum * r.percentage) / 100).toFixed(2);
      return `PaymentOp(destination: ${r.address.substring(0,8)}..., asset: USDC, amount: ${shareAmount})`;
    });

    const mockXdr = `AAAAAG42...MOCK_TRANSACTION_XDR_ENVELOPE_REMIT_PORTAL_SIGNATURE_SUCCESS...`;
    
    setTxDetails(
      `--- Compiled Stellar Multi-Op Envelope ---\n` +
      `Sequence: ${Math.floor(100000 + Math.random() * 900000)}\n` +
      `Operations Count: ${recipients.length}\n` +
      `Operations:\n  - ${operations.join('\n  - ')}\n` +
      `Fee: 0.0001 XLM (Flat sub-cent rate)\n` +
      `Status: Submitted & Settled on ${project.stellar.network}\n` +
      `XDR Payload: ${mockXdr}`
    );
  };

  return (
    <main className={`shell layout-${project.layout}`} style={{ '--accent': project.accent } as React.CSSProperties}>
      <header className="topbar">
        <div className="brand-lockup">
          <span aria-label={project.logo.label}>{project.logo.mark}</span>
          <div>
            <strong>{project.productName}</strong>
            <small>{project.stellar.caip2} / {project.stellar.contractAlias}</small>
          </div>
        </div>
        <nav>
          <a href="#verify">Templates</a>
          <a href="#sliders">Split Config</a>
          <a href="#contract">Soroban API</a>
          <a href="#payments">Fee Quote</a>
        </nav>
        <button
          className="wallet-button"
          onClick={() => setWallet('GDEMO...' + project.logo.walletSuffix + 'WALLET')}
          type="button"
        >
          {wallet || 'Connect Freighter'}
        </button>
      </header>

      {/* Hero and Problem Sections */}
      <section className="hero-section">
        <div className="hero-copy">
          <p>{project.logo.label}</p>
          <h1>{project.title}</h1>
          <span>{project.subtitle}</span>
          <div className="hero-actions">
            <a href="#sliders">{project.primaryAction}</a>
            <a href="/api/stellar/ledger" target="_blank" rel="noopener noreferrer">Ledger API</a>
          </div>
        </div>

        <div className="problem-card">
          <strong>Problem</strong>
          <p>{project.problem}</p>
          <strong>Stellar Multi-Op Solution</strong>
          <p>{project.impact}</p>
          <dl>
            <div>
              <dt>Asset Corridor</dt>
              <dd>{project.stellar.asset}</dd>
            </div>
            <div>
              <dt>Average Settling</dt>
              <dd>{project.stellar.finality}</dd>
            </div>
            <div>
              <dt>Anchor Ramps</dt>
              <dd>{project.stellar.anchor}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Metrics Area */}
      <section className="metric-grid">
        {project.metrics.map(metric => (
          <article key={metric.label}>
            <strong>{metric.value}</strong>
            <span>{metric.label}</span>
          </article>
        ))}
      </section>

      {/* Explanatory Panel */}
      <section className="signal-panel">
        <div>
          <strong>{project.signal.title}</strong>
          <p>{project.signal.body}</p>
        </div>
        <div className="signal-tags">
          {project.signal.items.map(item => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </section>

      {/* Interactive Remittance Sliders Workspace */}
      <section className="workspace" id="sliders">
        <div className="panel large-panel">
          <h2>Interactive Remittance Split Builder</h2>
          <p>Configure split ratios. Sliders balance proportionally so that the sum is always 100%.</p>
          
          <div style={{ margin: '20px 0', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '13px', fontWeight: 800, color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>
                LUMP SUM AMOUNT (USDC)
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="number"
                  value={lumpSum}
                  onChange={e => setLumpSum(Math.max(1, parseFloat(e.target.value) || 0))}
                  style={{ fontSize: '18px', fontWeight: 700, padding: '8px 12px' }}
                />
                <span style={{ display: 'flex', alignItems: 'center', background: 'var(--line)', padding: '0 12px', borderRadius: '8px', fontWeight: 'bold' }}>
                  USDC
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignSelf: 'flex-end' }}>
              <button onClick={addRecipient} className="btn" style={{ height: '42px' }} type="button">
                + Add Recipient
              </button>
              <button onClick={autoBalanceEqually} className="btn" style={{ height: '42px', background: 'var(--paper)', color: 'var(--ink)' }} type="button">
                Split Equally
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gap: '16px', marginTop: '20px' }}>
            {recipients.map((recip, index) => {
              const shareAmount = ((lumpSum * recip.percentage) / 100).toFixed(2);
              return (
                <div
                  key={recip.id}
                  style={{
                    border: '1px solid var(--line)',
                    borderRadius: '8px',
                    padding: '16px',
                    background: '#fbfcfa',
                    display: 'grid',
                    gap: '12px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <input
                      value={recip.name}
                      onChange={e => {
                        const val = e.target.value;
                        setRecipients(prev => prev.map(r => r.id === recip.id ? { ...r, name: val } : r));
                      }}
                      style={{ border: 'none', background: 'transparent', fontWeight: 700, fontSize: '15px', padding: 0, width: '220px', minHeight: 'auto' }}
                    />
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <strong style={{ fontSize: '16px', color: 'var(--accent)' }}>{shareAmount} USDC</strong>
                      <span className="status select" style={{ background: '#ede9fe', color: '#6d28d9' }}>{recip.percentage}%</span>
                      {recipients.length > 1 && (
                        <button
                          onClick={() => removeRecipient(recip.id)}
                          style={{ background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: '4px', cursor: 'pointer', padding: '4px 8px', fontSize: '12px', fontWeight: 'bold' }}
                          type="button"
                        >
                          ✕ Delete
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', color: 'var(--muted)', width: '60px' }}>Wallet ID:</span>
                    <input
                      value={recip.address}
                      onChange={e => {
                        const val = e.target.value;
                        setRecipients(prev => prev.map(r => r.id === recip.id ? { ...r, address: val } : r));
                      }}
                      style={{ fontSize: '12px', padding: '4px 8px', minHeight: 'auto' }}
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={recip.percentage}
                      onChange={e => handleSliderChange(index, parseInt(e.target.value, 10))}
                      style={{ flex: 1, accentColor: 'var(--accent)' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
            <span style={{ fontWeight: 800, color: 'var(--muted)' }}>
              Total Split Sum:
            </span>
            <span
              className="status"
              style={{
                fontSize: '16px',
                padding: '8px 16px',
                background: recipients.reduce((s, r) => s + r.percentage, 0) === 100 ? '#e8f5ee' : '#fee2e2',
                color: recipients.reduce((s, r) => s + r.percentage, 0) === 100 ? '#17613e' : '#991b1b'
              }}
            >
              {recipients.reduce((s, r) => s + r.percentage, 0)}% (Requires 100%)
            </span>
          </div>
        </div>

        {/* Transaction submission feedback */}
        <aside className="panel proof-panel">
          <h2>Execution Console</h2>
          <p>Atomic on-chain execution details compiled from splits.</p>
          <form onSubmit={executeSplitRemittance} style={{ marginTop: '16px' }}>
            <label className="consent">
              <input
                checked={consent}
                onChange={event => setConsent(event.target.checked)}
                type="checkbox"
              />
              {project.consentText}
            </label>
            <button type="submit" style={{ width: '100%', marginTop: '10px' }}>
              Execute Multi-Op Split
            </button>
          </form>
          {issueResult && (
            <div style={{ marginTop: '16px', padding: '12px', borderRadius: '8px', background: issueResult.includes('Rejected') ? '#fee2e2' : '#e8f5ee', color: issueResult.includes('Rejected') ? '#991b1b' : '#17613e', border: '1px solid currentColor', fontSize: '13px' }}>
              <strong>Status:</strong> {issueResult}
            </div>
          )}
          {txDetails && (
            <pre style={{ marginTop: '16px', padding: '12px', background: '#1e1e1e', color: '#a3e635', borderRadius: '8px', overflowX: 'auto', fontSize: '11px', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
              {txDetails}
            </pre>
          )}
        </aside>
      </section>

      {/* Preset templates list */}
      <section className="workspace" id="verify">
        <div className="panel large-panel">
          <h2>Saved Split Templates</h2>
          <p>Quickly search and load pre-configured family split groups from database records.</p>
          <div className="controls">
            <input
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder={project.searchPlaceholder}
            />
            <select value={filter} onChange={event => setFilter(event.target.value)}>
              <option value="">All splits</option>
              {project.filters.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
          
          <div className="record-list" style={{ marginTop: '18px' }}>
            {visibleRecords.map(record => (
              <button
                key={record.id}
                className={selectedId === record.id ? 'record-card selected' : 'record-card'}
                onClick={() => loadTemplate(record)}
                type="button"
              >
                <span className={'status ' + record.status.toLowerCase()}>
                  {record.status}
                </span>
                <strong>{record.name}</strong>
                <small>{record.primary} / {record.secondary}</small>
                <span>Owner: {record.issuer}</span>
                <code>Config Hash: {record.storedHash || 'stellar:pending'}</code>
              </button>
            ))}
          </div>
        </div>

        {/* Template Verification Details */}
        <aside className="panel proof-panel">
          <h2>Compliance Audit</h2>
          {selectedRecord && verification ? (
            <>
              <span className={'status ' + selectedRecord.status.toLowerCase()}>
                {verification.status}
              </span>
              <h3>{selectedRecord.name}</h3>
              <p>{selectedRecord.primary}</p>
              <div className="hash-block">
                <span>Expected Config Hash</span>
                <code>{verification.expectedHash}</code>
              </div>
              <div className="hash-block">
                <span>Ledger Registered Hash</span>
                <code>{verification.storedHash}</code>
              </div>
              <div className="hash-block">
                <span>Audited Parameters</span>
                <code>{selectedRecord.protectedFields}</code>
              </div>
            </>
          ) : (
            <p>No template selected.</p>
          )}
        </aside>
      </section>

      {/* Smart contract functions list */}
      <section className="workspace" id="contract">
        <div className="panel">
          <h2>Soroban Smart Contract Surface</h2>
          <p>The Rust contract compiled in <code>contracts/{project.stellar.contractModule}</code> handles split management and compliance registrations.</p>
          <div className="method-grid">
            {project.contractMethods.map(method => (
              <span key={method} style={{ fontSize: '12px', fontFamily: 'monospace' }}>{method}</span>
            ))}
          </div>
        </div>
        <div className="panel">
          <h2>Lifecycle Workflow</h2>
          <ol className="workflow-list">
            {project.workflow.map(step => (
              <li key={step.title}>
                <strong>{step.title}</strong>
                <span>{step.body}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Quote requests and legacy issuance mocks */}
      <section className="workspace" id="payments">
        <div className="panel">
          <h2>Verification API Payments</h2>
          <p>{paymentPolicy.settlementNote}</p>
          <dl className="compact-list">
            <div>
              <dt>Payment Rail</dt>
              <dd>{paymentPolicy.rail}</dd>
            </div>
            <div>
              <dt>Query Price</dt>
              <dd>{paymentPolicy.price}</dd>
            </div>
            <div>
              <dt>MPP Mode</dt>
              <dd>{paymentPolicy.mppMode}</dd>
            </div>
            <div>
              <dt>Settlement Asset</dt>
              <dd>{paymentPolicy.asset}</dd>
            </div>
          </dl>
          <button onClick={requestPaidApi} type="button" style={{ marginTop: '12px' }}>
            Request verification quote
          </button>
          <p className="result-line" style={{ marginTop: '12px', fontSize: '13px' }}>
            {isPending ? 'Requesting quote...' : paymentState}
          </p>
        </div>

        <div className="panel">
          <h2>Register / Save Split Template</h2>
          <p>{project.action.body}</p>
          <form
            onSubmit={event => {
              event.preventDefault();
              setIssueResult(project.action.success);
            }}
          >
            {project.action.fields.slice(0, 3).map(field => (
              <input key={field.name} placeholder={field.placeholder} />
            ))}
            <button type="submit">{project.action.submit}</button>
          </form>
        </div>
      </section>

      {/* Standards and Batch Import UI */}
      <section className="workspace">
        <div className="panel">
          <h2>Standards and Assets</h2>
          <div className="standard-grid">
            {standards.map(standard => (
              <article key={standard.id}>
                <strong>{standard.id}</strong>
                <span>{standard.note}</span>
              </article>
            ))}
          </div>
        </div>
        
        <div className="panel">
          <h2>ZK / Compliance Privacy Gate</h2>
          <p>{zkPolicy.statement}</p>
          <dl className="compact-list">
            <div>
              <dt>ZK Primitive</dt>
              <dd>{zkPolicy.primitive}</dd>
            </div>
            <div>
              <dt>Auditing Capability</dt>
              <dd>{zkPolicy.capabilityGate}</dd>
            </div>
            <div>
              <dt>Replay Protection</dt>
              <dd>{zkPolicy.replayProtection}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Batch Import Textarea and Recent events */}
      <section className="workspace">
        <div className="panel">
          <h2>{project.batch.title}</h2>
          <p>{project.batch.body}</p>
          <textarea
            value={batchInput}
            onChange={e => setBatchInput(e.target.value)}
            placeholder={project.batch.placeholder}
          />
          <button onClick={runBatchImport} type="button" style={{ marginTop: '10px' }}>
            {project.batch.submit}
          </button>
          <p className="result-line" style={{ marginTop: '12px', fontSize: '13px' }}>
            {batchResult}
          </p>
        </div>

        <div className="panel ledger-panel">
          <h2>Recent Ledger Events</h2>
          <table>
            <tbody>
              {project.ledger.map(event => (
                <tr key={event.tx}>
                  <td>{event.time}</td>
                  <td><strong>{event.event}</strong></td>
                  <td>{event.record}</td>
                  <td><code>{event.tx}</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
