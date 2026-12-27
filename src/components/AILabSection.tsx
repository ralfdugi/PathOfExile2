import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  FileUp,
  Globe,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import type { BuildRoute, DpsResult, GearAndPassiveState } from '../lib/poe2Math';
import { SEARCH_CORPUS, type SearchCorpusDoc } from '../data/poe2Data';
import { PoE2EntityIcon } from './PoE2Icons';
import { RichPoEText } from './EntityInspector';

interface Props {
  route: BuildRoute;
  gearState: GearAndPassiveState;
  dpsResult: DpsResult;
  onNavigateSection: (sec: string) => void;
}

type LabTab = 'chat' | 'search-meta' | 'semantic' | 'media' | 'decision';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface SemanticResult extends SearchCorpusDoc {
  score: number;
}

interface DecisionAnswers {
  ci_ready?: { type: 'noul'; noul: number; confidence: number };
  priority_slot?: { type: 'choice'; choice: string; confidence: number; probabilities?: Record<string, number> };
  readiness_score?: { type: 'score'; score: number; confidence: number; legend?: Record<string, string> };
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || '');
      const comma = res.indexOf(',');
      resolve(comma >= 0 ? res.slice(comma + 1) : res);
    };
    reader.onerror = () => reject(new Error('Nie udało się odczytać pliku.'));
    reader.readAsDataURL(file);
  });
}

export const AILabSection: React.FC<Props> = ({
  route,
  gearState,
  dpsResult,
  onNavigateSection,
}) => {
  const [tab, setTab] = useState<LabTab>('chat');

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Cześć! Jestem Twoim trenerem Path of Exile 2 (Czarodziejka / Stormweaver). Zapytaj o klejnoty wsparcia, wybór kosturu, kolejność węzłów pasywnych albo przygotowanie pod Chaos Inoculation.',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [thinkingMode, setThinkingMode] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // Meta search grounding state
  const [metaQuery, setMetaQuery] = useState('PoE 2 Sorceress Stormweaver Spark Comet 1.0.1 Mobalytics');
  const [metaAnswer, setMetaAnswer] = useState<string | null>(null);
  const [metaSources, setMetaSources] = useState<Array<{ url: string; title?: string }>>([]);
  const [metaLoading, setMetaLoading] = useState(false);
  const [metaError, setMetaError] = useState<string | null>(null);

  // Semantic search state
  const [semQuery, setSemQuery] = useState('');
  const [semResults, setSemResults] = useState<SemanticResult[]>([]);
  const [semLoading, setSemLoading] = useState(false);
  const [semError, setSemError] = useState<string | null>(null);

  // Media / Document / Audio / TTS state
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPrompt, setMediaPrompt] = useState(
    'Przeanalizuj ten materiał pod kątem builda Sorceress w PoE2. Podaj konkretne ulepszenia i błędy do poprawy.'
  );
  const [mediaOutput, setMediaOutput] = useState<string | null>(null);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [ttsText, setTtsText] = useState(
    'W kampanii najważniejszy jest kostur z poziomami zaklęć i buty z szybkością ruchu. Na bossach najpierw rzuć Orb of Storms, potem Frost Bomb i Elemental Weakness.'
  );
  const [ttsAudioUrl, setTtsAudioUrl] = useState<string | null>(null);
  const [ttsLoading, setTtsLoading] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);

  // Decision API state
  const [decisionData, setDecisionData] = useState<DecisionAnswers | null>(null);
  const [decisionLoading, setDecisionLoading] = useState(false);
  const [decisionError, setDecisionError] = useState<string | null>(null);

  const sendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || chatLoading) return;
    const nextHistory: ChatMessage[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextHistory);
    setChatInput('');
    setChatLoading(true);
    setChatError(null);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.slice(-14),
          route,
          level: gearState.characterLevel,
          thinkingMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Błąd połączenia z serwerem AI.');
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Nieznany błąd czatu.');
    } finally {
      setChatLoading(false);
    }
  };

  const runMetaSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!metaQuery.trim() || metaLoading) return;
    setMetaLoading(true);
    setMetaError(null);
    setMetaAnswer(null);
    setMetaSources([]);
    try {
      const res = await fetch('/api/ai/search-meta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: metaQuery.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Nie udało się pobrać wyników z sieci.');
      setMetaAnswer(data.answer);
      setMetaSources(Array.isArray(data.sources) ? data.sources : []);
    } catch (err) {
      setMetaError(err instanceof Error ? err.message : 'Błąd wyszukiwania.');
    } finally {
      setMetaLoading(false);
    }
  };

  const runSemanticSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = semQuery.trim();
    if (!q || semLoading) return;
    setSemLoading(true);
    setSemError(null);
    try {
      const res = await fetch('/api/ai/embed-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, topK: 6 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Błąd wyszukiwania semantycznego.');
      setSemResults(data.results || []);
    } catch (err) {
      setSemError(err instanceof Error ? err.message : 'Nie udało się wyszukać dopasowań.');
      // Provide instant local keyword matches labeled clearly
      const lower = q.toLowerCase();
      const localHits = SEARCH_CORPUS.filter((d) =>
        `${d.title} ${d.text}`.toLowerCase().includes(lower)
      )
        .slice(0, 6)
        .map((d) => ({ ...d, score: 0 }));
      setSemResults(localHits);
    } finally {
      setSemLoading(false);
    }
  };

  const analyzeUploadedFile = async () => {
    if (!mediaFile || mediaLoading) return;
    setMediaLoading(true);
    setMediaError(null);
    setMediaOutput(null);
    try {
      const b64 = await fileToBase64(mediaFile);
      const isAudio = mediaFile.type.startsWith('audio/');
      if (isAudio) {
        const res = await fetch('/api/ai/transcribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mimeType: mediaFile.type || 'audio/mp3', dataBase64: b64 }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Nie udało się transkrybować audio.');
        setMediaOutput(`**Transkrypcja nagrania:**\n\n${data.transcript}`);
      } else {
        const res = await fetch('/api/ai/analyze-media', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mimeType: mediaFile.type || 'application/octet-stream',
            dataBase64: b64,
            fileName: mediaFile.name,
            prompt: mediaPrompt,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Nie udało się przeanalizować pliku.');
        setMediaOutput(data.analysis);
      }
    } catch (err) {
      setMediaError(err instanceof Error ? err.message : 'Błąd analizy pliku.');
    } finally {
      setMediaLoading(false);
    }
  };

  const generateTts = async () => {
    if (!ttsText.trim() || ttsLoading) return;
    setTtsLoading(true);
    setTtsError(null);
    try {
      const res = await fetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: ttsText.trim(), voice: 'Kore' }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({ error: 'Błąd syntezy mowy.' }));
        throw new Error(errData.error || 'Błąd syntezy mowy.');
      }
      const wavBlob = await res.blob();
      if (ttsAudioUrl) URL.revokeObjectURL(ttsAudioUrl);
      setTtsAudioUrl(URL.createObjectURL(wavBlob));
    } catch (err) {
      setTtsError(err instanceof Error ? err.message : 'Nie udało się wygenerować nagrania.');
    } finally {
      setTtsLoading(false);
    }
  };

  const runDecisionScore = async () => {
    if (decisionLoading) return;
    setDecisionLoading(true);
    setDecisionError(null);
    try {
      const res = await fetch('/api/ai/score-build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          route,
          characterLevel: gearState.characterLevel,
          spellLevels: gearState.spellLevels,
          spellDamagePct: gearState.spellDamagePct,
          castSpeedPct: gearState.castSpeedPct,
          energyShield: gearState.energyShield,
          life: gearState.life,
          fireRes: gearState.fireRes,
          coldRes: gearState.coldRes,
          lightningRes: gearState.lightningRes,
          spirit: gearState.spirit,
          estimatedDps: dpsResult.totalDps,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Błąd oceny builda.');
      setDecisionData(data.answers);
    } catch (err) {
      setDecisionError(err instanceof Error ? err.message : 'Nie udało się uruchomić oceny.');
    } finally {
      setDecisionLoading(false);
    }
  };

  const tabs: Array<{ id: LabTab; label: string; icon: React.ReactNode }> = [
    { id: 'chat', label: 'Trener AI', icon: <MessageSquare className="w-3.5 h-3.5" /> },
    { id: 'search-meta', label: 'Szukaj w sieci', icon: <Globe className="w-3.5 h-3.5" /> },
    { id: 'semantic', label: 'Wyszukiwarka bazy', icon: <Search className="w-3.5 h-3.5" /> },
    { id: 'media', label: 'Pliki, audio i TTS', icon: <FileUp className="w-3.5 h-3.5" /> },
    { id: 'decision', label: 'Ocena builda', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
  ];

  const slotNames: Record<string, string> = {
    staff_weapon: 'Staff (+Level of all Spell Skills & Spell Damage)',
    chest_helmet_es: 'Body Armour / Helmet (Energy Shield)',
    rings_belt_res: 'Rings / Belt (Resistances to 75%)',
    boots_movement: 'Boots (Movement Speed & Energy Shield)',
  };

  return (
    <div className="space-y-6 animate-panel">
      <div>
        <p className="text-xs text-[#6ec4f2] tracking-wide mb-1">Narzędzia serwerowe · Analiza & wyszukiwanie</p>
        <h2 className="font-display text-2xl md:text-3xl text-[#eef2f9]">Laboratorium AI dla Czarodziejki</h2>
      </div>

      {/* Sub-navigation segmented buttons */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#101727] border border-[#1f2c45] rounded-xl w-fit">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              tab === t.id
                ? 'bg-[#6ec4f2] text-[#090d16]'
                : 'text-[#90a1c4] hover:text-[#eef2f9]'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: CHAT */}
      {tab === 'chat' && (
        <div className="bg-[#101727] border border-[#1f2c45] rounded-xl overflow-hidden flex flex-col h-[520px]">
          <div className="px-5 py-3 border-b border-[#1f2c45] flex flex-wrap items-center justify-between gap-2 text-xs text-[#90a1c4]">
            <span>
              Kontekst: {route === 'cold' ? 'Lód' : route === 'fire' ? 'Ogień' : 'Błyskawice'} · poziom {gearState.characterLevel}
            </span>
            <label className="flex items-center gap-2 cursor-pointer text-[#e6edf8]">
              <input
                type="checkbox"
                checked={thinkingMode}
                onChange={(e) => setThinkingMode(e.target.checked)}
                className="accent-[#6ec4f2]"
              />
              Głębsza analiza odpowiedzi
            </label>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin p-5 space-y-4">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'ml-auto bg-[#1b2740] text-[#eef2f9]'
                    : 'bg-[#141d31] border border-[#1f2c45] text-[#e6edf8]'
                }`}
              >
                <div className="prose prose-invert prose-sm max-w-none">
                  <ReactMarkdown>{m.content}</ReactMarkdown>
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="text-xs text-[#90a1c4]">Analizowanie pytania...</div>
            )}
            {chatError && (
              <div className="text-xs text-[#f2b3b3] bg-[#291b1e] border border-[#5a3239] rounded-lg px-3 py-2">
                {chatError}
              </div>
            )}
          </div>

          <form onSubmit={sendChat} className="p-4 border-t border-[#1f2c45] flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Zapytaj np. które supporty włożyć do Ember Fusillade na poz. 20?"
              className="flex-1 bg-[#0d121f] border border-[#1f2c45] rounded-lg px-3.5 py-2.5 text-sm text-[#eef2f9] focus:outline-none focus:border-[#6ec4f2]"
            />
            <button
              type="submit"
              disabled={chatLoading}
              className="px-4 py-2.5 bg-[#6ec4f2] text-[#090d16] font-medium text-sm rounded-lg hover:bg-[#8ed3f8] disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Wyślij
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: META SEARCH */}
      {tab === 'search-meta' && (
        <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-5">
          <form onSubmit={runMetaSearch} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={metaQuery}
              onChange={(e) => setMetaQuery(e.target.value)}
              placeholder="Wpisz zapytanie o aktualne poradniki, zmiany patcha lub filmy YouTube..."
              className="flex-1 bg-[#0d121f] border border-[#1f2c45] rounded-lg px-3.5 py-2.5 text-sm text-[#eef2f9] focus:outline-none focus:border-[#6ec4f2]"
            />
            <button
              type="submit"
              disabled={metaLoading}
              className="px-5 py-2.5 bg-[#6ec4f2] text-[#090d16] font-medium text-sm rounded-lg hover:bg-[#8ed3f8] disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {metaLoading ? 'Szukanie...' : 'Szukaj w sieci'}
            </button>
          </form>

          {metaError && (
            <div className="text-xs text-[#f2b3b3] bg-[#291b1e] border border-[#5a3239] rounded-lg p-3">
              {metaError}
            </div>
          )}

          {metaAnswer && (
            <div className="space-y-4">
              <div className="prose prose-invert prose-sm max-w-none text-[#e6edf8]">
                <ReactMarkdown>{metaAnswer}</ReactMarkdown>
              </div>
              {metaSources.length > 0 && (
                <div className="pt-4 border-t border-[#1f2c45] space-y-2">
                  <div className="text-xs text-[#6ec4f2] font-medium">Źródła internetowe</div>
                  <ul className="space-y-1.5 text-xs">
                    {metaSources.map((s) => (
                      <li key={s.url}>
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#6ec4f2] hover:underline"
                        >
                          {s.title || s.url} ↗
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SEMANTIC SEARCH */}
      {tab === 'semantic' && (
        <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-5">
          <form onSubmit={runSemanticSearch} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={semQuery}
              onChange={(e) => setSemQuery(e.target.value)}
              placeholder="Opisz problem, np. 'brakuje mi many na bossie' albo 'jak obniżyć odporność'..."
              className="flex-1 bg-[#0d121f] border border-[#1f2c45] rounded-lg px-3.5 py-2.5 text-sm text-[#eef2f9] focus:outline-none focus:border-[#6ec4f2]"
            />
            <button
              type="submit"
              disabled={semLoading}
              className="px-5 py-2.5 bg-[#6ec4f2] text-[#090d16] font-medium text-sm rounded-lg hover:bg-[#8ed3f8] disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {semLoading ? 'Dopasowywanie...' : 'Dopasuj inteligentnie'}
            </button>
          </form>

          {semError && (
            <div className="text-xs text-[#e0b878] bg-[#241f16] border border-[#4f422a] rounded-lg p-3">
              {semError} — poniżej pokazano lokalne dopasowania tekstowe.
            </div>
          )}

          <div className="divide-y divide-[#1a253d]">
            {semResults.map((r) => (
              <div key={r.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs text-[#90a1c4] flex items-center gap-2">
                    <span>{r.category}</span>
                    {r.score > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num text-[#6ec4f2]">
                          Trafność {(r.score * 100).toFixed(0)}%
                        </span>
                      </>
                    )}
                  </div>
                  <div className="font-medium text-[#eef2f9]"><RichPoEText text={r.title} /></div>
                  <p className="text-xs text-[#90a1c4] max-w-2xl"><RichPoEText text={r.text} /></p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateSection(r.targetSection)}
                  className="px-3 py-1.5 text-xs border border-[#2c3f63] text-[#e6edf8] rounded-md hover:border-[#6ec4f2] cursor-pointer whitespace-nowrap self-start sm:self-center"
                >
                  Otwórz sekcję
                </button>
              </div>
            ))}
            {semResults.length === 0 && !semLoading && (
              <p className="text-xs text-[#7c8eb3] py-4">
                Wpisz frazę powyżej, aby przeszukać wszystkie umiejętności, pasywy, sloty sprzętu i waluty.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: MEDIA, DOCS, AUDIO TRANSCRIBE & TTS */}
      {tab === 'media' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-4">
            <h3 className="font-display text-lg text-[#eef2f9]">Analiza plików, obrazów, wideo i audio</h3>
            <p className="text-xs text-[#90a1c4]">
              Prześlij zrzut ekranu przedmiotu, plik PDF/HTML/DOCX poradnika, krótkie nagranie wideo lub plik audio MP3/WAV do transkrypcji.
            </p>
            <input
              type="file"
              accept="image/*,video/*,audio/*,.pdf,.html,.txt,.md,.docx,.xlsx,.pptx"
              onChange={(e) => setMediaFile(e.target.files?.[0] ?? null)}
              className="block w-full text-xs text-[#cfd8eb] file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:bg-[#1b2740] file:text-[#eef2f9] hover:file:bg-[#233252] cursor-pointer"
            />
            <textarea
              rows={3}
              value={mediaPrompt}
              onChange={(e) => setMediaPrompt(e.target.value)}
              className="w-full bg-[#0d121f] border border-[#1f2c45] rounded-lg px-3 py-2 text-xs text-[#eef2f9] focus:outline-none focus:border-[#6ec4f2]"
            />
            <button
              type="button"
              disabled={!mediaFile || mediaLoading}
              onClick={analyzeUploadedFile}
              className="px-4 py-2 text-xs font-medium bg-[#6ec4f2] text-[#090d16] rounded-lg hover:bg-[#8ed3f8] disabled:opacity-50 cursor-pointer"
            >
              {mediaLoading ? 'Przetwarzanie...' : 'Analizuj plik'}
            </button>

            {mediaError && (
              <div className="text-xs text-[#f2b3b3] bg-[#291b1e] border border-[#5a3239] rounded-lg p-3">
                {mediaError}
              </div>
            )}
            {mediaOutput && (
              <div className="prose prose-invert prose-xs max-w-none bg-[#141d31] border border-[#1f2c45] rounded-lg p-4 max-h-[280px] overflow-y-auto scrollbar-thin">
                <ReactMarkdown>{mediaOutput}</ReactMarkdown>
              </div>
            )}
          </div>

          <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-4">
            <h3 className="font-display text-lg text-[#eef2f9] flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-[#6ec4f2]" />
              Lektor poradnika (TTS)
            </h3>
            <p className="text-xs text-[#90a1c4]">
              Zamień wybrane wskazówki lub rotację na bossa na naturalny polski dźwięk WAV.
            </p>
            <textarea
              rows={5}
              value={ttsText}
              onChange={(e) => setTtsText(e.target.value)}
              className="w-full bg-[#0d121f] border border-[#1f2c45] rounded-lg px-3 py-2 text-xs text-[#eef2f9] focus:outline-none focus:border-[#6ec4f2]"
            />
            <button
              type="button"
              disabled={ttsLoading}
              onClick={generateTts}
              className="px-4 py-2 text-xs font-medium bg-[#6ec4f2] text-[#090d16] rounded-lg hover:bg-[#8ed3f8] disabled:opacity-50 cursor-pointer"
            >
              {ttsLoading ? 'Generowanie dźwięku...' : 'Wygeneruj lektora WAV'}
            </button>

            {ttsError && (
              <div className="text-xs text-[#f2b3b3] bg-[#291b1e] border border-[#5a3239] rounded-lg p-3">
                {ttsError}
              </div>
            )}
            {ttsAudioUrl && (
              <audio src={ttsAudioUrl} controls className="w-full mt-2" />
            )}
          </div>
        </div>
      )}

      {/* TAB 5: DECISIONS API BUILD SCORER */}
      {tab === 'decision' && (
        <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-display text-lg text-[#eef2f9]">Kalibrowana ocena aktualnego builda</h3>
              <p className="text-xs text-[#90a1c4]">
                Ocenia Twoje bieżące statystyki z Areny 3D ({route}, poz. {gearState.characterLevel}, ES {gearState.energyShield}, {dpsResult.totalDps.toLocaleString('pl-PL')} DPS).
              </p>
            </div>
            <button
              type="button"
              disabled={decisionLoading}
              onClick={runDecisionScore}
              className="px-5 py-2.5 text-sm font-medium bg-[#6ec4f2] text-[#090d16] rounded-lg hover:bg-[#8ed3f8] disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {decisionLoading ? 'Ocenianie...' : 'Oceń mój build'}
            </button>
          </div>

          {decisionError && (
            <div className="text-xs text-[#f2b3b3] bg-[#291b1e] border border-[#5a3239] rounded-lg p-3">
              {decisionError}
            </div>
          )}

          {decisionData && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="bg-[#141d31] border border-[#1f2c45] rounded-xl p-4 space-y-2">
                <div className="text-xs text-[#90a1c4] flex items-center gap-1.5">
                  <PoE2EntityIcon kind="chaos-inoculation" size={16} />
                  <RichPoEText text="Gotowość pod Chaos Inoculation" />
                </div>
                <div className="font-mono-num text-2xl font-semibold text-[#eef2f9]">
                  {decisionData.ci_ready ? `${Math.round(decisionData.ci_ready.noul * 100)}%` : '—'}
                </div>
                <div className="text-xs text-[#90a1c4]">
                  Pewność oceny: {decisionData.ci_ready ? `${Math.round(decisionData.ci_ready.confidence * 100)}%` : '—'}
                </div>
              </div>
              <div className="bg-[#141d31] border border-[#1f2c45] rounded-xl p-4 space-y-2">
                <div className="text-xs text-[#90a1c4] flex items-center gap-1.5">
                  <PoE2EntityIcon kind="staff" size={16} />
                  <span>Priorytet ulepszenia slotu</span>
                </div>
                <div className="text-sm font-semibold text-[#6ec4f2]">
                  {decisionData.priority_slot
                    ? <RichPoEText text={slotNames[decisionData.priority_slot.choice] || decisionData.priority_slot.choice} />
                    : '—'}
                </div>
                <div className="text-xs text-[#90a1c4]">
                  Pewność: {decisionData.priority_slot ? `${Math.round(decisionData.priority_slot.confidence * 100)}%` : '—'}
                </div>
              </div>
              <div className="bg-[#141d31] border border-[#1f2c45] rounded-xl p-4 space-y-2">
                <div className="text-xs text-[#90a1c4] flex items-center gap-1.5">
                  <PoE2EntityIcon kind="spell-damage" size={16} />
                  <span>Ocena gotowości (skala 0–4)</span>
                </div>
                <div className="font-mono-num text-2xl font-semibold text-[#7ec296]">
                  {decisionData.readiness_score ? decisionData.readiness_score.score.toFixed(2) : '—'}
                </div>
                <div className="text-xs text-[#90a1c4]">
                  Im wyżej, tym lepiej zbalansowane obrażenia i defensywa.
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
