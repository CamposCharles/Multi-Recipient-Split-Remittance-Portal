export type RemittanceSplitInput = {
  workerName?: string; // fallback for senderAddress
  courseName?: string; // fallback for groupName
  trainingCenter?: string; // fallback for assetType
  completionDate?: string; // fallback for creationDate
  trainerSignatureHash?: string; // fallback for complianceHash
  assessmentHash?: string; // fallback for purposeHash
  skillLevel?: "bronze" | "silver" | "gold"; // fallback for splitTier

  senderAddress?: string;
  groupName?: string;
  assetType?: string;
  creationDate?: string;
  complianceHash?: string;
  purposeHash?: string;
  splitTier?: "bronze" | "silver" | "gold";
};

export function buildRemittanceSplit(input: RemittanceSplitInput) {
  const sender = input.senderAddress || input.workerName || "GDEMO_SENDER";
  const group = input.groupName || input.courseName || "Family split";
  const asset = input.assetType || input.trainingCenter || "USDC";
  const date = input.creationDate || input.completionDate || new Date().toISOString().slice(0, 10);
  const compliance = input.complianceHash || input.trainerSignatureHash || "compliance:pending";
  const purpose = input.purposeHash || input.assessmentHash || "purpose:pending";
  const tier = input.splitTier || input.skillLevel || "bronze";

  const highLimit = tier === "gold" || tier === "silver";

  return {
    senderAddress: sender,
    groupName: group,
    assetType: asset,
    creationDate: date,
    complianceHash: compliance,
    purposeHash: purpose,
    splitTier: tier,
    highLimit,
    publicFields: ["senderAddress", "groupName", "assetType", "creationDate", "splitTier"],
    proofHashInput: `${sender}|${group}|${asset}|${date}|${compliance}|${purpose}|${tier}`,
    verificationBadges: [tier, highLimit ? "high-limit" : "basic-limit", "compliance-checked"],
  };
}
