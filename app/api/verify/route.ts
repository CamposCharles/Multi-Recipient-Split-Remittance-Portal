import { NextRequest, NextResponse } from "next/server";
import { project } from "@/data/project";
import { verifySplit } from "@/lib/remittance";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const query = String(body.query || "").toLowerCase();
  const consent = Boolean(body.consent);

  const matches = project.records
    .filter(r => {
      const haystack = [
        r.name,
        r.primary,
        r.secondary,
        r.issuer,
        r.region,
        r.status,
        ...r.details
      ].join(" ").toLowerCase();
      return !query || haystack.includes(query);
    })
    .filter(r => consent || r.publicOnly || !project.requiresConsent)
    .map(record => ({
      record,
      verification: verifySplit(record)
    }));

  return NextResponse.json({
    project: project.title,
    count: matches.length,
    matches,
    audit: {
      network: project.stellar.caip2,
      contractAlias: project.stellar.contractAlias,
      consentChecked: project.requiresConsent
    }
  });
}
