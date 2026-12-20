export function when(d?: string | null): string {
  if (!d) return '—';
  const dt = new Date(d);
  return dt.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}
export const ROLE_STATUS: Record<string, { label: string; tone: string }> = {
  drafting: { label: 'Writing the job description', tone: 'muted' },
  pending_approval: { label: 'Waiting for your OK in Slack', tone: 'amber' },
  changes_requested: { label: 'Changes requested', tone: 'amber' },
  open: { label: 'Open', tone: 'green' },
  rejected: { label: 'Rejected', tone: 'brick' },
  closed: { label: 'Closed', tone: 'muted' },
};
export const SHORTLIST_STATUS: Record<string, { label: string; tone: string }> = {
  suggested: { label: 'Waiting for your OK in Slack', tone: 'amber' },
  approving: { label: 'Approving…', tone: 'muted' },
  approved: { label: 'Approved', tone: 'green' },
  skipped: { label: 'Skipped', tone: 'muted' },
  error: { label: "Didn't go through, approve again", tone: 'brick' },
};
// 'stopped' = n8n handed the emails over to the GHL workflow (GHL form mode)
export const OUTREACH_STATUS: Record<string, { label: string; tone: string }> = {
  active: { label: 'Being emailed', tone: 'navy' },
  replied: { label: 'Replied', tone: 'green' },
  no_response: { label: 'No reply after 3 emails', tone: 'muted' },
  stopped: { label: 'Emails sent by GoHighLevel', tone: 'navy' },
  error: { label: 'Email problem', tone: 'brick' },
};
export const FILE_STATUS: Record<string, { label: string; tone: string }> = {
  queued: { label: 'Queued', tone: 'muted' },
  processing: { label: 'Reading…', tone: 'muted' },
  active: { label: 'Current CV', tone: 'green' },
  superseded: { label: 'Replaced by a newer CV', tone: 'muted' },
  duplicate: { label: 'Duplicate', tone: 'muted' },
  unreadable: { label: "Couldn't be read", tone: 'brick' },
  error: { label: 'Failed', tone: 'brick' },
};
