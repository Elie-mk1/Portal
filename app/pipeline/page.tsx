import { db, settings } from '@/lib/supabase';
import { when } from '@/lib/format';

export const dynamic = 'force-dynamic';
const ORDER = ['Approved', 'Contacted', 'Replied', 'Interviewing', 'Submitted to Client', 'Hired', 'No Response', 'Not a Fit'];

type Card = { id: string; name: string; role: string; stage: string; updated?: string };

async function fromGhl(s: Record<string, string>): Promise<{ cards: Card[]; stages: string[] } | { error: string }> {
  const token = process.env.GHL_API_KEY;
  const loc = s.ghl_location_id; const pipe = s.ghl_pipeline_id;
  if (!token) return { error: 'GHL_API_KEY is not set on the hosting platform' };
  if (!pipe) return { error: 'The GHL pipeline is not set up yet (run the “EM-P3 00 Setup” workflow)' };
  let stagesMap: Record<string, string> = {};
  try { stagesMap = JSON.parse(s.ghl_stages || '{}'); } catch {}
  const idToName = Object.fromEntries(Object.entries(stagesMap).map(([n, id]) => [id, n]));
  const base = (s.ghl_base || 'https://services.leadconnectorhq.com').replace(/\/+$/, '');
  const url = `${base}/opportunities/search?location_id=${encodeURIComponent(loc)}&pipeline_id=${encodeURIComponent(pipe)}&limit=100`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Version: '2021-07-28', Accept: 'application/json' }, cache: 'no-store' });
  if (!res.ok) return { error: `GoHighLevel answered ${res.status}` };
  const j = await res.json();
  const cards: Card[] = (j.opportunities || [])
    .filter((o: any) => String(o.name || '').startsWith('EM-'))
    .map((o: any) => {
      const [who, role] = String(o.name).replace(/^EM-\s*/, '').split(' – ');
      return { id: o.id, name: o.contact?.name || who, role: role || '', stage: idToName[o.pipelineStageId] || 'Other', updated: o.updatedAt || o.createdAt };
    });
  const stages = Object.keys(stagesMap).length ? Object.keys(stagesMap) : ORDER;
  return { cards, stages };
}

async function fromDb(): Promise<{ cards: Card[]; stages: string[] }> {
  const { data } = await db().from('rc_v_shortlist').select('id,full_name,status,outreach_status,outreach_next_step,approved_at,role_id').eq('status', 'approved');
  const { data: roles } = await db().from('rc_roles').select('id,title');
  const t = new Map((roles || []).map((r) => [r.id, r.title]));
  const cards = (data || []).map((r: any) => ({
    id: r.id, name: r.full_name, role: t.get(r.role_id) || '', updated: r.approved_at,
    stage: r.outreach_status === 'replied' ? 'Replied' : r.outreach_status === 'no_response' ? 'No Response' : (r.outreach_next_step || 1) > 1 ? 'Contacted' : 'Approved',
  }));
  return { cards, stages: ORDER.slice(0, 3).concat(['No Response']) };
}

const TONE: Record<string, string> = { Replied: 'green', Interviewing: 'green', 'Submitted to Client': 'green', Hired: 'green', 'Not a Fit': 'brick' };

export default async function Pipeline() {
  const s = await settings();
  const live = await fromGhl(s);
  const fell = 'error' in live;
  const { cards, stages } = fell ? await fromDb() : live;
  return (
    <div className="stack">
      <div className="page-head"><div><h1>Candidate pipeline</h1>
        <p className="muted">Everyone you approved, by stage. Stages move by themselves when emails go out and when someone replies. You can also move people in GoHighLevel.</p></div>
        <span className="muted small">{cards.length} candidate{cards.length === 1 ? '' : 's'}</span></div>
      {fell ? <div className="notice"><strong>Showing the copilot's own records.</strong>The live GoHighLevel board isn't available to this portal, so each person's stage comes from the emails and replies the copilot has seen.<span className="sub">Technical detail: {(live as any).error}.</span></div>
        : <p className="muted small">Live from the GoHighLevel pipeline “{s.ghl_pipeline_name}”.</p>}
      <div className="board">
        {stages.map((st) => {
          const list = cards.filter((c) => c.stage === st);
          return (
            <section className={'col ' + (TONE[st] || '')} key={st} aria-label={st}>
              <h3>{st}<span>{list.length}</span></h3>
              {list.length === 0 ? <p className="empty">Nobody here yet.</p> : list.map((c) => (
                <div className="card" key={c.id}><strong>{c.name}</strong><span className="sub">{c.role}</span><span className="sub faint">{when(c.updated)}</span></div>))}
            </section>
          );
        })}
      </div>
    </div>
  );
}
