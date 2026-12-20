import Link from 'next/link';
import { db } from '@/lib/supabase';
import { ROLE_STATUS, SHORTLIST_STATUS, when } from '@/lib/format';
import { Chip } from '@/components/Bits';

export const dynamic = 'force-dynamic';

export default async function Roles() {
  const s = db();
  const [{ data: roles }, { data: sl }] = await Promise.all([
    s.from('rc_roles').select('id,code,title,client_name,status,version,updated_at').order('created_at', { ascending: false }),
    s.from('rc_v_shortlist').select('role_id,full_name,score,status,rank').order('rank'),
  ]);
  const byRole = new Map<string, any[]>();
  for (const r of sl || []) { const a = byRole.get(r.role_id) || []; a.push(r); byRole.set(r.role_id, a); }
  const open = (roles || []).filter((r) => r.status === 'open');
  const other = (roles || []).filter((r) => r.status !== 'open');
  const Row = ({ r }: { r: any }) => {
    const list = byRole.get(r.id) || [];
    return (
      <tr>
        <td style={{ width: '36%' }}><Link href={`/roles/${r.id}`}><strong>{r.title}</strong></Link><span className="sub">{r.client_name || 'Client not named'}, {r.code}, job description v{r.version}</span></td>
        <td style={{ width: '24%' }}><Chip tone={ROLE_STATUS[r.status]?.tone}>{ROLE_STATUS[r.status]?.label || r.status}</Chip><span className="sub">Updated {when(r.updated_at)}</span></td>
        <td>{list.length === 0 ? <span className="muted small">{r.status === 'open' ? 'Nobody meets every must-have yet' : 'The shortlist appears once you approve the job description'}</span> :
          list.map((c) => (
            <div key={c.full_name} className="small" style={{ display: 'flex', gap: 10, alignItems: 'baseline', marginBottom: 4 }}>
              <strong className="num" style={{ minWidth: 24 }}>{c.score}</strong><span>{c.full_name}</span>
              <span className="faint">{SHORTLIST_STATUS[c.status]?.label}</span>
            </div>))}</td>
      </tr>
    );
  };
  return (
    <div className="stack">
      <div className="page-head">
        <div><h1>Roles and shortlists</h1><p className="muted">Each role starts from a client call. Its top 5 candidates appear as soon as you approve the job description in Slack.</p></div>
        <Link className="btn" href="/roles/new">New role from call notes</Link>
      </div>
      <section className="sheet">
        <div className="section-title"><h2>Open roles</h2><span className="muted small">{open.length} open</span></div>
        {open.length === 0 ? <p className="muted">No open roles yet. A role opens when you approve its job description in Slack.</p> :
          <table className="stackable"><thead><tr><th>Role</th><th>Status</th><th>Shortlist (score and name)</th></tr></thead><tbody>{open.map((r) => <Row key={r.id} r={r} />)}</tbody></table>}
      </section>
      {other.length > 0 && (
        <section className="sheet">
          <div className="section-title"><h2>Waiting, drafts and closed roles</h2></div>
          <table className="stackable"><thead><tr><th>Role</th><th>Status</th><th>Shortlist</th></tr></thead><tbody>{other.map((r) => <Row key={r.id} r={r} />)}</tbody></table>
        </section>
      )}
    </div>
  );
}
