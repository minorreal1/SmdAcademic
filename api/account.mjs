import { neon } from '@neondatabase/serverless';
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const digest = input => createHash('sha256').update(input).digest('hex');
const cookieName = '__Host-smd';
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const validList = list => Array.isArray(list) && list.length <= 500 &&
  new Set(list).size === list.length && list.every(key => typeof key === 'string' &&
    key.length <= 256 && /^(exam|source|activity):[^\x00-\x1f]+$/u.test(key));

const unavailable = 'ระบบบัญชียังไม่พร้อมใช้งาน';
const conflict = 'ข้อมูลเปลี่ยนในหน้าต่างอื่น กรุณาโหลดหน้าใหม่';
const invalid = 'ตรวจสอบข้อมูลแล้วลองอีกครั้ง';
const denied = 'ไม่มีสิทธิ์ทำรายการนี้';

export function accountHandler(connect = neon, env = process.env) {
  return async function account(req, res) {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const fail = (status, error) => res.status(status).json({error});
    const setSession = token => res.setHeader('Set-Cookie',
      `${cookieName}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${token ? 604800 : 0}`);
    try {
      const { SMD_DATABASE_URL, SMD_ORIGIN, SMD_ADMIN_ID } = env;
      if (!SMD_DATABASE_URL || !SMD_ORIGIN || !SMD_ORIGIN.startsWith('https://') ||
          SMD_ORIGIN !== 'https://' + req.headers.host) return fail(503, unavailable);
      const sql = connect(SMD_DATABASE_URL);
      const token = req.headers.cookie?.split(/;\s*/).find(c => c.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
      const hash = /^[a-f0-9]{64}$/.test(token) ? digest(token) : null;
      const view = ({id, username, bookmarks}) => ({
        user: {id, username, isAdmin: id === SMD_ADMIN_ID}, bookmarks
      });
      if (!['GET','POST'].includes(req.method)) {
        res.setHeader('Allow', 'GET, POST');
        return fail(405, invalid);
      }
      let body;
      if (req.method === 'POST') {
        if (req.headers.origin !== SMD_ORIGIN) return fail(403, denied);
        if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return fail(415, invalid);
        try { body = req.body; } catch { return fail(400, invalid); }
        if (typeof body?.action !== 'string' || !body.action) return fail(400, invalid);
        if (Buffer.byteLength(JSON.stringify(body)) > 128 * 1024) return fail(413, invalid);
      }
      const action = body?.action;
      if (action === 'signup' || action === 'login') {
        if (typeof body.username !== 'string' || !/^[A-Za-z0-9_-]{3,32}$/.test(body.username) ||
            typeof body.password !== 'string' || body.password.length < 12 || body.password.length > 128) {
          return fail(400, invalid);
        }
        const username = body.username.toLowerCase();
        const ip = req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'unknown';
        const buckets = await sql`
          INSERT INTO smd_limits AS l (bucket,hits,reset_at)
          VALUES (${'ip:' + digest(ip)},1,now()+interval '10 minutes'),
                 (${'user:' + digest(username)},1,now()+interval '10 minutes')
          ON CONFLICT (bucket) DO UPDATE SET
            hits=CASE WHEN l.reset_at <= now() THEN 1 ELSE l.hits+1 END,
            reset_at=CASE WHEN l.reset_at <= now() THEN excluded.reset_at ELSE l.reset_at END
          RETURNING bucket,hits`;
        if (buckets.some(b => b.hits > (b.bucket.startsWith('ip:') ? 50 : 10))) {
          return fail(429,'ลองหลายครั้งเกินไป โปรดลองอีกครั้งใน 10 นาที');
        }
        let record;
        if (action === 'login') {
          [record] = await sql`SELECT * FROM smd_users WHERE username=${username}`;
        }
        const salt = record?.salt || randomBytes(16).toString('hex');
        const key = await derive(body.password, salt, 64, {N: 131072, r: 8, p: 1, maxmem: 160*1024*1024});
        const authError = 'เข้าสู่ระบบหรือสมัครไม่ได้ กรุณาตรวจสอบชื่อและรหัสผ่าน';
        if (action === 'signup') {
          [record] = await sql`
            INSERT INTO smd_users (id,username,salt,password_hash)
            VALUES (${randomUUID()},${username},${salt},${key.toString('hex')})
            ON CONFLICT (username) DO NOTHING RETURNING id,username,bookmarks`;
          if (!record) return fail(409,authError);
        } else if (!record || !timingSafeEqual(key, Buffer.from(record.password_hash,'hex'))) {
          return fail(401,authError);
        }
        const fresh = randomBytes(32).toString('hex');
        await sql`
          WITH cleanup AS (DELETE FROM smd_limits WHERE reset_at <= now()),
               rotate AS (DELETE FROM smd_sessions WHERE expires_at <= now() OR token_hash=${hash})
          INSERT INTO smd_sessions (token_hash,user_id,expires_at)
          VALUES (${digest(fresh)},${record.id},now()+interval '7 days')`;
        setSession(fresh);
        return res.json(view(record));
      }

      const [current] = hash ? await sql`
        SELECT u.id,u.username,u.bookmarks FROM smd_sessions s JOIN smd_users u ON u.id=s.user_id
        WHERE s.token_hash=${hash} AND s.expires_at > now()` : [];
      if (!action) return res.json(current ? view(current) : {user:null});
      if (action === 'logout') {
        if (current && body.userId !== current.id) return fail(409, conflict);
        if (hash) await sql`DELETE FROM smd_sessions WHERE token_hash=${hash}`;
        setSession('');
        return res.json({user:null});
      }
      if (!current) return fail(401,'กรุณาเข้าสู่ระบบอีกครั้ง');
      if (action === 'bookmarks') {
        if (body.userId !== current.id) return fail(409,conflict);
        if (!validList(body.bookmarks) || !validList(body.previous)) return fail(400,invalid);
        const [updated] = await sql`
          UPDATE smd_users SET bookmarks=${JSON.stringify(body.bookmarks)}::jsonb
          WHERE id=${current.id} AND bookmarks=${JSON.stringify(body.previous)}::jsonb
          RETURNING id,username,bookmarks`;
        return updated ? res.json(view(updated)) : fail(409,conflict);
      }
      if (action !== 'users' && action !== 'revoke') return fail(400, invalid);
      if (current.id !== SMD_ADMIN_ID) return fail(403,denied);
      if (action === 'revoke') {
        if (body.userId !== current.id) return fail(409,conflict);
        if (typeof body.id !== 'string' || !uuid.test(body.id) || body.id === current.id) return fail(400,invalid);
        await sql`DELETE FROM smd_sessions WHERE user_id=${body.id}`;
      }
      const users = await sql`
        SELECT u.id,u.username,u.created_at AS "createdAt",count(s.user_id)::int AS "sessionCount"
        FROM smd_users u LEFT JOIN smd_sessions s ON s.user_id=u.id AND s.expires_at>now()
        GROUP BY u.id ORDER BY u.created_at DESC LIMIT 100`;
      return res.json({users});
    } catch {
      return fail(503, unavailable);
    }
  };
}

export default accountHandler();
