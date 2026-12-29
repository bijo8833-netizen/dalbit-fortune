/*
 * 달빛운세 — 사람 목소리 읽기 중간 서버 (Cloudflare Worker)
 * 사이트가 보낸 글을 음성 서비스로 보내 MP3를 받아 돌려줍니다.
 * 비밀 키는 이 코드에 적지 않고, Cloudflare의 "변수 및 비밀(Variables and Secrets)"에 넣습니다.
 *
 * 넣어야 할 값
 *   GOOGLE_TTS_KEY   (비밀)  구글 클라우드 Text-to-Speech API 키
 *   ALLOWED_ORIGINS  (일반)  내 사이트 주소. 여러 개면 쉼표로. 예: https://dalbit.kr,https://www.dalbit.kr
 *   VOICE            (일반, 선택)  기본 ko-KR-Chirp3-HD-Aoede (차분한 여성)
 *   PROVIDER         (일반, 선택)  google(기본) 또는 elevenlabs
 *   ELEVEN_API_KEY / ELEVEN_VOICE_ID  (PROVIDER=elevenlabs 일 때만)
 */
const MAX_CHARS = 600;          // 한 번에 읽을 수 있는 글자 수 (사이트가 문장 단위로 나눠 보냄)
const CACHE_DAYS = 30;          // 같은 글은 30일 동안 다시 돈 내지 않고 저장본 사용

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const okOrigin = allowed.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': okOrigin ? origin : (allowed[0] || ''),
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return json({ error: '사용할 수 없는 방식이에요' }, 405, cors);
    if (!okOrigin) return json({ error: '허용되지 않은 사이트예요' }, 403, cors);

    let text = '';
    try { text = String((await request.json()).text || '').trim(); } catch (e) {}
    if (!text) return json({ error: '읽을 글이 없어요' }, 400, cors);
    if (text.length > MAX_CHARS) return json({ error: '글이 너무 길어요' }, 413, cors);

    const provider = (env.PROVIDER || 'google').toLowerCase();
    const voice = provider === 'elevenlabs' ? (env.ELEVEN_VOICE_ID || '') : (env.VOICE || 'ko-KR-Chirp3-HD-Aoede');

    // 저장본 확인 (같은 글·같은 목소리면 저장본으로 응답 → 사용료 절약)
    const key = await sha256(provider + '|' + voice + '|' + text);
    const cacheKey = new Request('https://tts-cache.dalbit/' + key);
    const cache = caches.default;
    const hit = await cache.match(cacheKey);
    if (hit) return withHeaders(hit, cors, 'HIT');

    let audio;
    try {
      audio = provider === 'elevenlabs' ? await eleven(text, env) : await google(text, voice, env);
    } catch (e) {
      return json({ error: '음성 서비스 연결에 실패했어요', detail: String(e.message || e).slice(0, 200) }, 502, cors);
    }
    const res = new Response(audio, {
      headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=' + CACHE_DAYS * 86400 },
    });
    ctx.waitUntil(cache.put(cacheKey, res.clone()));
    return withHeaders(res, cors, 'MISS');
  },
};

async function google(text, voice, env) {
  if (!env.GOOGLE_TTS_KEY) throw new Error('GOOGLE_TTS_KEY 가 비어 있어요');
  const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize?key=' + encodeURIComponent(env.GOOGLE_TTS_KEY), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      input: { text },
      voice: { languageCode: 'ko-KR', name: voice },
      audioConfig: { audioEncoding: 'MP3' },
    }),
  });
  if (!r.ok) throw new Error('google ' + r.status + ' ' + (await r.text()).slice(0, 150));
  const b64 = (await r.json()).audioContent;
  const bin = atob(b64), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u;
}

async function eleven(text, env) {
  if (!env.ELEVEN_API_KEY || !env.ELEVEN_VOICE_ID) throw new Error('ELEVEN_API_KEY / ELEVEN_VOICE_ID 가 비어 있어요');
  const r = await fetch('https://api.elevenlabs.io/v1/text-to-speech/' + encodeURIComponent(env.ELEVEN_VOICE_ID) + '?output_format=mp3_44100_64', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'xi-api-key': env.ELEVEN_API_KEY },
    body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.55, similarity_boost: 0.75 } }),
  });
  if (!r.ok) throw new Error('elevenlabs ' + r.status + ' ' + (await r.text()).slice(0, 150));
  return new Uint8Array(await r.arrayBuffer());
}

async function sha256(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function json(o, status, cors) {
  return new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } });
}
function withHeaders(res, cors, state) {
  const h = new Headers(res.headers);
  for (const [k, v] of Object.entries(cors)) h.set(k, v);
  h.set('X-Dalbit-Cache', state);
  return new Response(res.body, { status: res.status, headers: h });
}
