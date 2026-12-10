// CardVault Supabase keep-alive — pings the database via REST so the
// free-tier project doesn't pause after 7 days of inactivity.
// Triggered daily by the Vercel cron defined in vercel.json.
export default async function handler(req, res) {
  const SUPABASE_URL = 'https://parxbunzpvtmynzelvoc.supabase.co';
  const ANON_KEY = 'sb_publishable_IdAbFCTer57ZR6Gfeyibxg_SOU62eoj';
  try {
    const start = Date.now();
    // A lightweight REST query — counts as database activity for Supabase's
    // pause-prevention logic. RLS returns [] for anon, which is fine; the
    // point is to wake the Postgres instance, not to read data.
    const r = await fetch(`${SUPABASE_URL}/rest/v1/cards?select=id&limit=1`, {
      headers: {
        apikey: ANON_KEY,
        Authorization: `Bearer ${ANON_KEY}`,
      },
    });
    const ms = Date.now() - start;
    const body = await r.text();
    return res.status(200).json({
      ok: true,
      supabase_status: r.status,
      response_ms: ms,
      body: body.slice(0, 100),
      time: new Date().toISOString(),
    });
  } catch (e) {
    return res.status(500).json({
      ok: false,
      error: e.message,
      time: new Date().toISOString(),
    });
  }
}
