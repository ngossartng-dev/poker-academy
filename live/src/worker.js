// Poker Academy Live — croupier en ligne (Cloudflare Worker + un Durable Object « Club » qui tient le lobby et les tournois)
import { newHand, act, handView, handRecord, potTotal, toCall, cStr } from './engine.js';
import { botDecide, MIX, BOT_NAMES, PROFILES } from './bots.js';
import { winamaxExport } from './export.js';

const CLUB_DEFAULT = ['MONPIERROT', 'YO', 'VILVOORD', 'JR', 'ENFANT2GUETTO', 'ENFANT2FISH', 'BASTOSS', 'ENFANT2COEUR', 'KAKTUSSE', 'BANEEST', 'VINCENT', 'NARUTI', 'GREG', 'PALLIX', 'POOLSHARKS', 'SIM', 'UNDERTAKER', 'TA_1_PB', 'JOHNY', 'AIGLEFOUR', 'JUJU', 'MACHINEGUN'];
// blindes du tournoi du mercredi (sans ante pour la bêta)
export const WED = [[100, 200], [100, 300], [200, 400], [200, 500], [300, 600], [400, 800], [500, 1000], [600, 1200], [1000, 1500], [1000, 2000], [1000, 2500], [1500, 3000], [2000, 4000], [2500, 5000], [3000, 6000], [4000, 8000], [5000, 10000], [6000, 12000], [8000, 16000], [10000, 20000], [12500, 25000], [15000, 30000], [20000, 40000], [25000, 50000], [30000, 60000], [40000, 80000], [50000, 100000]];
const ACT_MS = 25000, RESERVE_S = 60, MAX_PLAYERS = 18, CHAT_KEEP = 300;

/* ---------- jetons d'accès (signés) ---------- */
const enc = new TextEncoder();
async function hmac(key, msg) { const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); const sig = await crypto.subtle.sign('HMAC', k, enc.encode(msg)); return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_'); }
const b64u = s => btoa(unescape(encodeURIComponent(s))).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const unb64u = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
const secretOf = env => 'pa-live|' + (env.ADMIN_CODE || '') + '|' + (env.ACCESS_CODE || '');
async function makeToken(env, p, r) { const body = b64u(JSON.stringify({ p, r, at: Date.now() })); return body + '.' + await hmac(secretOf(env), body); }
async function readToken(env, tok) {
  if (!tok || tok.indexOf('.') < 0) return null; const [body, sig] = tok.split('.');
  if (await hmac(secretOf(env), body) !== sig) return null;
  let o = null; try { o = JSON.parse(unb64u(body)); } catch (e) { return null; }
  // durée de vie : 90 jours pour un joueur, 30 jours pour l'organisateur (changer un code dans Cloudflare annule tous les jetons)
  const life = (o && o.r === 'admin' ? 30 : 90) * 864e5;
  if (!o || !o.at || Date.now() - o.at > life) return null;
  return o;
}
async function sha(s) { const h = await crypto.subtle.digest('SHA-256', enc.encode(s)); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); }
// comparaison à durée constante (ne révèle pas combien de caractères sont justes)
function same(a, b) { a = String(a); b = String(b); let d = a.length ^ b.length; for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0); return d === 0; }
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type, authorization' };
const json = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, CORS) });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const stub = env.CLUB.get(env.CLUB.idFromName('club'));
    if (url.pathname === '/api/roster') { try { const r = await stub.fetch('https://club/roster'); const j = await r.json(); j.codes = !!(env.ACCESS_CODE && env.ADMIN_CODE); return json(j); } catch (e) { return json({ err: 'Le croupier ne répond pas : ' + (e && e.message || e), roster: [] }, 500); } }
    if (!env.ACCESS_CODE || !env.ADMIN_CODE) return json({ err: 'Les codes ne sont pas encore réglés dans Cloudflare (ACCESS_CODE et ADMIN_CODE).' }, 500);
    if (url.pathname === '/api/login' && req.method === 'POST') {
      const b = await req.json().catch(() => ({}));
      const code = String(b.code || '').trim(), pseudo = String(b.pseudo || '').trim().toUpperCase().slice(0, 30), pin = String(b.pin || '').trim();
      if (!pseudo) return json({ err: 'Choisis ton pseudo.' }, 400);
      // anti-devinette : 10 essais ratés en 10 min depuis la même connexion (le Wi-Fi du club compte pour une) = 10 min de blocage
      const ip = req.headers.get('cf-connecting-ip') || 'local';
      const g = await (await stub.fetch('https://club/guard?ip=' + encodeURIComponent(ip))).json();
      if (g.wait) return json({ err: 'Trop d’essais ratés. Réessaie dans ' + Math.ceil(g.wait / 60000) + ' min.' }, 429);
      const fail = async m => { await stub.fetch('https://club/guard?fail=1&ip=' + encodeURIComponent(ip)); return json({ err: m }, 403); };
      let role = null;
      if (same(code, env.ADMIN_CODE)) role = 'admin'; else if (same(code, env.ACCESS_CODE)) role = 'player';
      if (!role) return fail('Code d’accès incorrect.');
      const r = await stub.fetch('https://club/roster'); const roster = (await r.json()).roster;
      if (role === 'player' && !roster.includes(pseudo)) return json({ err: 'Ce pseudo n’est pas dans la liste du club.' }, 403);
      if (role === 'player') { // le code perso protège le pseudo : choisi à la première connexion
        const pr = await (await stub.fetch('https://club/pin', { method: 'POST', body: JSON.stringify({ pseudo, pin }) })).json();
        if (pr.need) return json({ err: pr.need, needPin: true, firstPin: !!pr.first }, 403);
        if (!pr.ok) return fail(pr.err || 'Code perso incorrect.');
      }
      await stub.fetch('https://club/guard?ok=1&ip=' + encodeURIComponent(ip));
      return json({ token: await makeToken(env, pseudo, role), pseudo, role });
    }
    const tok = url.searchParams.get('token') || (req.headers.get('authorization') || '').replace(/^Bearer /, '');
    const who = await readToken(env, tok);
    if (!who && url.pathname === '/api/ws' && req.headers.get('Upgrade') === 'websocket') { const pr = new WebSocketPair(); pr[1].accept(); pr[1].close(4001, 'reconnecte-toi'); return new Response(null, { status: 101, webSocket: pr[0] }); }
    if (!who) return json({ err: 'Reconnecte-toi.' }, 401);
    const fwd = new URL('https://club' + url.pathname + url.search); fwd.searchParams.set('_p', who.p); fwd.searchParams.set('_r', who.r);
    const res = await stub.fetch(new Request(fwd, req));
    if (url.pathname === '/api/ws') return res;
    const h = new Headers(res.headers); Object.keys(CORS).forEach(k => h.set(k, CORS[k]));
    return new Response(res.body, { status: res.status, headers: h });
  }
};

/* ---------- le Durable Object : tout le club ---------- */
export class Club {
  constructor(state, env) {
    this.state = state; this.env = env; this.st = state.storage;
    this.T = {}; this.roster = CLUB_DEFAULT.slice(); this.chat = {};
    this.f = env.FAST ? +env.FAST : 1; // accélération pour les tests
    state.blockConcurrencyWhile(async () => {
      this.roster = (await this.st.get('roster')) || CLUB_DEFAULT.slice();
      const ids = (await this.st.get('tours')) || [];
      for (const id of ids) { const t = await this.st.get('T:' + id); if (t) this.T[id] = t; }
      this.chat.lobby = (await this.st.get('chat:lobby')) || [];
    });
  }
  rand() { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; }

  async fetch(req) {
    const url = new URL(req.url), p = url.searchParams.get('_p'), r = url.searchParams.get('_r');
    if (url.pathname === '/roster') return json({ roster: this.roster });
    if (url.pathname === '/guard') return json(await this.guard(url.searchParams.get('ip') || '?', url.searchParams.get('fail'), url.searchParams.get('ok')));
    if (url.pathname === '/pin') { const b = await req.json().catch(() => ({})); return json(await this.checkPin(String(b.pseudo || ''), String(b.pin || ''))); }
    if (url.pathname === '/api/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return json({ err: 'websocket attendu' }, 426);
      const pair = new WebSocketPair(); const [client, server] = Object.values(pair);
      this.state.acceptWebSocket(server);
      server.serializeAttachment({ p, r, tid: null, watch: null });
      this.sendLobby(server);
      return new Response(null, { status: 101, webSocket: client });
    }
    let m;
    if ((m = /^\/api\/t\/([\w-]+)\/hands$/.exec(url.pathname))) {
      const T = this.T[m[1]]; if (!T) return json({ err: 'tournoi inconnu' }, 404);
      if (T.status !== 'finished' && !(T.school && T.status !== 'announced')) return json({ err: 'Les mains seront visibles à la fin du tournoi.' }, 403);
      return json({ hands: await this.hands(T, T.status !== 'finished') });
    }
    if ((m = /^\/api\/t\/([\w-]+)\/export$/.exec(url.pathname))) {
      const T = this.T[m[1]]; if (!T) return json({ err: 'tournoi inconnu' }, 404);
      if (T.status !== 'finished') return json({ err: 'Export disponible à la fin du tournoi.' }, 403);
      const txt = winamaxExport(T, await this.hands(T, false), url.searchParams.get('mine') ? p : null);
      return new Response(txt, { headers: { 'content-type': 'text/plain; charset=utf-8', 'content-disposition': `attachment; filename="poker-academy-live-${T.id}.txt"` } });
    }
    if (url.pathname === '/api/ev') return json(this.evInfo(p));
    if ((m = /^\/api\/t\/([\w-]+)\/ics$/.exec(url.pathname))) {
      const T = this.T[m[1]]; if (!T) return json({ err: 'tournoi inconnu' }, 404);
      const d = t => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Etude Viroise//FR', 'BEGIN:VEVENT', 'UID:' + T.id + '@pa-live', 'DTSTAMP:' + d(Date.now()), 'DTSTART:' + d(T.startAt), 'DTEND:' + d(T.startAt + 3 * 3600e3),
        'SUMMARY:' + T.name + ' (Étude Viroise)', 'URL:' + url.origin, 'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:Le tournoi commence dans 15 minutes', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      return new Response(ics, { headers: { 'content-type': 'text/calendar; charset=utf-8', 'content-disposition': `attachment; filename="tournoi-${T.id}.ics"` } });
    }
    return json({ err: 'inconnu' }, 404);
  }

  /* Étude Viroise : prochains tournois, classement (même barème que le championnat du club, sans prime), derniers résultats.
     Comptent : les tournois terminés, ni « école », ni retirés du classement ; seuls les joueurs du club sont classés (pas les adversaires simulés). */
  evRanked(T) { return T.status === 'finished' && !T.school && T.ranked !== false && T.run && Array.isArray(T.run.places); }
  evRows(T) {
    const hum = T.run.places.filter(x => !x.bot).sort((a, b) => a.place - b.place), n = hum.length;
    return hum.map((x, i) => { const place = i + 1, pod = place === 1 ? 5 : place === 2 ? 3 : place === 3 ? 1 : 0; return { name: x.name, place, pts: n - place + 1 + pod }; });
  }
  evInfo(me) {
    const now = Date.now(), all = Object.values(this.T);
    const next = all.filter(T => ['announced', 'running', 'paused'].includes(T.status) && !T.school).sort((a, b) => a.startAt - b.startAt)
      .map(T => ({ id: T.id, name: T.name, startAt: T.startAt, status: T.status, nReg: (T.reg || []).length, reg: T.reg || [], mine: (T.reg || []).includes(me), stack: T.stack, levelMin: T.levelMin }));
    const done = all.filter(T => this.evRanked(T)).sort((a, b) => b.startAt - a.startAt), years = {};
    const recent = done.map(T => { const rows = this.evRows(T), meRow = rows.find(r => r.name === me); return { id: T.id, name: T.name, date: new Date(T.startAt).toISOString().slice(0, 10), n: rows.length, podium: rows.slice(0, 3), me: meRow || null }; });
    done.forEach(T => {
      const y = new Date(T.startAt).toISOString().slice(0, 4), Y = years[y] || (years[y] = {});
      this.evRows(T).forEach(r => { const o = Y[r.name] || (Y[r.name] = { name: r.name, pts: 0, n: 0, wins: 0, pod: 0, best: 99 }); o.pts += r.pts; o.n++; if (r.place === 1) o.wins++; if (r.place <= 3) o.pod++; o.best = Math.min(o.best, r.place); });
    });
    const classement = {};
    Object.keys(years).forEach(y => { classement[y] = Object.values(years[y]).sort((a, b) => b.pts - a.pts || b.wins - a.wins || a.best - b.best || a.name.localeCompare(b.name)); });
    const unranked = all.filter(T => T.status === 'finished' && !T.school && T.ranked === false).map(T => ({ id: T.id, name: T.name, date: new Date(T.startAt).toISOString().slice(0, 10) }));
    return { me, now, next, recent, classement, unranked };
  }

  async hands(T, onlyFinishedTables) {
    const list = await this.st.list({ prefix: 'h:' + T.id + ':' });
    return [...list.values()];
  }

  /* ---------- messages des joueurs ---------- */
  async webSocketMessage(ws, raw) {
    let msg; try { msg = JSON.parse(raw); } catch (e) { return; }
    const a = ws.deserializeAttachment() || {}, me = a.p, admin = a.r === 'admin', now = Date.now();
    const T = msg.tid ? this.T[msg.tid] : null;
    const err = e => ws.send(JSON.stringify({ t: 'err', msg: e }));
    try {
      switch (msg.t) {
        case 'ping': ws.send('{"t":"pong"}'); return;
        case 'lobby': a.tid = null; a.watch = null; ws.serializeAttachment(a); this.sendLobby(ws); return;
        case 'archives': {
          const list = Object.values(this.T).filter(X => X.status === 'finished' || X.status === 'cancelled').sort((x, y) => (y.run && y.run.startedAt || y.startAt) - (x.run && x.run.startedAt || x.startAt)).map(X => ({
            id: X.id, name: X.name, startAt: X.run && X.run.startedAt || X.startAt, status: X.status, hands: X.handsStored || (X.run ? X.run.handCount : 0) || 0,
            n: X.run ? Object.values(X.run.players).filter(P => !P.bot).length : 0, bots: X.run ? Object.values(X.run.players).filter(P => P.bot).length : 0,
            winner: X.run && X.status === 'finished' ? (X.run.places.find(x => x.place === 1) || {}).name : null, levelMin: X.levelMin, stack: X.stack }));
          ws.send(JSON.stringify({ t: 'archives', list })); return;
        }
        case 'open': { if (!T) return err('Tournoi introuvable.'); a.tid = T.id; a.watch = msg.table || null; ws.serializeAttachment(a); this.sendChatLog(ws, 't:' + T.id); const Pb = T.run && this.playerByName(T, me); if (Pb && Pb.away && Pb.stack > 0) { Pb.away = false; Pb.reserve = Math.max(Pb.reserve, 20); break; } this.sendTour(ws); return; } // retour après une coupure : il n'est plus absent
        case 'reg': { if (!T) return err('Tournoi introuvable.'); const e = this.register(T, me, now); if (e) return err(e); break; }
        case 'unreg': { if (!T) return err('Tournoi introuvable.'); if (T.status !== 'announced') return err('Le tournoi a commencé.'); T.reg = T.reg.filter(x => x !== me); break; }
        case 'act': { if (!T || !T.run) return; const e = this.humanAct(T, me, msg.type, msg.amount, now); if (e) return err(e); break; }
        case 'back': { if (!T || !T.run) return; const P = this.playerByName(T, me); if (P) { P.away = false; P.reserve = Math.max(P.reserve, 20); } break; }
        case 'away': { if (!T || !T.run) return; const P = this.playerByName(T, me); if (P) P.away = true; break; }
        case 'chat': {
          const ch = String(msg.ch || 'lobby'), text = String(msg.text || '').trim().slice(0, 300); if (!text) return;
          if (ch !== 'lobby' && !/^t:[\w-]+(:\d+)?$/.test(ch)) return;
          const tid = ch.split(':')[1]; if (tid && this.T[tid] && (this.T[tid].muted || []).includes(me)) return err('L’organisateur a coupé ton chat.');
          await this.addChat(ch, { who: me, text, at: now, admin }); return;
        }
        // organisateur
        case 'create': case 'edit': {
          if (!admin) return err('Réservé à l’organisateur.');
          const d = msg.data || {}; let X = msg.t === 'edit' ? T : null;
          if (msg.t === 'edit' && (!X || X.status !== 'announced')) return err('Ce tournoi ne se modifie plus.');
          if (!X) { const id = String(Date.now()).slice(-8); X = { id, reg: [], status: 'announced', createdAt: now, muted: [] }; this.T[id] = X; await this.st.put('tours', Object.keys(this.T)); }
          this._last = X;
          X.name = String(d.name || 'Étude Viroise').slice(0, 60);
          X.ranked = d.ranked !== false && d.ranked !== 'false';
          X.startAt = +d.startAt || now + 3600e3;
          X.levelMin = Math.max(1, Math.min(60, Math.round(+d.levelMin) || 7));
          X.stack = Math.max(500, Math.min(1000000, Math.round(+d.stack) || 20000));
          X.struct = parseStruct(d.struct) || WED.map(x => [x[0], x[1], 0]);
          X.pauseEvery = Math.max(0, +d.pauseEvery || 10); X.pauseMin = Math.max(1, +d.pauseMin || 5);
          X.lateLevels = Math.max(0, d.lateLevels === undefined ? 3 : +d.lateLevels);
          X.fillTo = Math.max(0, Math.min(9, +d.fillTo || 0));
          X.school = !!d.school; X.actSec = Math.max(10, Math.min(60, +d.actSec || 25));
          break;
        }
        case 'rank': { if (!admin || !T) return err('Réservé à l’organisateur.'); T.ranked = !!msg.on; break; }
        case 'cancel': { if (!admin || !T) return err('Réservé à l’organisateur.'); if (T.status === 'announced') T.status = 'cancelled'; break; }
        case 'delete': { if (!admin || !T) return err('Réservé à l’organisateur.'); if (T.status === 'running' || T.status === 'paused') return err('Tournoi en cours.'); delete this.T[T.id]; await this.st.delete('T:' + T.id); await this.st.put('tours', Object.keys(this.T)); const hk = await this.st.list({ prefix: 'h:' + T.id + ':' }); await this.st.delete([...hk.keys()]); this.broadcastLobby(); return; }
        case 'startnow': { if (!admin || !T) return err('Réservé à l’organisateur.'); if (T.status !== 'announced') return; T.startAt = now; this.start(T, now); break; }
        case 'pause': {
          if (!admin || !T || !T.run) return err('Réservé à l’organisateur.');
          const R = T.run;
          if (msg.op === 'later') R.pauseShift++;
          else if (msg.op === 'earlier') { if (this.nextPauseLevel(T) - 1 > R.level) R.pauseShift--; }
          else if (msg.op === 'now') { if (!R.pauseUntil) { R.pauseUntil = now + T.pauseMin * 60e3; R.levelEndsAt += T.pauseMin * 60e3; R.pauseTaken = (R.pauseTaken || 0) + 1; await this.addChat('t:' + T.id, { who: 'Croupier', text: `Pause de ${T.pauseMin} minutes : les mains en cours se terminent.`, at: now, sys: true }); } }
          else if (msg.op === 'resume') { if (R.pauseUntil) { const left = R.pauseUntil - now; R.pauseUntil = 0; if (R.levelEndsAt > now) R.levelEndsAt -= Math.max(0, left); } }
          break;
        }
        case 'mute': { if (!admin || !T) return; T.muted = T.muted || []; if (T.muted.includes(msg.who)) T.muted = T.muted.filter(x => x !== msg.who); else T.muted.push(msg.who); break; }
        case 'pinreset': { if (!admin) return err('Réservé à l’organisateur.'); const P = await this.pins(), n = String(msg.name || '').toUpperCase(); delete P[n]; await this.st.put('pins', P); ws.send(JSON.stringify({ t: 'pins', list: Object.keys(P) })); return; }
        case 'pins': { if (!admin) return err('Réservé à l’organisateur.'); ws.send(JSON.stringify({ t: 'pins', list: Object.keys(await this.pins()) })); return; }
        case 'roster': { if (!admin) return err('Réservé à l’organisateur.'); const seen = new Set(); this.roster = (msg.list || []).map(x => String(x).trim().toUpperCase().slice(0, 30)).filter(x => x && !seen.has(x) && seen.add(x)); await this.st.put('roster', this.roster); this.broadcastLobby(); return; }
        default: return;
      }
    } catch (e) { return err('Erreur : ' + (e && e.message || e)); }
    if (T) await this.save(T); else if (msg.t === 'create' && this._last) await this.save(this._last);
    await this.tick(now);
  }
  async webSocketClose(ws) { try { ws.close(); } catch (e) {} }
  async webSocketError(ws) { try { ws.close(); } catch (e) {} }

  register(T, me, now) {
    if (T.status === 'announced') { if (T.reg.includes(me)) return null; if (T.reg.length >= MAX_PLAYERS) return 'Tournoi complet.'; T.reg.push(me); return null; }
    if ((T.status === 'running' || T.status === 'paused') && T.run && T.run.level < T.lateLevels) {
      if (this.playerByName(T, me)) return 'Déjà inscrit.';
      const humans = Object.values(T.run.players).filter(P => !P.bot).length;
      if (humans >= MAX_PLAYERS) return 'Tournoi complet.';
      T.reg.push(me); this.seatNew(T, this.newPlayer(T, me, false), now);
      this.sysChat(T, `${me} arrive en retard : bienvenue !`, now);
      return null;
    }
    return 'Inscriptions fermées.';
  }

  /* ---------- déroulé du tournoi ---------- */
  newPlayer(T, name, bot, prof) {
    const id = (bot ? 'b' : 'h') + Object.keys(T.run.players).length;
    const P = { id, name, bot, prof: prof || null, stack: T.stack, table: null, seat: -1, place: 0, outLevel: 0, away: false, reserve: RESERVE_S, joinedAt: Date.now() };
    T.run.players[id] = P; return P;
  }
  start(T, now) {
    T.status = 'running';
    T.run = { startedAt: now, level: 0, levelEndsAt: now + T.levelMin * 60e3 * this.f, pauseUntil: 0, pauseShift: 0, players: {}, tables: [], handCount: 0, places: [], dec: {} };
    const humans = T.reg.slice();
    humans.forEach(n => this.newPlayer(T, n, false));
    const nBots = Math.max(0, (T.fillTo || 0) - humans.length);
    const used = new Set(humans);
    const names = BOT_NAMES.filter(x => !used.has(x.toUpperCase())).sort(() => this.rand() - 0.5);
    for (let i = 0; i < nBots; i++) this.newPlayer(T, names[i % names.length], true, MIX[i % MIX.length]);
    const all = Object.values(T.run.players).sort(() => this.rand() - 0.5);
    const nT = all.length > 9 ? 2 : 1;
    for (let k = 0; k < nT; k++) T.run.tables.push({ id: k + 1, seats: Array(9).fill(null), btn: -1, hand: null, nextHandAt: now + 4000, closed: false });
    // places tirées au sort, tables équilibrées
    all.forEach((P, i) => { const tb = T.run.tables[i % nT]; const free = tb.seats.map((x, j) => x ? -1 : j).filter(j => j >= 0); const per = Math.ceil(all.length / nT); const spread = free.filter(j => j % Math.max(1, Math.floor(9 / per)) === 0); const pool = spread.length ? spread : free; const s = pool[Math.floor(this.rand() * pool.length)]; tb.seats[s] = P.id; P.table = tb.id; P.seat = s; });
    T.run.tables.forEach(tb => { const occ = tb.seats.map((x, j) => x ? j : -1).filter(j => j >= 0); tb.btn = occ[Math.floor(this.rand() * occ.length)]; });
    if (all.length < 2) { T.status = 'cancelled'; T.run.endedAt = now; this.sysChat(T, 'Tournoi annulé : il faut au moins 2 joueurs (ou des adversaires simulés).', now); return; }
    this.sysChat(T, `Le tournoi commence : ${all.length} joueurs, ${T.stack.toLocaleString('fr-FR')} jetons chacun. Bonne chance !`, now);
  }
  seatNew(T, P, now) {
    const R = T.run; let open = R.tables.filter(t => !t.closed);
    let best = null; open.forEach(t => { const c = t.seats.filter(Boolean).length; if (c < 9 && (!best || c < best.c)) best = { t, c }; });
    if (!best) { if (R.tables.length >= 2) { const t2 = R.tables.find(t => t.closed); if (t2) { t2.closed = false; t2.seats = Array(9).fill(null); t2.hand = null; t2.nextHandAt = now + 4000; best = { t: t2, c: 0 }; } else return; } else { const t = { id: R.tables.length + 1, seats: Array(9).fill(null), btn: -1, hand: null, nextHandAt: now + 4000, closed: false }; R.tables.push(t); best = { t, c: 0 }; } }
    const free = best.t.seats.map((x, j) => x ? -1 : j).filter(j => j >= 0); const s = free[Math.floor(this.rand() * free.length)];
    best.t.seats[s] = P.id; P.table = best.t.id; P.seat = s; if (best.t.btn < 0) best.t.btn = s;
  }
  playerByName(T, name) { return T.run ? Object.values(T.run.players).find(P => P.name === name && !P.bot) : null; }
  L(T) { const R = T.run, lv = T.struct[Math.min(R.level, T.struct.length - 1)]; return { n: R.level + 1, sb: lv[0], bb: lv[1], ante: lv[2] || 0 }; }
  nextPauseLevel(T) { // la pause vient après ce niveau (1, 2, 3…) ; 0 = pas de pause
    if (!T.pauseEvery) return 0; const R = T.run, taken = R.pauseTaken || 0; return T.pauseEvery * (taken + 1) + R.pauseShift;
  }
  seatsOf(T, tb) { return tb.seats.map(id => id ? T.run.players[id] : null); }
  names(T) { const o = {}; Object.values(T.run.players).forEach(P => { o[P.id] = P.name; }); return o; }

  humanAct(T, me, type, amount, now) {
    const P = this.playerByName(T, me); if (!P) return 'Tu n’es pas à une table.';
    const tb = T.run.tables.find(t => t.id === P.table); const H = tb && tb.hand; if (!H || H.done) return null;
    if (H.toAct !== P.seat) return null; // double clic, ou action déjà jouée automatiquement
    P.away = false;
    const used = Math.max(0, now - (tb.turnAt || now) - T.actSec * 1000); if (used > 0) P.reserve = Math.max(0, P.reserve - used / 1000);
    return this.doAct(T, tb, P.seat, type, amount, now);
  }
  doAct(T, tb, seat, type, amount, now, auto) {
    const e = act(tb.hand, this.seatsOf(T, tb), seat, type, amount, now, auto); if (e) return e;
    this.afterAct(T, tb, now); return null;
  }
  afterAct(T, tb, now) {
    const H = tb.hand;
    if (H.done) { this.endHand(T, tb, now); return; }
    tb.turnAt = now; tb.turnSeat = H.toAct;
    const P = T.run.players[tb.seats[H.toAct]];
    const f = this.f; tb.deadline = P.bot ? now + (900 + Math.floor(this.rand() * 1600)) * f : P.away ? now + 1500 * f : now + (T.actSec * 1000 + P.reserve * 1000) * f;
  }
  endHand(T, tb, now) {
    const H = tb.hand, R = T.run; tb.deadline = 0;
    const rec = handRecord(H, this.seatsOf(T, tb), this.names(T), T);
    rec.level = R.level + 1;
    rec.players.forEach(p => { const Q = R.players[p.id]; p.bot = !!(Q && Q.bot); });
    T.handsStored = (T.handsStored || 0) + 1;
    this.pendingHands = this.pendingHands || []; this.pendingHands.push(['h:' + T.id + ':' + String(H.no).padStart(5, '0'), rec]);
    tb.lastHand = { no: H.no, showAll: !!T.school };
    // le mot de Yo après chaque main : chaque joueur reçoit la main avec ses cartes (celles des autres seulement si montrées)
    try {
      const humans = new Set(rec.players.filter(p => !p.bot).map(p => p.name)); // les joueurs sont reconnus par leur pseudo
      this.state.getWebSockets().forEach(ws => { const a = ws.deserializeAttachment() || {}; if (a.tid !== T.id || !humans.has(a.p)) return;
        const mine = rec.players.find(p => !p.bot && p.name === a.p); if (!mine) return;
        const r2 = Object.assign({}, rec, { deck: undefined, players: rec.players.map(p => p === mine || T.school || (rec.showdown && !rec.folded[p.seat]) ? p : Object.assign({}, p, { cards: ['??', '??'] })) });
        ws.send(JSON.stringify({ t: 'yohand', tid: T.id, me: mine.seat, rec: r2 })); });
    } catch (e) {}
    tb.nextHandAt = now + (H.runout && H.showdown ? 12000 : H.showdown ? 6500 : 3000) * this.f; // tapis : le temps de la mise en scène
    // éliminations (même main : le plus gros tapis de départ finit devant)
    const busted = H.order.filter(s => this.seatsOf(T, tb)[s].stack <= 0).sort((a, b) => H.st0[a] - H.st0[b]);
    let alive = Object.values(R.players).filter(P => P.stack > 0).length + busted.length;
    busted.forEach(s => { const P = R.players[tb.seats[s]]; P.place = alive; P.outLevel = R.level + 1; P.outAt = now; R.places.push({ name: P.name, place: alive, level: R.level + 1, bot: P.bot }); alive--; this.sysChat(T, `${P.name} est éliminé à la ${P.place}e place (niveau ${P.outLevel}).`, now); });
    busted.forEach(s => { tb.seats[s] = null; });
    const left = Object.values(R.players).filter(P => P.stack > 0);
    if (left.length <= 1 && !(R.level < T.lateLevels && T.lateOpenKeep)) {
      if (left.length === 1) { left[0].place = 1; R.places.push({ name: left[0].name, place: 1, level: R.level + 1, bot: left[0].bot }); this.sysChat(T, `🏆 ${left[0].name} gagne le tournoi !`, now); }
      T.status = 'finished'; R.endedAt = now; R.tables.forEach(t => { t.deadline = 0; t.nextHandAt = 0; });
      return;
    }
    this.balance(T, tb, now);
  }
  balance(T, tb, now) {
    const R = T.run, open = R.tables.filter(t => !t.closed); if (open.length < 2) return;
    const cnt = t => t.seats.filter(Boolean).length, total = open.reduce((x, t) => x + cnt(t), 0);
    const other = open.find(t => t !== tb);
    if (total <= 9) { // regroupement à une table
      const ids = tb.seats.filter(Boolean);
      ids.forEach(id => { const free = other.seats.map((x, j) => x ? -1 : j).filter(j => j >= 0); const s = free[Math.floor(this.rand() * free.length)]; other.seats[s] = id; const P = R.players[id]; P.table = other.id; P.seat = s; });
      tb.seats = Array(9).fill(null); tb.closed = true; tb.hand = null; tb.deadline = 0;
      this.sysChat(T, `Table finale : tout le monde passe à la table ${other.id}.`, now); return;
    }
    while (cnt(tb) - cnt(other) >= 2) { // équilibrage : un joueur change de table
      const cands = tb.seats.map((id, j) => id && j !== tb.btn ? j : -1).filter(j => j >= 0); const j = cands[Math.floor(this.rand() * cands.length)];
      const id = tb.seats[j]; tb.seats[j] = null; const free = other.seats.map((x, k) => x ? -1 : k).filter(k => k >= 0); const s = free[Math.floor(this.rand() * free.length)];
      other.seats[s] = id; const P = R.players[id]; P.table = other.id; P.seat = s; this.sysChat(T, `${P.name} change de table : table ${other.id}.`, now);
    }
  }
  startHand(T, tb, now) {
    const R = T.run, seats = this.seatsOf(T, tb);
    if (seats.filter(x => x && x.stack > 0).length < 2) { tb.hand = null; return; }
    let b = tb.btn; for (let k = 1; k <= 9; k++) { const s = (b + k) % 9; if (seats[s] && seats[s].stack > 0) { b = s; break; } } tb.btn = b;
    R.handCount++;
    tb.hand = newHand({ no: R.handCount, tableId: tb.id, seats, btn: b, L: this.L(T), rand: () => this.rand(), now });
    tb.lastHand = null;
    if (tb.hand) { if (tb.hand.done) this.endHand(T, tb, now); else this.afterAct(T, tb, now); }
  }

  // horloge : niveaux, pauses, décisions, mains suivantes
  async tick(now) {
    let changed = new Set();
    for (const T of Object.values(this.T)) {
      if (T.status === 'announced' && now >= T.startAt) { this.start(T, now); changed.add(T); }
      if (!T.run || (T.status !== 'running' && T.status !== 'paused')) continue;
      const R = T.run;
      if (R.pauseUntil && now >= R.pauseUntil) { R.pauseUntil = 0; T.status = 'running'; changed.add(T); this.sysChat(T, 'Fin de la pause : on reprend !', now); }
      if (!R.pauseUntil && now >= R.levelEndsAt) {
        const was = R.level + 1;
        R.level = Math.min(R.level + 1, T.struct.length - 1); R.levelEndsAt = now + T.levelMin * 60e3 * this.f; changed.add(T);
        if (this.nextPauseLevel(T) === was) { R.pauseUntil = now + T.pauseMin * 60e3 * this.f; R.levelEndsAt += T.pauseMin * 60e3 * this.f; R.pauseTaken = (R.pauseTaken || 0) + 1; T.status = 'paused'; this.sysChat(T, `Pause de ${T.pauseMin} minutes après le niveau ${was}.`, now); }
        const L = this.L(T); this.sysChat(T, `Niveau ${L.n} : blindes ${L.sb} / ${L.bb}${L.ante ? ' ante ' + L.ante : ''}.`, now);
        if (R.level === T.lateLevels) this.sysChat(T, 'Fin des inscriptions tardives.', now);
      }
      for (const tb of R.tables) {
        if (tb.closed) continue;
        const H = tb.hand;
        if (H && !H.done && tb.deadline && now >= tb.deadline) {
          const P = R.players[tb.seats[H.toAct]];
          if (P.bot) { const d = botDecide(H, this.seatsOf(T, tb), H.toAct, P.prof, Math.random); if (this.doAct(T, tb, H.toAct, d.type, d.amount, now)) this.doAct(T, tb, H.toAct, 'call', 0, now); }
          else { // temps écoulé : check si possible, sinon se coucher ; le joueur passe absent
            if (!P.away) { P.away = true; P.reserve = 0; this.sysChat(T, `${P.name} n’a pas parlé à temps : il est mis absent.`, now); }
            this.doAct(T, tb, H.toAct, toCall(H, H.toAct, this.seatsOf(T, tb)) > 0 ? 'fold' : 'check', 0, now, true);
          }
          changed.add(T);
        }
        if ((!tb.hand || tb.hand.done) && tb.nextHandAt && now >= tb.nextHandAt && !R.pauseUntil && T.status === 'running') { this.startHand(T, tb, now); changed.add(T); }
      }
    }
    if (this.pendingHands && this.pendingHands.length) { const ph = this.pendingHands; this.pendingHands = []; for (const [k, v] of ph) await this.st.put(k, v); }
    for (const T of changed) await this.save(T);
    // prochain réveil
    let next = Infinity;
    for (const T of Object.values(this.T)) {
      if (T.status === 'announced') next = Math.min(next, T.startAt);
      if (!T.run || (T.status !== 'running' && T.status !== 'paused')) continue;
      const R = T.run; next = Math.min(next, R.pauseUntil || R.levelEndsAt);
      R.tables.forEach(tb => { if (tb.closed) return; if (tb.hand && !tb.hand.done && tb.deadline) next = Math.min(next, tb.deadline); else if (tb.nextHandAt) next = Math.min(next, R.pauseUntil ? R.pauseUntil : tb.nextHandAt); });
    }
    if (next < Infinity) await this.st.setAlarm(Math.max(next, Date.now() + 50));
    if (changed.size) { this.broadcastLobby(); for (const T of changed) this.broadcastTour(T); }
  }
  async alarm() { await this.tick(Date.now()); }
  async guard(ip, fail, ok) {
    const k = 'g:' + ip, now = Date.now(); let g = (await this.st.get(k)) || { n: 0, since: now, until: 0 };
    if (g.until > now) return { wait: g.until - now };
    if (ok) { await this.st.delete(k); return {}; }
    if (now - g.since > 10 * 60e3) g = { n: 0, since: now, until: 0 };
    if (fail) { g.n++; if (g.n >= 10) { g.until = now + 10 * 60e3; g.n = 0; g.since = now; } await this.st.put(k, g); }
    return {};
  }
  async pins() { if (!this.PIN) this.PIN = (await this.st.get('pins')) || {}; return this.PIN; }
  async checkPin(pseudo, pin) {
    const P = await this.pins(), cur = P[pseudo];
    if (!cur) {
      if (!/^\d{4,8}$/.test(pin)) return { need: 'Première connexion : choisis ton code perso (4 chiffres ou plus). Il protège ton pseudo : personne d’autre ne pourra entrer à ta place.', first: true };
      const salt = crypto.randomUUID(); P[pseudo] = { salt, h: await sha(salt + '|' + pin), at: Date.now() }; await this.st.put('pins', P); return { ok: true, created: true };
    }
    if (!pin) return { need: 'Tape aussi ton code perso.' };
    return same(await sha(cur.salt + '|' + pin), cur.h) ? { ok: true } : { ok: false, err: 'Code perso incorrect. Oublié ? Demande à l’organisateur de le remettre à zéro.' };
  }
  async save(T) { await this.st.put('T:' + T.id, T); this.broadcastTour(T); this.broadcastLobby(); }

  /* ---------- chat ---------- */
  async loadChat(ch) { if (!this.chat[ch]) this.chat[ch] = (await this.st.get('chat:' + ch)) || []; return this.chat[ch]; }
  async addChat(ch, m) {
    const L = await this.loadChat(ch); L.push(m); if (L.length > CHAT_KEEP) L.splice(0, L.length - CHAT_KEEP);
    await this.st.put('chat:' + ch, L);
    const s = JSON.stringify({ t: 'chat', ch, msg: m });
    this.state.getWebSockets().forEach(ws => { const a = ws.deserializeAttachment() || {}; if (ch === 'lobby' || (a.tid && ch.startsWith('t:' + a.tid))) { try { ws.send(s); } catch (e) {} } });
  }
  sysChat(T, text, now) { this.addChat('t:' + T.id, { who: 'Croupier', text, at: now, sys: true }); }
  async sendChatLog(ws, ch) { const L = await this.loadChat(ch); ws.send(JSON.stringify({ t: 'chatlog', ch, msgs: L.slice(-120) })); }

  /* ---------- vues envoyées aux joueurs ---------- */
  lobbyView(a) {
    const act = T => T.status === 'announced' || T.status === 'running' || T.status === 'paused', all = Object.values(this.T);
    const tours = all.filter(act).sort((x, y) => x.startAt - y.startAt).concat(all.filter(T => !act(T)).sort((x, y) => (y.run && y.run.startedAt || y.startAt) - (x.run && x.run.startedAt || x.startAt)).slice(0, 15)).map(T => ({
      id: T.id, name: T.name, startAt: T.startAt, status: T.status, levelMin: T.levelMin, stack: T.stack, reg: T.reg, school: T.school, ranked: T.ranked !== false, fillTo: T.fillTo, actSec: T.actSec,
      lateLevels: T.lateLevels, pauseEvery: T.pauseEvery, pauseMin: T.pauseMin, struct: T.struct, level: T.run ? T.run.level + 1 : 0,
      lateOpen: !!(T.run && T.run.level < T.lateLevels && (T.status === 'running' || T.status === 'paused')),
      left: T.run ? Object.values(T.run.players).filter(P => P.stack > 0).length : 0, winner: T.run && T.status === 'finished' ? (T.run.places.find(x => x.place === 1) || {}).name : null }));
    return { t: 'lobby', me: a.p, role: a.r, roster: this.roster, tours, nPast: all.filter(T => !act(T)).length, now: Date.now() };
  }
  sendLobby(ws) { const a = ws.deserializeAttachment() || {}; try { ws.send(JSON.stringify(this.lobbyView(a))); this.sendChatLog(ws, 'lobby'); } catch (e) {} }
  broadcastLobby() { this.state.getWebSockets().forEach(ws => { const a = ws.deserializeAttachment() || {}; try { ws.send(JSON.stringify(this.lobbyView(a))); } catch (e) {} }); }
  tourView(T, a) {
    const R = T.run, me = a.p, now = Date.now();
    const v = { t: 'tour', id: T.id, name: T.name, status: T.status, startAt: T.startAt, school: T.school, levelMin: T.levelMin, stack: T.stack, reg: T.reg, actSec: T.actSec, muted: T.muted || [], admin: a.r === 'admin', now };
    if (!R) return v;
    const L = this.L(T), nx = T.struct[Math.min(R.level + 1, T.struct.length - 1)];
    Object.assign(v, { level: L, next: { sb: nx[0], bb: nx[1], ante: nx[2] || 0 }, levelEndsAt: R.levelEndsAt, pauseUntil: R.pauseUntil, pauseAfter: this.nextPauseLevel(T), lateOpen: R.level < T.lateLevels, lateLevels: T.lateLevels,
      places: R.places.slice().sort((x, y) => x.place - y.place), handCount: R.handCount });
    const players = Object.values(R.players);
    v.players = players.map(P => ({ name: P.name, stack: P.stack, table: P.table, bot: P.bot, away: P.away, place: P.place, outLevel: P.outLevel })).sort((x, y) => (y.stack - x.stack) || (x.place - y.place));
    const avg = players.filter(P => P.stack > 0); v.avg = avg.length ? Math.round(avg.reduce((s, P) => s + P.stack, 0) / avg.length) : 0;
    const P = this.playerByName(T, me);
    v.me = P ? { name: P.name, stack: P.stack, table: P.table, seat: P.seat, out: P.stack <= 0 && P.place > 0, place: P.place, away: P.away, reserve: Math.round(P.reserve) } : null;
    const tid = P && P.stack > 0 ? P.table : (a.watch || (R.tables.find(t => !t.closed) || {}).id);
    v.tables = R.tables.filter(t => !t.closed).map(t => ({ id: t.id, n: t.seats.filter(Boolean).length }));
    const tb = R.tables.find(t => t.id === tid && !t.closed) || R.tables.find(t => !t.closed);
    if (tb) {
      const seats = this.seatsOf(T, tb), mySeat = P && P.table === tb.id && P.stack > 0 ? P.seat : -1;
      const H = tb.hand, showAll = !!(H && H.done && T.school);
      v.table = { id: tb.id, btn: tb.btn, mySeat, seats: seats.map(x => x ? { name: x.name, stack: x.stack, bot: x.bot, away: x.away } : null),
        hand: handView(H, seats, mySeat, showAll), deadline: H && !H.done ? tb.deadline : 0, turnAt: tb.turnAt || 0, actMs: T.actSec * 1000, nextHandAt: tb.nextHandAt };
    }
    return v;
  }
  async sendTour(ws) { const a = ws.deserializeAttachment() || {}; const T = a.tid && this.T[a.tid]; if (!T) return; try { ws.send(JSON.stringify(this.tourView(T, a))); } catch (e) {} }
  broadcastTour(T) { this.state.getWebSockets().forEach(ws => { const a = ws.deserializeAttachment() || {}; if (a.tid === T.id) { try { ws.send(JSON.stringify(this.tourView(T, a))); } catch (e) {} } }); }
}

// structure tapée par l'organisateur : une ligne par niveau, « 100/200 » ou « 100/200/25 » (ante)
function parseStruct(txt) {
  if (Array.isArray(txt)) return txt.length ? txt.map(x => [+x[0], +x[1], +x[2] || 0]) : null;
  if (!txt) return null;
  const L = String(txt).split(/\n/).map(l => l.trim()).filter(Boolean).map(l => l.split(/[\/\s]+/).map(Number)).filter(a => a[0] > 0 && a[1] >= a[0]).map(a => [a[0], a[1], a[2] || 0]);
  return L.length ? L : null;
}
