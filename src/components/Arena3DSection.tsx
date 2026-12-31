import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Film,
  Pause,
  Play,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import { Arena3DCanvas, type Arena3DHandle, type ArenaCameraPreset } from './Arena3DCanvas';
import { ARENA_BOSSES, getArenaBossById } from '../data/poe2ArenaBosses';
import { PoE2EntityIcon, type PoE2IconKind } from './PoE2Icons';
import { RichPoEText, useEntityInspector } from './EntityInspector';
import { ASSET_IMAGES } from '../data/poe2Data';
import {
  calculatePoE2Dps,
  computeStatDeltaPct,
  DEFAULT_GEAR_BY_STAGE,
  SIM_SKILLS,
  type BuildRoute,
  type DpsResult,
  type GearAndPassiveState,
} from '../lib/poe2Math';

interface Props {
  route: BuildRoute;
  skillId: string;
  onChangeSkill: (id: string) => void;
  gearState: GearAndPassiveState;
  onChangeGearState: (next: GearAndPassiveState) => void;
  onSaveBenchmark?: (label: string, result: DpsResult, skillName: string) => Promise<void>;
  isSignedIn: boolean;
}

export const Arena3DSection: React.FC<Props> = ({
  skillId,
  onChangeSkill,
  gearState,
  onChangeGearState,
  onSaveBenchmark,
  isSignedIn,
}) => {
  const arenaRef = useRef<Arena3DHandle | null>(null);
  const [dockOpen, setDockOpen] = useState(true);
  const [autoCast, setAutoCast] = useState(true);
  const [lastHit, setLastHit] = useState<{ val: number; crit: boolean } | null>(null);
  const [baselineDps, setBaselineDps] = useState<number | null>(null);
  const [recording, setRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [benchLabel, setBenchLabel] = useState('');
  const [bossId, setBossId] = useState('training-golem');
  const [waveMode, setWaveMode] = useState(false);

  const activeBoss = useMemo(() => getArenaBossById(bossId), [bossId]);
  const effectiveGearForBoss = useMemo(
    () => ({ ...gearState, enemyResPct: activeBoss.baseResPct }),
    [activeBoss.baseResPct, gearState]
  );

  const { openEntry, showTooltip, moveTooltip, hideTooltip } = useEntityInspector();
  const result = useMemo(
    () => calculatePoE2Dps(skillId, effectiveGearForBoss),
    [effectiveGearForBoss, skillId]
  );
  const activeSkill = SIM_SKILLS.find((s) => s.id === skillId) ?? SIM_SKILLS[0];
  const deltaPct = baselineDps !== null ? computeStatDeltaPct(baselineDps, result.totalDps) : null;
  const estKillSec = result.totalDps > 0 ? (activeBoss.hpPool / result.totalDps).toFixed(1) : '—';

  const updateField = <K extends keyof GearAndPassiveState>(
    key: K,
    value: GearAndPassiveState[K]
  ) => {
    onChangeGearState({ ...gearState, [key]: value });
  };

  useEffect(() => {
    return () => {
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
  }, [recordedUrl]);

  const handleRecordClip = async () => {
    if (!arenaRef.current || recording) return;
    setRecording(true);
    setSaveStatus(null);
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }
    const blob = await arenaRef.current.startRecording(3500);
    setRecording(false);
    if (blob) {
      const url = URL.createObjectURL(blob);
      setRecordedUrl(url);
    } else {
      setSaveStatus('Twoja przeglądarka nie obsługuje nagrywania strumienia WebGL (.webm).');
    }
  };

  const handleSaveBench = async () => {
    if (!onSaveBenchmark) return;
    const label = benchLabel.trim() || `${activeSkill.name} poz. ${gearState.characterLevel}`;
    setSaveStatus('Zapisywanie...');
    try {
      await onSaveBenchmark(label, result, activeSkill.name);
      setBenchLabel('');
      setSaveStatus(`Zapisano wynik: ${result.totalDps.toLocaleString('pl-PL')} DPS`);
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      setSaveStatus(
        raw.startsWith('{')
          ? 'Nie udało się zapisać wyniku w bazie. Sprawdź logowanie i uprawnienia.'
          : raw || 'Nie udało się zapisać wyniku.'
      );
    }
  };

  const breakdownRows = [
    { label: 'Baza zaklęcia (skalowana poziomem)', value: result.breakdown.baseScaled, mult: 'base', max: 1200 },
    { label: 'Increased Spell / Infuzje / Sigil', value: `${result.breakdown.increasedMult}×`, mult: result.breakdown.increasedMult, max: 6 },
    { label: 'Extra Elemental Damage', value: `${result.breakdown.extraElemMult}×`, mult: result.breakdown.extraElemMult, max: 2.5 },
    { label: 'Synergie More (Stormbreaker / Infuzje)', value: `${result.breakdown.synergyMult}×`, mult: result.breakdown.synergyMult, max: 2 },
    { label: 'Mnożnik odporności wroga', value: `${result.breakdown.resistanceMult}×`, mult: result.breakdown.resistanceMult, max: 1.6 },
    { label: 'Średni mnożnik krytyczny', value: `${result.breakdown.critMultWeighted}×`, mult: result.breakdown.critMultWeighted, max: 3 },
  ];

  return (
    <div className="space-y-6 animate-panel">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#6ec4f2] tracking-wide mb-1">Tryb testowy · Symulacja 3D w czasie rzeczywistym</p>
          <h2 className="font-display text-2xl md:text-3xl text-[#eef2f9]">Arena DPS Czarodziejki</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeGearState({ ...DEFAULT_GEAR_BY_STAGE.early })}
            className="px-3 py-1.5 text-xs font-medium bg-[#141d31] border border-[#1f2c45] text-[#e6edf8] rounded-md hover:border-[#6ec4f2] cursor-pointer whitespace-nowrap"
          >
            Preset: Akt 1 (poz. 14)
          </button>
          <button
            type="button"
            onClick={() => onChangeGearState({ ...DEFAULT_GEAR_BY_STAGE.mid })}
            className="px-3 py-1.5 text-xs font-medium bg-[#141d31] border border-[#1f2c45] text-[#e6edf8] rounded-md hover:border-[#6ec4f2] cursor-pointer whitespace-nowrap"
          >
            Preset: Midgame (poz. 45)
          </button>
          <button
            type="button"
            onClick={() => onChangeGearState({ ...DEFAULT_GEAR_BY_STAGE.endgame })}
            className="px-3 py-1.5 text-xs font-medium bg-[#141d31] border border-[#1f2c45] text-[#e6edf8] rounded-md hover:border-[#6ec4f2] cursor-pointer whitespace-nowrap"
          >
            Preset: Endgame CI (poz. 85)
          </button>
        </div>
      </div>

      {/* Boss & Wave Scenario Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0d121f] border border-[#1f2c45] rounded-xl p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setWaveMode(false)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
              !waveMode ? 'bg-[#6ec4f2] text-[#090d16]' : 'bg-[#141d31] text-[#cfd8eb]'
            }`}
          >
            Boss: pojedynczy cel
          </button>
          <button
            type="button"
            onClick={() => setWaveMode(true)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
              waveMode ? 'bg-[#ee8450] text-[#090d16]' : 'bg-[#141d31] text-[#cfd8eb]'
            }`}
          >
            Fala mobów (5 celi)
          </button>
          <span className="text-[#2c3f63] px-1" aria-hidden="true">|</span>
          {ARENA_BOSSES.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                setBossId(b.id);
                setWaveMode(false);
              }}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md border cursor-pointer ${
                !waveMode && bossId === b.id
                  ? 'bg-[#17233b] border-[#e8d474] text-[#e8d474]'
                  : 'bg-[#101727] border-[#1f2c45] text-[#9fb0d1] hover:text-[#eef2f9]'
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>
        <div className="text-xs font-mono-num text-[#90a1c4] flex items-center gap-2">
          <span>{waveMode ? 'Tryb pack-clear' : `${activeBoss.plName} (${activeBoss.baseResPct}% Res)`}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#7ec296]">Szac. TTL: {estKillSec}s</span>
        </div>
      </div>

      {/* 3D Viewport with Collapsible Bottom Dock */}
      <div className="relative w-full h-[500px] md:h-[560px] rounded-2xl overflow-hidden border border-[#1f2c45] bg-[#090d16]">
        <img
          src={ASSET_IMAGES.arenaFloor}
          alt="Posadzka areny sanktuarium Path of Exile 2"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
        />
        <div className="relative z-10 w-full h-full">
          <Arena3DCanvas
            ref={arenaRef}
            skillId={skillId}
            bossId={bossId}
            waveMode={waveMode}
            gearState={effectiveGearForBoss}
            dpsResult={result}
            autoCast={autoCast}
            onHitPulse={(val, crit) => setLastHit({ val, crit })}
          />
        </div>

        {/* Minimal Top-Left Live DPS Readout (solid RGBA, no backdrop-filter over WebGL) */}
        <div
          className="absolute top-4 left-4 z-20 pointer-events-none bg-[#090d16]/90 border border-[#1f2c45] rounded-xl px-4 py-3 space-y-1 min-w-[205px]"
          aria-live="polite"
        >
          <div className="text-xs text-[#90a1c4] flex items-center gap-1.5">
            <PoE2EntityIcon kind={activeSkill.id as PoE2IconKind} size={15} />
            <span>{activeSkill.name}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">poz. klejnotu {result.effectiveLevel}</span>
          </div>
          <div className="font-mono-num text-2xl font-semibold text-[#e8d474]">
            {result.totalDps.toLocaleString('pl-PL')} <span className="text-xs font-normal text-[#90a1c4]">DPS</span>
          </div>
          <div className="text-xs text-[#cfd8eb] font-mono-num flex items-center gap-2">
            <span>{result.castsPerSec} rzutów/s</span>
            <span aria-hidden="true">·</span>
            <span>Crit {result.effectiveCritChance}%</span>
          </div>
          {deltaPct !== null && (
            <div className={`text-xs font-mono-num ${deltaPct >= 0 ? 'text-[#7ec296]' : 'text-[#e17c7c]'}`}>
              Δ vs baza: {deltaPct >= 0 ? '+' : ''}{deltaPct}%
            </div>
          )}
          {lastHit && (
            <div className="text-[11px] font-mono-num text-[#90a1c4] pt-0.5">
              Ostatnie trafienie:{' '}
              <span className={lastHit.crit ? 'text-[#f6de8d] font-semibold' : 'text-[#eef2f9]'}>
                {lastHit.val.toLocaleString('pl-PL')}{lastHit.crit ? ' (CRIT)' : ''}
              </span>
            </div>
          )}
        </div>

        {/* Minimal Top-Right Camera Preset & Playback Bar */}
        <div className="absolute top-4 right-4 z-20 flex flex-wrap justify-end items-center gap-1.5">
          {([
            { id: 'iso', label: 'Izo' },
            { id: 'cinema', label: 'Kino' },
            { id: 'boss', label: 'Boss' },
            { id: 'wide', label: 'Góra' },
          ] as Array<{ id: ArenaCameraPreset; label: string }>).map((cam) => (
            <button
              key={cam.id}
              type="button"
              onClick={() => arenaRef.current?.setCameraPreset(cam.id)}
              className="px-2 py-1.5 text-[11px] font-medium bg-[#090d16]/90 border border-[#1f2c45] text-[#cfd8eb] rounded-lg hover:border-[#6ec4f2] hover:text-[#eef2f9] cursor-pointer"
            >
              {cam.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => arenaRef.current?.resetCamera()}
            title="Resetuj kamerę"
            aria-label="Resetuj kamerę"
            className="p-2 bg-[#090d16]/90 border border-[#1f2c45] text-[#e6edf8] rounded-lg hover:border-[#6ec4f2] cursor-pointer"
          >
            <Camera className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setAutoCast((v) => !v)}
            title={autoCast ? 'Wstrzymaj rzucanie' : 'Wznów rzucanie'}
            aria-label={autoCast ? 'Wstrzymaj rzucanie' : 'Wznów rzucanie'}
            className="p-2 bg-[#090d16]/90 border border-[#1f2c45] text-[#e6edf8] rounded-lg hover:border-[#6ec4f2] cursor-pointer"
          >
            {autoCast ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
        </div>

        {/* Unified Collapsible Bottom Control Dock */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[min(900px,95%)] flex flex-col items-center">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="mb-1.5 px-3 py-1 text-[11px] font-medium bg-[#090d16]/90 border border-[#1f2c45] text-[#cfd8eb] rounded-md flex items-center gap-1.5 hover:border-[#6ec4f2] cursor-pointer"
          >
            {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            {dockOpen ? 'Ukryj panel' : 'Pokaż panel'}
          </button>

          {dockOpen && (
            <div className="w-full bg-[#090d16]/92 border border-[#1f2c45] rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {SIM_SKILLS.map((sk) => (
                  <button
                    key={sk.id}
                    type="button"
                    onClick={() => onChangeSkill(sk.id)}
                    onMouseEnter={(e) => showTooltip(sk.name, e.clientX, e.clientY, sk.name)}
                    onMouseMove={(e) => moveTooltip(e.clientX, e.clientY)}
                    onMouseLeave={hideTooltip}
                    onDoubleClick={() => openEntry(sk.name)}
                    aria-label={`${sk.name} (${sk.plName})`}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                      sk.id === skillId
                        ? 'bg-[#6ec4f2] text-[#090d16]'
                        : 'bg-[#141d31] text-[#cfd8eb] hover:text-[#eef2f9]'
                    }`}
                  >
                    <PoE2EntityIcon kind={sk.id as PoE2IconKind} size={15} animated={sk.id === skillId} />
                    {sk.name}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => arenaRef.current?.triggerBurst()}
                  className="px-3 py-1.5 text-xs font-medium bg-[#1b2740] border border-[#2c3f63] text-[#eef2f9] rounded-md hover:border-[#6ec4f2] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#6ec4f2]" />
                  Salwa testowa
                </button>
                <button
                  type="button"
                  disabled={recording}
                  onClick={handleRecordClip}
                  className="px-3 py-1.5 text-xs font-medium bg-[#1b2740] border border-[#2c3f63] text-[#eef2f9] rounded-md hover:border-[#6ec4f2] disabled:opacity-50 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Film className="w-3.5 h-3.5 text-[#7ad4ea]" />
                  {recording ? 'Nagrywanie...' : 'Nagraj klip .webm'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recorded Video Clip Preview */}
      {recordedUrl && (
        <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-5 flex flex-col md:flex-row gap-5 items-center">
          <video
            src={recordedUrl}
            controls
            loop
            autoPlay
            muted
            className="w-full md:w-[360px] rounded-lg border border-[#1f2c45]"
          />
          <div className="space-y-3 flex-1">
            <h3 className="font-display text-lg text-[#6ec4f2]">Klip animacji testowej gotowy</h3>
            <p className="text-sm text-[#90a1c4]">
              Nagranie z Areny 3D dla umiejętności {activeSkill.name} ({result.totalDps.toLocaleString('pl-PL')} DPS). Możesz je pobrać lub porównać po zmianie ekwipunku.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={recordedUrl}
                download={`poe2-${activeSkill.id}-dps.webm`}
                className="px-4 py-2 text-xs font-medium bg-[#6ec4f2] text-[#090d16] rounded-lg hover:bg-[#8ed3f8]"
              >
                Pobierz wideo (.webm)
              </a>
              <button
                type="button"
                onClick={() => {
                  if (recordedUrl) URL.revokeObjectURL(recordedUrl);
                  setRecordedUrl(null);
                }}
                className="px-4 py-2 text-xs font-medium border border-[#2c3f63] text-[#cfd8eb] rounded-lg hover:border-[#6ec4f2] cursor-pointer"
              >
                Zamknij
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Telemetry Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-4">
          <div className="text-xs text-[#90a1c4] flex items-center gap-1.5">
            <PoE2EntityIcon kind="spell-damage" size={15} />
            <span>Bezpośredni DPS</span>
          </div>
          <div className="font-mono-num text-xl font-semibold text-[#eef2f9] mt-1">
            {result.directDps.toLocaleString('pl-PL')}
          </div>
          <div className="text-xs text-[#7c8eb3] mt-1 font-mono-num">
            Śr. hit {result.avgHitAfterCrit.toLocaleString('pl-PL')}
          </div>
        </div>
        <div
          className="bg-[#101727] border border-[#1f2c45] rounded-xl p-4"
          onMouseEnter={(e) => showTooltip('Orb of Storms', e.clientX, e.clientY)}
          onMouseMove={(e) => moveTooltip(e.clientX, e.clientY)}
          onMouseLeave={hideTooltip}
        >
          <div className="text-xs text-[#90a1c4] flex items-center gap-1.5">
            <PoE2EntityIcon kind="orb-of-storms" size={15} />
            <RichPoEText text="Bonus Orb of Storms" />
          </div>
          <div className="font-mono-num text-xl font-semibold text-[#99ccff] mt-1">
            +{result.orbBonusDps.toLocaleString('pl-PL')}
          </div>
          <div className="text-xs text-[#7c8eb3] mt-1 font-mono-num">
            Odp. wroga: {result.effectiveEnemyRes}%
          </div>
        </div>
        <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-4">
          <div className="text-xs text-[#90a1c4] flex items-center gap-1.5">
            <PoE2EntityIcon kind="mana" size={15} />
            <span>Koszt many / sek</span>
          </div>
          <div className={`font-mono-num text-xl font-semibold mt-1 ${result.manaSustainWarning ? 'text-[#e09f5a]' : 'text-[#7ec296]'}`}>
            {result.manaPerSec}
          </div>
          <div className="text-xs text-[#7c8eb3] mt-1">
            {result.manaSustainWarning ? <RichPoEText text="Wysokie zużycie — rozważ Open Mind" /> : 'Stabilne utrzymanie many'}
          </div>
        </div>
        <div
          className="bg-[#101727] border border-[#1f2c45] rounded-xl p-4"
          onMouseEnter={(e) => showTooltip(result.ciReady ? 'Chaos Inoculation' : 'Energy Shield', e.clientX, e.clientY)}
          onMouseMove={(e) => moveTooltip(e.clientX, e.clientY)}
          onMouseLeave={hideTooltip}
        >
          <div className="text-xs text-[#90a1c4] flex items-center gap-1.5">
            <PoE2EntityIcon kind="energy-shield" size={15} />
            <RichPoEText text="Pula przeżywalności (Life + ES)" />
          </div>
          <div className="font-mono-num text-xl font-semibold text-[#eef2f9] mt-1">
            {result.effectiveHpPool.toLocaleString('pl-PL')}
          </div>
          <div className={`text-xs mt-1 ${result.ciReady ? 'text-[#7ec296]' : 'text-[#90a1c4]'}`}>
            {result.ciReady ? <RichPoEText text="Gotowe pod Chaos Inoculation" /> : `Brak do 75% Res: ${result.resCapMissing}%`}
          </div>
        </div>
      </div>

      {/* Controls Grid: Sliders & Tactical Toggles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg text-[#eef2f9]">Modyfikatory ekwipunku i pasywów</h3>
            <button
              type="button"
              onClick={() => setBaselineDps(result.totalDps)}
              className="px-3 py-1.5 text-xs font-medium bg-[#141d31] border border-[#2c3f63] text-[#6ec4f2] rounded-md hover:border-[#6ec4f2] flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Ustaw jako bazę A/B
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            <SliderRow
              label="Poziom postaci"
              value={gearState.characterLevel}
              min={5}
              max={95}
              suffix=""
              onChange={(v) => updateField('characterLevel', v)}
            />
            <SliderRow
              label="+Poziomy wszystkich zaklęć"
              value={gearState.spellLevels}
              min={0}
              max={12}
              suffix=""
              onChange={(v) => updateField('spellLevels', v)}
            />
            <SliderRow
              label="Increased Spell / Elem Damage"
              value={gearState.spellDamagePct}
              min={0}
              max={600}
              suffix="%"
              onChange={(v) => updateField('spellDamagePct', v)}
            />
            <SliderRow
              label="Increased Cast Speed"
              value={gearState.castSpeedPct}
              min={0}
              max={160}
              suffix="%"
              onChange={(v) => updateField('castSpeedPct', v)}
            />
            <SliderRow
              label="Extra Elemental Damage"
              value={gearState.extraElemPct}
              min={0}
              max={120}
              suffix="%"
              onChange={(v) => updateField('extraElemPct', v)}
            />
            <SliderRow
              label="Penetracja odporności"
              value={gearState.penetrationPct}
              min={0}
              max={80}
              suffix="%"
              onChange={(v) => updateField('penetrationPct', v)}
            />
            <SliderRow
              label="Szansa krytyczna (Inc.)"
              value={gearState.critChancePct}
              min={0}
              max={400}
              suffix="%"
              onChange={(v) => updateField('critChancePct', v)}
            />
            <SliderRow
              label="Energy Shield (baza pod CI)"
              value={gearState.energyShield}
              min={0}
              max={8000}
              step={100}
              suffix=""
              onChange={(v) => updateField('energyShield', v)}
            />
          </div>

          <div className="pt-4 border-t border-[#1f2c45] space-y-3">
            <div className="text-xs font-medium text-[#6ec4f2]">Aktywne efekty i synergie w walce</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
              {[
                { key: 'hasFlameWall', entity: 'Flame Wall', label: 'Flame Wall (dodaje obrażenia ognia)', icon: 'flame-wall' as PoE2IconKind },
                { key: 'hasOrbOfStorms', entity: 'Orb of Storms', label: 'Orb of Storms (dodatkowe pioruny)', icon: 'orb-of-storms' as PoE2IconKind },
                { key: 'hasFrostBombExposure', entity: 'Frost Bomb', label: 'Frost Bomb Exposure (-20% Res)', icon: 'frost-bomb' as PoE2IconKind },
                { key: 'hasElementalWeakness', entity: 'Elemental Weakness', label: 'Elemental Weakness (-24% Res)', icon: 'elemental-weakness' as PoE2IconKind },
                { key: 'hasEmpoweringInfusion', entity: 'Empowering Infusions', label: 'Empowering Infusions (+35% / More)', icon: 'passive-fire' as PoE2IconKind },
                { key: 'hasSigilOfPower', entity: 'Sigil of Power', label: 'Sigil of Power (Set II, +40%)', icon: 'sigil-of-power' as PoE2IconKind },
                { key: 'hasStormbreaker', entity: 'Stormbreaker', label: 'Stormbreaker (+24% More)', icon: 'passive-lightning' as PoE2IconKind },
              ].map((item) => {
                const k = item.key as keyof GearAndPassiveState;
                return (
                  <label
                    key={item.key}
                    onMouseEnter={(e) => showTooltip(item.entity, e.clientX, e.clientY)}
                    onMouseMove={(e) => moveTooltip(e.clientX, e.clientY)}
                    onMouseLeave={hideTooltip}
                    className="flex items-center gap-2.5 py-2 px-2.5 rounded-lg bg-[#141d31] border border-[#1f2c45] cursor-pointer hover:border-[#2c3f63]"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(gearState[k])}
                      onChange={(e) => updateField(k, e.target.checked as never)}
                      className="w-4 h-4 accent-[#6ec4f2] shrink-0"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        openEntry(item.entity);
                      }}
                      title={`Pokaż opis: ${item.entity}`}
                      className="shrink-0 cursor-pointer"
                    >
                      <PoE2EntityIcon kind={item.icon} size={18} />
                    </button>
                    <span className="text-xs text-[#e6edf8]">{item.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Multiplier Breakdown + Save Benchmark */}
        <div className="lg:col-span-5 bg-[#101727] border border-[#1f2c45] rounded-xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <h3 className="font-display text-lg text-[#eef2f9]">Rozkład mnożników obrażeń</h3>
            <div className="space-y-3.5">
              {breakdownRows.map((row) => {
                const num = typeof row.mult === 'number' ? row.mult : result.breakdown.baseScaled;
                const widthPct = Math.min(100, Math.max(8, (num / row.max) * 100));
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#90a1c4]">{row.label}</span>
                      <span className="font-mono-num text-[#eef2f9] font-medium">{row.value}</span>
                    </div>
                    <div className="h-1.5 w-full bg-[#17223a] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#6ec4f2] transition-all duration-150"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#1f2c45] space-y-3">
            <div className="text-xs text-[#90a1c4]">
              {isSignedIn
                ? 'Zapisz ten wynik testu na swoim koncie (Firestore):'
                : 'Zaloguj się w zakładce Postęp lub zapisz lokalnie:'}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={benchLabel}
                onChange={(e) => setBenchLabel(e.target.value)}
                placeholder={`np. ${activeSkill.name} +5 kostur`}
                className="flex-1 bg-[#0d121f] border border-[#1f2c45] rounded-lg px-3 py-2 text-xs text-[#eef2f9] focus:outline-none focus:border-[#6ec4f2]"
              />
              <button
                type="button"
                onClick={handleSaveBench}
                className="px-4 py-2 text-xs font-medium bg-[#6ec4f2] text-[#090d16] rounded-lg hover:bg-[#8ed3f8] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                Zapisz test
              </button>
            </div>
            {saveStatus && <p className="text-xs text-[#7ec296]">{saveStatus}</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

const SliderRow: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix: string;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, step = 1, suffix, onChange }) => (
  <label className="block space-y-1.5">
    <div className="flex justify-between text-xs">
      <span className="text-[#90a1c4]">{label}</span>
      <span className="font-mono-num text-[#6ec4f2] font-medium">
        {value}{suffix}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-[#6ec4f2] cursor-pointer"
    />
  </label>
);
