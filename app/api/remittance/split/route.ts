import { NextResponse } from "next/server";
import { buildRemittanceSplit } from "@/remittance-split/remittance-split";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const passport = buildRemittanceSplit({
    workerName: body.workerName,
    courseName: body.courseName,
    trainingCenter: body.trainingCenter,
    completionDate: body.completionDate,
    trainerSignatureHash: body.trainerSignatureHash,
    assessmentHash: body.assessmentHash,
    skillLevel: body.skillLevel,

    senderAddress: body.senderAddress,
    groupName: body.groupName,
    assetType: body.assetType,
    creationDate: body.creationDate,
    complianceHash: body.complianceHash,
    purposeHash: body.purposeHash,
    splitTier: body.splitTier,
  });

  return NextResponse.json({ status: "passport_ready", passport });
}
