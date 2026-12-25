// Iris voice transcription backend.
// iOS Safari has no reliable SpeechRecognition, so the widget records audio
// (MediaRecorder) and posts it here; Whisper extracts the text.
// Key order: GROQ_API_KEY -> OPENAI_API_KEY -> existing Iris voice service.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const IRIS_VOICE_URL = process.env.IRIS_VOICE_URL ||
  'https://shukran-iris-rafi-khans-projects-7e439455.vercel.app/api/iris/voice';
const MAX_BYTES = 8 * 1024 * 1024;

const J = (o, st = 200) => Response.json(o, { status: st, headers: { 'cache-control': 'no-store' } });
const extFor = (mime) =>
  mime.includes('mp4') || mime.includes('m4a') ? 'm4a' :
  mime.includes('mpeg') || mime.includes('mp3') ? 'mp3' :
  mime.includes('wav') ? 'wav' :
  mime.includes('ogg') ? 'ogg' : 'webm';

async function whisper(url, key, model, buf, mime, lang) {
  const form = new FormData();
  form.append('file', new Blob([buf], { type: mime }), `voice.${extFor(mime)}`);
  form.append('model', model);
  if (lang) form.append('language', lang);
  form.append('prompt', 'ক্লাসি শাড়ি ওয়ার্ল্ড। ৪০০০ টাকার মধ্যে সেরা পার্টি শাড়ি স্ত্রীর জন্য। শাড়ি, কাতান গাদোয়াল, খাদ্দি, বুটিক পার্টি, বাজেট, টাকা, অর্ডার, ক্যাশ অন ডেলিভারি, পাইকারি, মিরপুর।');
  form.append('temperature', '0');
  const r = await fetch(url, {
    method: 'POST',
    headers: { authorization: `Bearer ${key}` },
    body: form,
    signal: AbortSignal.timeout(45000),
  });
  if (!r.ok) throw new Error(`whisper ${r.status}`);
  const d = await r.json();
  return (d.text || '').trim();
}

export async function POST(req) {
  try {
    const mime = (req.headers.get('content-type') || 'audio/webm').split(';')[0].trim();
    if (!mime.startsWith('audio/') && mime !== 'application/octet-stream')
      return J({ error: 'audio_required' }, 400);
    const buf = Buffer.from(await req.arrayBuffer());
    if (!buf.length) return J({ error: 'empty_audio' }, 400);
    if (buf.length > MAX_BYTES) return J({ error: 'audio_too_large' }, 413);
    // Customers speak Bangla even when the site UI is English — always hint bn
    // so Whisper returns Bangla script instead of garbled English.
    const lang = 'bn';

    let text = null;
    if (process.env.GROQ_API_KEY) {
      text = await whisper('https://api.groq.com/openai/v1/audio/transcriptions',
        process.env.GROQ_API_KEY, 'whisper-large-v3-turbo', buf, mime, lang);
    } else if (process.env.OPENAI_API_KEY) {
      text = await whisper('https://api.openai.com/v1/audio/transcriptions',
        process.env.OPENAI_API_KEY, 'whisper-1', buf, mime, lang);
    } else {
      // No key on this project yet — reuse the live Iris voice service (Groq Whisper).
      const r = await fetch(IRIS_VOICE_URL, {
        method: 'POST',
        headers: { 'content-type': mime, 'x-iris-lang': 'bn' },
        body: buf,
        signal: AbortSignal.timeout(45000),
      });
      if (!r.ok) return J({ error: 'transcription_unavailable' }, 503);
      text = ((await r.json()).text || '').trim();
    }
    if (!text) return J({ error: 'no_speech_detected' }, 422);
    return J({ text });
  } catch (e) {
    return J({ error: 'transcription_failed' }, 502);
  }
}
