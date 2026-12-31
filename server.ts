import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { cosineSimilarity } from './src/lib/poe2Math.ts';
import { SEARCH_CORPUS } from './src/data/poe2Data.ts';

const app = express();
const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '25mb' }));

// Shared Gemini clients (server-side only, never exposed to browser)
const getApiKey = (): string => process.env.GEMINI_API_KEY || '';

const getAi = () =>
  new GoogleGenAI({
    apiKey: getApiKey(),
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

const getAudioAi = () =>
  new GoogleGenAI({
    apiKey: getApiKey(),
    apiVersion: 'v1beta',
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

const getDecisionsAi = () =>
  new GoogleGenAI({
    apiKey: getApiKey(),
    apiVersion: 'v1beta',
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

function formatUpstreamError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (!getApiKey()) {
    return {
      status: 503,
      message: 'Brak skonfigurowanego klucza GEMINI_API_KEY na serwerze. Ustaw go w panelu Settings > Secrets.',
    };
  }
  if (/429|RESOURCE_EXHAUSTED|quota/i.test(raw)) {
    return {
      status: 429,
      message: 'Przekroczono limit zapytań lub model wymaga wyższego planu w Settings > Secrets.',
    };
  }
  if (/403|PERMISSION_DENIED|API_KEY_INVALID/i.test(raw)) {
    return {
      status: 403,
      message: 'Klucz API został odrzucony. Sprawdź ustawienia w Settings > Secrets.',
    };
  }
  if (/404|NOT_FOUND/i.test(raw)) {
    return { status: 404, message: `Model niedostępny dla tego konta lub endpointu: ${raw}` };
  }
  return { status: 500, message: raw || 'Wystąpił błąd po stronie serwera AI.' };
}

function sendError(res: Response, err: unknown) {
  const { status, message } = formatUpstreamError(err);
  res.status(status).json({ error: message });
}

function requireKey(res: Response): boolean {
  if (!getApiKey()) {
    res.status(503).json({
      error: 'Brak skonfigurowanego klucza GEMINI_API_KEY na serwerze. Ustaw go w Settings > Secrets.',
    });
    return false;
  }
  return true;
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, hasGeminiKey: Boolean(getApiKey()) });
});

// 1. Multi-turn Polish PoE2 Coach Chat (gemini-helium)
const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().min(1).max(4000),
      })
    )
    .min(1)
    .max(24),
  route: z.enum(['lightning', 'cold', 'fire']).default('lightning'),
  level: z.number().int().min(1).max(100).default(14),
  thinkingMode: z.boolean().default(false),
});

app.post('/api/ai/chat', async (req: Request, res: Response) => {
  if (!requireKey(res)) return;
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Nieprawidłowe dane czatu.' });
    return;
  }
  try {
    const { messages, route, level, thinkingMode } = parsed.data;
    const systemInstruction = `Jesteś doświadczonym trenerem i analitykiem buildów Path of Exile 2 (PoE2 1.0 / 1.0.1) specjalizującym się w klasie Czarodziejka (Sorceress / Stormweaver).
Odpowiadasz zawsze po polsku, zachowując oryginalne angielskie nazwy umiejętności, klejnotów, węzłów pasywnych i przedmiotów (np. Spark, Orb of Storms, Ember Fusillade, Frost Bomb, Flame Wall, Chaos Inoculation).
Aktualny kontekst gracza: kierunek = ${route}, poziom = ${level}.
Udzielaj konkretnych, zwięzłych, uczciwych wskazówek bez wymyślania nieistniejących mechanik.`;

    const inputHistory = messages.map((m) =>
      m.role === 'user'
        ? { type: 'user_input' as const, content: [{ type: 'text' as const, text: m.content }] }
        : { type: 'model_output' as const, content: [{ type: 'text' as const, text: m.content }] }
    );

    const interaction = await getAi().interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: inputHistory,
      generation_config: {
        thinking_level: thinkingMode ? 'high' : 'low',
      },
      store: false,
    });

    res.json({
      reply: interaction.output_text || 'Nie udało się wygenerować odpowiedzi.',
    });
  } catch (err) {
    sendError(res, err);
  }
});

// 2. Live Web & Patch Search Grounding (gemini-helium + google_search)
const searchMetaSchema = z.object({
  query: z.string().min(3).max(400),
});

app.post('/api/ai/search-meta', async (req: Request, res: Response) => {
  if (!requireKey(res)) return;
  const parsed = searchMetaSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Wpisz pytanie (minimum 3 znaki).' });
    return;
  }
  try {
    const interaction = await getAi().interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'Wyszukaj aktualne informacje o Path of Exile 2 (buildy Sorceress/Stormweaver, zmiany patcha, poradniki Mobalytics/ARPGDB/PoE2DB/YouTube). Odpowiedz zwięźle po polsku z konkretnymi punktami.',
      input: parsed.data.query,
      tools: [{ type: 'google_search' }],
      store: false,
    });

    const sources: Array<{ url: string; title?: string }> = [];
    const seen = new Set<string>();
    for (const step of interaction.steps ?? []) {
      if (step.type === 'model_output') {
        for (const block of step.content ?? []) {
          if (block.type === 'text') {
            for (const ann of block.annotations ?? []) {
              if (ann.type === 'url_citation' && ann.url && !seen.has(ann.url)) {
                seen.add(ann.url);
                sources.push({ url: ann.url, title: ann.title });
              }
            }
          }
        }
      }
    }

    res.json({
      answer: interaction.output_text || 'Brak wyników z wyszukiwarki.',
      sources,
    });
  } catch (err) {
    sendError(res, err);
  }
});

// 3. Multimodal Media & Document Analysis (gemini-helium)
const mediaSchema = z.object({
  mimeType: z.string().min(3).max(120),
  dataBase64: z.string().min(10).max(24_000_000),
  fileName: z.string().min(1).max(180),
  prompt: z.string().min(1).max(1500),
});

app.post('/api/ai/analyze-media', async (req: Request, res: Response) => {
  if (!requireKey(res)) return;
  const parsed = mediaSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Nieprawidłowy plik lub opis.' });
    return;
  }
  try {
    const { mimeType, dataBase64, fileName, prompt } = parsed.data;
    const lowerName = fileName.toLowerCase();
    const allowedText =
      mimeType.startsWith('text/') ||
      mimeType === 'application/json' ||
      lowerName.endsWith('.html') ||
      lowerName.endsWith('.md') ||
      lowerName.endsWith('.txt');

    let block:
      | { type: 'image'; mime_type: string; data: string }
      | { type: 'video'; mime_type: string; data: string }
      | { type: 'document'; mime_type: string; data: string }
      | { type: 'text'; text: string };

    if (mimeType.startsWith('image/')) {
      block = { type: 'image', mime_type: mimeType, data: dataBase64 };
    } else if (mimeType.startsWith('video/')) {
      block = { type: 'video', mime_type: mimeType, data: dataBase64 };
    } else if (allowedText) {
      const decoded = Buffer.from(dataBase64, 'base64').toString('utf-8').slice(0, 60000);
      block = { type: 'text', text: `Zawartość pliku "${fileName}":\n${decoded}` };
    } else {
      block = { type: 'document', mime_type: mimeType, data: dataBase64 };
    }

    const interaction = await getAi().interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'Analizujesz pliki, zrzuty ekranu ekwipunku/drzewka, dokumenty lub krótkie nagrania rozgrywki z Path of Exile 2. Wypisz po polsku konkretne wnioski, mocne/słabe strony, błędy lub rekomendowane ulepszenia.',
      input: [
        block,
        { type: 'text', text: `${prompt}\n(Nazwa pliku: ${fileName})` },
      ],
      store: false,
    });

    res.json({ analysis: interaction.output_text || 'Brak treści analizy.' });
  } catch (err) {
    sendError(res, err);
  }
});

// 4. Audio Transcription (gemini-3.5-transcribe on v1beta)
const transcribeSchema = z.object({
  mimeType: z.string().min(3).max(80),
  dataBase64: z.string().min(10).max(20_000_000),
});

app.post('/api/ai/transcribe', async (req: Request, res: Response) => {
  if (!requireKey(res)) return;
  const parsed = transcribeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Nieprawidłowy plik audio.' });
    return;
  }
  try {
    const mime =
      parsed.data.mimeType === 'audio/mp3' ? 'audio/mpeg' : parsed.data.mimeType;
    const interaction = await getAudioAi().interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [
        { type: 'audio', data: parsed.data.dataBase64, mime_type: mime },
        { type: 'text', text: 'Dokonaj dokładnej transkrypcji tego nagrania audio po polsku.' },
      ],
      store: false,
    });

    res.json({ transcript: interaction.output_text || '' });
  } catch (err) {
    sendError(res, err);
  }
});

// 5. Text-to-Speech Narration (gemini-3.8-flash-lite-tts on v1beta -> binary WAV)
const ttsSchema = z.object({
  text: z.string().min(3).max(1600),
  voice: z.enum(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']).default('Kore'),
});

app.post('/api/ai/tts', async (req: Request, res: Response) => {
  if (!requireKey(res)) return;
  const parsed = ttsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Podaj krótki tekst do odczytania (3–1600 znaków).' });
    return;
  }
  try {
    const interaction = await getAudioAi().interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: parsed.data.text,
          annotations: [
            {
              type: 'speech_metadata',
              style: 'Spokojny, wyraźny narrator poradnika do gry po polsku',
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [{ language: 'pl-PL', voice: parsed.data.voice }],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'Model TTS nie zwrócił dźwięku.' });
      return;
    }
    const wavBuffer = Buffer.from(audio.data, 'base64');
    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('Cache-Control', 'no-store');
    res.send(wavBuffer);
  } catch (err) {
    sendError(res, err);
  }
});

// 6. Semantic Search & Match (gemini-embedding-2 + cosine similarity)
let cachedCorpusEmbeddings: Array<{ id: string; vector: number[] }> | null = null;

const embedSearchSchema = z.object({
  query: z.string().min(2).max(300),
  topK: z.number().int().min(1).max(10).default(5),
});

app.post('/api/ai/embed-search', async (req: Request, res: Response) => {
  if (!requireKey(res)) return;
  const parsed = embedSearchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Wpisz frazę wyszukiwania (min. 2 znaki).' });
    return;
  }
  try {
    if (!cachedCorpusEmbeddings) {
      const corpusTexts = SEARCH_CORPUS.map((d) => d.text);
      const batchRes = await getAi().models.embedContent({
        model: 'gemini-embedding-2',
        contents: corpusTexts,
      });
      const embeddings = batchRes.embeddings ?? [];
      const built = SEARCH_CORPUS.map((docItem, idx) => ({
        id: docItem.id,
        vector: embeddings[idx]?.values ?? [],
      }));
      if (built.length === SEARCH_CORPUS.length && built.every((b) => b.vector.length > 0)) {
        cachedCorpusEmbeddings = built;
      } else {
        res.status(502).json({ error: 'Model osadzania zwrócił niepełne wektory wyszukiwania.' });
        return;
      }
    }

    const qRes = await getAi().models.embedContent({
      model: 'gemini-embedding-2',
      contents: [parsed.data.query],
    });
    const qVec = qRes.embeddings?.[0]?.values ?? [];

    const ranked = SEARCH_CORPUS.map((docItem, idx) => {
      const vec = cachedCorpusEmbeddings?.[idx]?.vector ?? [];
      return {
        ...docItem,
        score: Number(cosineSimilarity(qVec, vec).toFixed(4)),
      };
    })
      .sort((a, b) => b.score - a.score)
      .slice(0, parsed.data.topK);

    res.json({ results: ranked });
  } catch (err) {
    sendError(res, err);
  }
});

// 7. Build Readiness Scorer (gemini-decision-2 via Decisions API on v1beta)
const scoreBuildSchema = z.object({
  route: z.enum(['lightning', 'cold', 'fire']),
  characterLevel: z.number().int().min(1).max(100),
  spellLevels: z.number().int().min(0).max(20),
  spellDamagePct: z.number().min(0).max(2000),
  castSpeedPct: z.number().min(0).max(500),
  energyShield: z.number().min(0).max(50000),
  life: z.number().min(1).max(30000),
  fireRes: z.number().min(-60).max(95),
  coldRes: z.number().min(-60).max(95),
  lightningRes: z.number().min(-60).max(95),
  spirit: z.number().min(0).max(500),
  estimatedDps: z.number().min(0).max(50000000),
});

app.post('/api/ai/score-build', async (req: Request, res: Response) => {
  if (!requireKey(res)) return;
  const parsed = scoreBuildSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Nieprawidłowe statystyki builda.' });
    return;
  }
  try {
    const result = await getDecisionsAi().decisions.create({
      model: 'gemini-decision-2',
      input: [
        {
          type: 'text',
          text:
            'Path of Exile 2 Sorceress/Stormweaver character snapshot:\n' +
            JSON.stringify(parsed.data),
        },
      ],
      questions: {
        ci_ready: {
          type: 'noul',
          instructions:
            'Is this character safely ready to switch to Chaos Inoculation (needs Energy Shield >= 3200 and Fire/Cold/Lightning resistances >= 70%)?',
          criteria: {
            true_description: 'High Energy Shield (>= 3200) and capped elemental resistances.',
            false_description: 'Insufficient Energy Shield or uncapped elemental resistances.',
          },
        },
        priority_slot: {
          type: 'choice',
          instructions: 'Which equipment slot should this player upgrade next for the biggest improvement?',
          criteria: {
            staff_weapon: 'Main staff (+Spell Levels, Spell Damage, Cast Speed) when offensive stats are low.',
            chest_helmet_es: 'Chest or helmet Energy Shield base when survivability or ES pool is low.',
            rings_belt_res: 'Rings or belt when any elemental resistance is below 75%.',
            boots_movement: 'Boots with movement speed and defenses when resistances and staff are solid.',
          },
        },
        readiness_score: {
          type: 'score',
          instructions: 'Rate overall campaign/endgame readiness for the character level.',
          criteria: [
            'Critical gaps in resistances and weapon damage',
            'Under-geared, needs vendor upgrades and resistances',
            'Functional campaign build with room to scale',
            'Strong, well-balanced setup for current act/maps',
            'Endgame-ready Stormweaver with capped resistances and high ES',
          ],
        },
      },
    });

    if (!result.answers) {
      res.status(400).json({ error: 'Brak odpowiedzi z Decisions API.' });
      return;
    }

    res.json({ answers: result.answers });
  } catch (err) {
    sendError(res, err);
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get(/.*/, (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PoE2 Kompendium server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
