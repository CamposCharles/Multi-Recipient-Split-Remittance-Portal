import {NextResponse} from 'next/server';
import {paymentRequiredResponse} from '@/lib/agentic-payments';
export async function GET(){return NextResponse.json(paymentRequiredResponse(),{status:402})}
