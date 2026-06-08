import {NextResponse} from 'next/server';
import {project} from '@/data/project';
import {getLatestLedgerSnapshot} from '@/lib/stellar';
export async function GET(){try{const latest=await getLatestLedgerSnapshot();return NextResponse.json({source:'stellar-rpc',latest,events:project.ledger})}catch(error){return NextResponse.json({source:'local-demo-fallback',reason:error instanceof Error?error.message:'RPC unavailable',events:project.ledger})}}
