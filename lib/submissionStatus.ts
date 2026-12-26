export interface SubmissionStatusSummary {
  total: number;
  pending: number;
  submitted: number;
  verified: number;
  failed: number;
  completionPercentage: number;
}

export function summarizeSubmissions(
  submissions: ReadonlyArray<{ status: string }>,
): SubmissionStatusSummary {
  let pending = 0;
  let submitted = 0;
  let verified = 0;
  let failed = 0;

  for (const sub of submissions) {
    switch (sub.status) {
      case "pending":
        pending++;
        break;
      case "submitted":
        submitted++;
        break;
      case "verified":
        verified++;
        break;
      case "failed":
        failed++;
        break;
    }
  }

  const total = submissions.length;
  const completionPercentage = total > 0 ? Math.round(((submitted + verified) / total) * 100) : 0;

  return {
    total,
    pending,
    submitted,
    verified,
    failed,
    completionPercentage,
  };
}
