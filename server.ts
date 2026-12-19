import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

// Dedicated audio client on v1beta as required by Gemini 3.8 TTS models
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ALLOWED_VOICES = ['Puck', 'Kore', 'Zephyr', 'Charon', 'Fenrir'] as const;
const ALLOWED_VOICE_SET = new Set<string>(ALLOWED_VOICES);

const BCP47_MAP: Record<string, string> = {
  en: 'en-US',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  pt: 'pt-BR',
  it: 'it-IT',
  nl: 'nl-NL',
  sv: 'sv-SE',
  pl: 'pl-PL',
  tr: 'tr-TR',
  ru: 'ru-RU',
  uk: 'uk-UA',
  ar: 'ar-SA',
  he: 'he-IL',
  hi: 'hi-IN',
  zh: 'zh-CN',
  ja: 'ja-JP',
  ko: 'ko-KR',
  id: 'id-ID',
  vi: 'vi-VN',
};

const STYLE_PROMPTS: Record<string, string> = {
  friendly: 'Warm, gentle, friendly children’s mascot speaking clearly and calmly',
  little: 'Playful, sweet, slightly higher-pitched little space rock friend for kids',
  calm: 'Very calm, slow, soothing storyteller with a soft reassuring tone',
  bedtime: 'Quiet, dreamy, comforting bedtime narrator speaking slowly and softly',
  robot: 'Friendly, crisp, warm little space-bot companion speaking playfully and clearly',
  bright: 'Cheerful, curious, sunny kids explorer full of gentle wonder',
  wise: 'Thoughtful, warm, patient astronomer sharing neat space facts with children',
  cheerful: 'Upbeat, kind, encouraging best friend cheering on a child’s routine',
};

// Bounded in-memory WAV cache (240 items) + in-flight request deduplication
const ttsCache = new Map<string, string>();
const inFlight = new Map<string, Promise<{ audioBase64: string; mimeType: string; usedVoice: string }>>();
const MAX_CACHE_ITEMS = 240;

function setCachedTts(key: string, base64Wav: string) {
  if (ttsCache.size >= MAX_CACHE_ITEMS) {
    const oldest = ttsCache.keys().next().value;
    if (oldest) ttsCache.delete(oldest);
  }
  ttsCache.set(key, base64Wav);
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function isRateLimitErr(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /429|rate limit|resource_exhausted|quota/i.test(msg);
}

async function synthesizeWithFallback(
  text: string,
  bcp47: string,
  requestedVoice: string,
  stylePrompt: string
): Promise<{ audioBase64: string; mimeType: string; usedVoice: string }> {
  // Try requested voice first (with 1 polite retry on transient 429)
  const attempts: { voice: string; includeLang: boolean }[] = [
    { voice: requestedVoice, includeLang: true },
    { voice: requestedVoice, includeLang: false },
  ];
  const backupVoice = requestedVoice === 'Kore' ? 'Puck' : 'Kore';
  attempts.push({ voice: backupVoice, includeLang: true });

  let lastErr: unknown = null;
  for (let i = 0; i < attempts.length; i++) {
    const a = attempts[i];
    try {
      const speechConfig: { voice: string; language?: string } = { voice: a.voice };
      if (a.includeLang) speechConfig.language = bcp47;

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style: stylePrompt,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [speechConfig],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (audio?.data) {
        return {
          audioBase64: audio.data,
          mimeType: audio.mime_type || 'audio/wav',
          usedVoice: a.voice,
        };
      }
      lastErr = new Error('No audio returned');
    } catch (err) {
      lastErr = err;
      if (isRateLimitErr(err)) {
        // Short backoff before retry if temporarily throttled
        if (i === 0) {
          await sleep(1100);
          continue;
        }
        throw err;
      }
    }
  }
  throw lastErr || new Error('Speech generation failed');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/tts/status', (_req, res) => {
    res.json({
      available: Boolean(process.env.GEMINI_API_KEY),
      voices: [...ALLOWED_VOICES],
      languages: Object.keys(BCP47_MAP),
    });
  });

  app.post('/api/tts', async (req, res) => {
    const { text, langCode, voice, style } = req.body ?? {};
    if (typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ error: 'Text is required' });
      return;
    }

    const cleanText = text.trim().slice(0, 420);
    const safeLang = typeof langCode === 'string' && BCP47_MAP[langCode] ? langCode : 'en';
    const bcp47 = BCP47_MAP[safeLang];
    const safeVoice = typeof voice === 'string' && ALLOWED_VOICE_SET.has(voice) ? voice : 'Puck';
    const safeStyleKey = typeof style === 'string' && STYLE_PROMPTS[style] ? style : 'friendly';
    const stylePrompt = STYLE_PROMPTS[safeStyleKey];

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'TTS service not configured' });
      return;
    }

    const cacheKey = `${bcp47}|${safeVoice}|${safeStyleKey}|${cleanText}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({
        audioBase64: cached,
        mimeType: 'audio/wav',
        usedVoice: safeVoice,
        cached: true,
      });
      return;
    }

    let pending = inFlight.get(cacheKey);
    if (!pending) {
      pending = synthesizeWithFallback(cleanText, bcp47, safeVoice, stylePrompt);
      inFlight.set(cacheKey, pending);
      pending.finally(() => {
        if (inFlight.get(cacheKey) === pending) inFlight.delete(cacheKey);
      });
    }

    try {
      const result = await pending;
      setCachedTts(cacheKey, result.audioBase64);
      res.json({
        audioBase64: result.audioBase64,
        mimeType: result.mimeType,
        usedVoice: result.usedVoice,
        cached: false,
      });
    } catch (err) {
      const rateLimited = isRateLimitErr(err);
      const msg = err instanceof Error ? err.message : 'TTS generation failed';
      console.error('[api/tts]', msg);
      res.status(rateLimited ? 429 : 502).json({
        error: rateLimited ? 'Busy right now — retrying shortly' : 'Speech generation failed',
        rateLimited,
      });
    }
  });

  const httpServer = http.createServer(app);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Starlight Routine server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
