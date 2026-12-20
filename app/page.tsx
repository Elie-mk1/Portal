import Link from 'next/link';
import { db } from '@/lib/supabase';
import { when, ROLE_STATUS } from '@/lib/format';
import { Chip } from '@/components/Bits';

export const dynamic = 'force-dynamic';

export default async function Overview() {
  const s = db();
  const [roles, openRoles, cands, attention, review, outreach, waiting, events] = await Promise.all([
    s.from('rc_roles').select('id,code,title,client_name,status,updated_at').order('updated_at', { ascending: false }).limit(6),
    s.from('rc_roles').select('id', { count: 'exact', head: true }).eq('status', 'open'),
    s.from('rc_candidates').select('id', { count: 'exact', head: true }),
    s.from('rc_cv_files').select('id', { count: 'exact', head: true }).in('status', ['unreadable', 'error']),
    s.from('rc_candidates').select('id', { count: 'exact', head: true }).eq('needs_review', true),
    s.from('rc_outreach').select('status'),
    s.from('rc_v_shortlist').select('id', { count: 'exact', head: true }).eq('status', 'suggested'),
    s.from('rc_events').select('id,type,message,created_at').order('created_at', { ascending: false }).limit(8),
  ]);
  const pending = (roles.data || []).filter((r) => r.status === 'pending_approval');
  const out = outreach.data || [];
  const emailing = out.filter((o) => o.status === 'active' || o.status === 'stopped').length;
  const replied = out.filter((o) => o.status === 'replied').length;
  const needs = (attention.count || 0) + (review.count || 0);
  const toApprove = waiting.count || 0;

  const todo: { n: number; tone: string; text: React.ReactNode; href: string; cta: string }[] = [];
  if (pending.length) todo.push({ n: pending.length, tone: 'amber', href: pending.length === 1 ? `/roles/${pending[0].id}` : '/roles', cta: 'Open in portal',
    text: <><strong>{pending.length === 1 ? 'Job description' : 'Job descriptions'} to approve in Slack</strong><span className="sub">{pending.map((r) => r.title).join(', ')}</span></> });
  if (toApprove) todo.push({ n: toApprove, tone: 'amber', href: '/roles', cta: 'See shortlists',
    text: <><strong>{toApprove === 1 ? 'Candidate' : 'Candidates'} on a shortlist, waiting for your OK</strong><span className="sub">Approve or skip each one in Slack.</span></> });
  if (needs) todo.push({ n: needs, tone: 'brick', href: '/candidates?tab=attention', cta: 'Review',
    text: <><strong>{needs === 1 ? 'CV needs' : 'CVs need'} a human look</strong><span className="sub">Files that couldn't be read, or details read from a scan.</span></> });
  if (replied) todo.push({ n: replied, tone: 'green', href: '/pipeline', cta: 'See pipeline',
    text: <><strong>{replied === 1 ? 'Candidate replied' : 'Candidates replied'}</strong><span className="sub">Their emails stopped. Time to book an interview.</span></> });

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>Overview</h1>
          <p className="muted">Paste call notes to start a role. You approve the job description and every candidate in Slack, and this page shows what still needs you.</p>
        </div>
        <div className="row"><Link className="btn" href="/roles/new">New role from call notes</Link><Link className="btn quiet" href="/upload">Upload CVs</Link></div>
      </div>

      <section className="sheet">
        <div className="section-title"><h2>Needs you</h2></div>
        {todo.length === 0 ? <p className="allclear">Nothing is waiting for you. New approvals will show up here and in Slack.</p> :
          <ul className="todo">{todo.map((t, i) => (
            <li key={i}><span className={'count ' + t.tone}>{t.n}</span><div>{t.text}</div><Link className="btn quiet small" href={t.href}>{t.cta}</Link></li>))}</ul>}
      </section>

      <div className="stats">
        <Link className="stat" href="/roles"><b>{openRoles.count ?? 0}</b><span>Open roles</span></Link>
        <Link className="stat" href="/candidates"><b>{cands.count ?? 0}</b><span>Candidates in the database</span></Link>
        <Link className="stat" href="/pipeline"><b>{emailing}</b><span>Being emailed now</span></Link>
        <Link className="stat" href="/pipeline"><b>{replied}</b><span>Replied</span></Link>
      </div>

      <div className="grid2">
        <section className="sheet">
          <div className="section-title"><h2>Latest roles</h2><Link href="/roles" className="small">All roles</Link></div>
          {(roles.data || []).length === 0 ? <p className="muted">No roles yet. Start with <Link href="/roles/new">New role from call notes</Link>.</p> :
            <table><tbody>{(roles.data || []).map((r) => (
              <tr key={r.id}><td><Link href={`/roles/${r.id}`}><strong>{r.title}</strong></Link><span className="sub">{r.client_name || 'Client not named'}, {r.code}</span></td>
                <td style={{ textAlign: 'right' }}><Chip tone={ROLE_STATUS[r.status]?.tone}>{ROLE_STATUS[r.status]?.label || r.status}</Chip></td></tr>))}</tbody></table>}
        </section>
        <section className="sheet">
          <div className="section-title"><h2>Recent activity</h2></div>
          {(events.data || []).length === 0 ? <p className="muted">Nothing has happened yet.</p> :
            <table><tbody>{(events.data || []).map((e) => (
              <tr key={e.id}><td>{e.message}<span className="sub">{when(e.created_at)}</span></td></tr>))}</tbody></table>}
        </section>
      </div>
    </div>
  );
}
