import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/supabase';
import { Markdown } from '@/lib/md';
import { ROLE_STATUS, SHORTLIST_STATUS, OUTREACH_STATUS, when } from '@/lib/format';
import { Chip, Match, MeterLegend } from '@/components/Bits';
import RebuildButton from './RebuildButton';

export const dynamic = 'force-dynamic';

export default async function RolePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const s = db();
  const [{ data: role }, { data: list }] = await Promise.all([
    s.from('rc_roles').select('*').eq('id', id).maybeSingle(),
    s.from('rc_v_shortlist').select('*').eq('role_id', id).order('rank'),
  ]);
  if (!role) notFound();
  const st = ROLE_STATUS[role.status] || { label: role.status, tone: 'muted' };
  const jd = role.jd || {};
  const items = list || [];
  const approved = items.filter((c: any) => c.status === 'approved');
  const replied = items.filter((c: any) => c.outreach_status === 'replied').length;
  const failed = items.filter((c: any) => c.status === 'error' && c.status_note);
  const isOpen = role.status === 'open';

  // Where this role is, in four steps
  const steps = [
    { title: 'Job description written', sub: `Version ${role.version}`, done: role.status !== 'drafting' },
    { title: 'Approved by you', sub: role.approved_by ? `${role.approved_by}, ${when(role.approved_at)}` : role.status === 'rejected' ? 'Rejected' : 'Waiting in Slack', done: isOpen || role.status === 'closed' },
    { title: 'Shortlist ready', sub: items.length ? `${items.length} candidate${items.length === 1 ? '' : 's'}` : isOpen ? 'Nobody meets every must-have' : 'After approval', done: items.length > 0 },
    { title: 'Outreach', sub: approved.length ? `${approved.length} approved, ${replied} replied` : 'Approve candidates in Slack', done: approved.length > 0 },
  ];
  const nowAt = steps.findIndex((x) => !x.done);

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <p className="crumbs"><Link href="/roles">Roles</Link> / {role.code}</p>
          <h1>{role.title}</h1>
          <p className="muted">{role.client_name || 'Client not named'}{role.client_email ? `, ${role.client_email}` : ''}</p>
        </div>
        <Chip tone={st.tone}>{st.label}</Chip>
      </div>

      <section className="sheet tight" aria-label="Progress">
        <ol className="steps">{steps.map((x, i) => (
          <li key={i} className={x.done ? 'done' : i === nowAt ? 'now' : ''}>
            <span className="dot">{x.done ? '✓' : i + 1}</span><b>{x.title}</b><span>{x.sub}</span>
          </li>))}</ol>
      </section>

      {role.status === 'pending_approval' && <div className="notice amber"><strong>Your turn:</strong> the job description is in Slack. Approve it, request changes or reject it. Nothing reaches the client or any candidate before you approve.</div>}
      {role.status === 'drafting' && <div className="notice">The job description is being written. Refresh in a few seconds.</div>}
      {role.status === 'changes_requested' && <div className="notice amber"><strong>Changes requested</strong>{role.feedback ? `“${role.feedback}”.` : ''} A new version will appear in Slack shortly.</div>}

      <section className="sheet">
        <div className="section-title">
          <div><h2>Top 5 candidates</h2><p className="muted small">Each one names the CV it came from. Approve or skip each person in Slack.</p></div>
          {items.length > 0 && <MeterLegend />}
        </div>
        {!isOpen && items.length === 0 ? <p className="muted">The shortlist is built automatically as soon as you approve the job description.</p> :
          items.length === 0 ? <div className="notice">No one in the database meets every must-have for this role. Upload more CVs, or ask the bot in Slack with fewer requirements.</div> :
          items.map((c: any) => (
            <Match key={c.id} m={c} right={
              <div className="row" style={{ gap: 8 }}>
                <Chip tone={SHORTLIST_STATUS[c.status]?.tone}>{SHORTLIST_STATUS[c.status]?.label || c.status}</Chip>
                {c.outreach_status && OUTREACH_STATUS[c.outreach_status] ? <Chip tone={OUTREACH_STATUS[c.outreach_status].tone}>{OUTREACH_STATUS[c.outreach_status].label}</Chip> : null}
              </div>} />
          ))}
        {failed.length > 0 && <div className="notice brick small" style={{ marginTop: 12 }}>
          {failed.map((c: any) => <p key={c.id}><strong>{c.full_name}</strong>wasn't added: {c.status_note}. Click Approve again in Slack.</p>)}</div>}
        {isOpen && <RebuildButton roleId={role.id} />}
      </section>

      <div className="grid2">
        <section className="sheet">
          {role.jd_markdown ? <Markdown text={role.jd_markdown} /> : <p className="muted">No job description yet.</p>}
        </section>
        <div className="stack">
          {(role.open_questions || []).length > 0 && (
            <section className="sheet"><h3 style={{ marginBottom: 6 }}>Questions for the client</h3>
              <p className="muted small" style={{ marginBottom: 10 }}>The call left these unclear, so the job description says TBC instead of guessing.</p>
              <ul>{(role.open_questions || []).map((q: string, i: number) => <li key={i}>{q}</li>)}</ul></section>)}
          {(jd.recruiter_notes || []).length > 0 && (
            <section className="sheet"><h3 style={{ marginBottom: 6 }}>Recruiter-only notes</h3><p className="muted small" style={{ marginBottom: 10 }}>From the call. Never shown to candidates.</p>
              <ul>{jd.recruiter_notes.map((q: string, i: number) => <li key={i}>{q}</li>)}</ul></section>)}
          <section className="sheet"><details><summary>Original call notes</summary><pre className="transcript">{role.transcript}</pre></details></section>
        </div>
      </div>
    </div>
  );
}
