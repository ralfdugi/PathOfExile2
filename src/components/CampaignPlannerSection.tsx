import React, { useEffect, useMemo, useState } from 'react';
import { CheckSquare, Download, Flag, Pause, Play, RotateCcw, Square } from 'lucide-react';
import {
  CAMPAIGN_ACTS,
  generatePoE2LootFilterText,
  type LootFilterConfig,
} from '../data/poe2CampaignData';
import type { BuildRoute } from '../lib/poe2Math';

interface Props {
  activeRoute: BuildRoute;
  checkedIds: string[];
  onToggleCheck: (id: string) => void;
  splitsSec: Record<number, number>;
  onSaveSplit: (act: number, sec: number) => void;
  onResetSplits: () => void;
}

function formatTime(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const CampaignPlannerSection: React.FC<Props> = ({
  activeRoute,
  checkedIds,
  onToggleCheck,
  splitsSec,
  onSaveSplit,
  onResetSplits,
}) => {
  const [selectedAct, setSelectedAct] = useState(1);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [running, setRunning] = useState(false);

  const [filterCfg, setFilterCfg] = useState<LootFilterConfig>({
    strictness: 'campaign',
    route: activeRoute,
    highlightStaffWand: true,
    highlightEsBases: true,
    highlightSkillGems: true,
    hideNormalWeapons: false,
    minCurrencyTier: 'all',
  });

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [running]);

  const actData = useMemo(
    () => CAMPAIGN_ACTS.find((a) => a.act === selectedAct) ?? CAMPAIGN_ACTS[0],
    [selectedAct]
  );

  const totalTasks = useMemo(
    () => CAMPAIGN_ACTS.reduce((s, a) => s + a.checklist.length, 0),
    []
  );
  const doneTasks = useMemo(
    () => CAMPAIGN_ACTS.reduce((s, a) => s + a.checklist.filter((c) => checkedIds.includes(c.id)).length, 0),
    [checkedIds]
  );

  const filterText = useMemo(() => generatePoE2LootFilterText(filterCfg), [filterCfg]);

  const handleDownloadFilter = () => {
    const blob = new Blob([filterText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `poe2-metahub-${filterCfg.route}-${filterCfg.strictness}.filter`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-6 animate-panel">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#6ec4f2] tracking-wide mb-1">Kampania & Tempo · Akt 1–6</p>
          <h2 className="font-display text-2xl md:text-3xl text-[#eef2f9]">Planer Kampanii, Timer i Filtr Lootu</h2>
        </div>

        {/* Live Split Timer Bar */}
        <div className="bg-[#101727] border border-[#2c3f63] rounded-xl px-4 py-2.5 flex flex-wrap items-center gap-3">
          <div className="font-mono-num text-xl font-semibold text-[#e8d474]">
            {formatTime(elapsedSec)}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="px-2.5 py-1.5 text-xs font-semibold bg-[#6ec4f2] text-[#090d16] rounded-lg flex items-center gap-1 cursor-pointer"
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {running ? 'Pauza' : 'Start'}
            </button>
            <button
              type="button"
              onClick={() => onSaveSplit(selectedAct, elapsedSec)}
              className="px-2.5 py-1.5 text-xs font-medium bg-[#141d31] border border-[#2c3f63] text-[#eef2f9] rounded-lg hover:border-[#e8d474] flex items-center gap-1 cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5 text-[#e8d474]" />
              Zapisz split A{selectedAct}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setElapsedSec(0);
              }}
              title="Resetuj stoper"
              aria-label="Resetuj stoper"
              className="p-1.5 bg-[#141d31] border border-[#1f2c45] text-[#90a1c4] rounded-lg hover:text-[#eef2f9] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Progress & Act Tabs */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-[#90a1c4]">
          <span>Ukończone stałe bonusy kampanii</span>
          <span className="font-mono-num text-[#7ec296] font-semibold">{doneTasks}/{totalTasks}</span>
        </div>
        <div className="h-1.5 rounded-full bg-[#17223a] overflow-hidden">
          <div
            className="h-full bg-[#7ec296] transition-all duration-200"
            style={{ width: `${Math.round((doneTasks / Math.max(1, totalTasks)) * 100)}%` }}
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {CAMPAIGN_ACTS.map((a) => {
            const actDone = a.checklist.filter((c) => checkedIds.includes(c.id)).length;
            const active = a.act === selectedAct;
            const split = splitsSec[a.act];
            return (
              <button
                key={a.act}
                type="button"
                onClick={() => setSelectedAct(a.act)}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#17233b] border-[#6ec4f2]'
                    : 'bg-[#0d121f] border-[#1f2c45] hover:border-[#2c3f63]'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#eef2f9]">Akt {a.act}</span>
                  <span className="font-mono-num text-[10px] text-[#7ec296]">{actDone}/{a.checklist.length}</span>
                </div>
                <div className="text-[11px] text-[#7f90b3] mt-0.5 font-mono-num">
                  poz. {a.zoneLevel} · cel {a.targetMinutes}m
                </div>
                {split !== undefined && (
                  <div className="text-[10px] font-mono-num text-[#e8d474] mt-1">
                    Split: {formatTime(split)}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Act Details + Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 bg-[#101727] border border-[#1f2c45] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-xl text-[#eef2f9]">{actData.title}</h3>
              <p className="text-xs text-[#90a1c4]">Poziom stref: {actData.zoneLevel} · Docelowy czas: {actData.targetMinutes} min</p>
            </div>
            {Object.keys(splitsSec).length > 0 && (
              <button
                type="button"
                onClick={onResetSplits}
                className="text-[11px] text-[#7f90b3] hover:text-[#e17c7c] cursor-pointer"
              >
                Wyczyść splity
              </button>
            )}
          </div>

          <div className="space-y-2">
            {actData.checklist.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleCheck(item.id)}
                  className={`w-full flex items-start gap-3 p-3 rounded-lg border text-left cursor-pointer transition-colors ${
                    checked
                      ? 'bg-[#0f1d18] border-[#25493a]'
                      : 'bg-[#0d121f] border-[#1f2c45] hover:border-[#2c3f63]'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-[#7ec296] shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-[#64789e] shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className={`text-xs font-medium ${checked ? 'text-[#9ed9b6] line-through' : 'text-[#eef2f9]'}`}>
                      {item.label}
                    </div>
                    <div className="text-[11px] text-[#e8d474] mt-0.5">{item.reward}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Boss Counter Quick-Card */}
        <div className="lg:col-span-5 bg-[#101727] border border-[#1f2c45] rounded-xl p-5 space-y-3">
          <div className="text-[11px] uppercase tracking-wider text-[#ee8450] font-semibold">Karta kontry na bossa aktu</div>
          <div className="font-display text-xl text-[#eef2f9]">{actData.bossName}</div>
          <div className="text-xs text-[#90a1c4]">{actData.bossPlName} · Obrażenia: <span className="text-[#e8d474]">{actData.bossDamageType}</span></div>
          <p className="text-xs text-[#cfd8eb] leading-relaxed pt-1">{actData.bossTips}</p>
        </div>
      </div>

      {/* Loot Filter Builder & Live Drop Preview */}
      <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg text-[#eef2f9]">Generator Filtra Lootu (.filter)</h3>
            <p className="text-xs text-[#90a1c4]">Dopasuj widoczność przedmiotów na ziemi i pobierz gotowy plik dla Path of Exile 2.</p>
          </div>
          <button
            type="button"
            onClick={handleDownloadFilter}
            className="px-4 py-2 text-xs font-semibold bg-[#e8d474] text-[#090d16] rounded-lg hover:bg-[#f6de8d] flex items-center gap-1.5 cursor-pointer self-start"
          >
            <Download className="w-3.5 h-3.5" />
            Pobierz .filter
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6 space-y-3 text-xs">
            <div className="flex flex-wrap gap-2">
              {(['campaign', 'mapping', 'strict'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilterCfg((c) => ({ ...c, strictness: st }))}
                  className={`px-3 py-1.5 rounded-lg border cursor-pointer ${
                    filterCfg.strictness === st
                      ? 'bg-[#6ec4f2] text-[#090d16] border-[#6ec4f2] font-semibold'
                      : 'bg-[#0d121f] text-[#cfd8eb] border-[#1f2c45]'
                  }`}
                >
                  {st === 'campaign' ? 'Kampania' : st === 'mapping' ? 'Mapy' : 'Rygorystyczny'}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {([
                { k: 'highlightStaffWand', label: 'Podświetl kostury/różdżki/focusy' },
                { k: 'highlightEsBases', label: 'Podświetl bazy Energy Shield (CI)' },
                { k: 'highlightSkillGems', label: 'Podświetl klejnoty Skill/Support' },
                { k: 'hideNormalWeapons', label: 'Ukryj niskie białe bronie' },
              ] as const).map((t) => (
                <label key={t.k} className="flex items-center gap-2 p-2.5 rounded-lg bg-[#0d121f] border border-[#1f2c45] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filterCfg[t.k]}
                    onChange={(e) => setFilterCfg((c) => ({ ...c, [t.k]: e.target.checked }))}
                    className="accent-[#6ec4f2]"
                  />
                  <span className="text-[#cfd8eb]">{t.label}</span>
                </label>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[#90a1c4]">Minimalna waluta:</span>
              {(['all', 'regal', 'exalted'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setFilterCfg((c) => ({ ...c, minCurrencyTier: tier }))}
                  className={`px-2.5 py-1 rounded border cursor-pointer ${
                    filterCfg.minCurrencyTier === tier
                      ? 'bg-[#17233b] border-[#e8d474] text-[#e8d474]'
                      : 'bg-[#0d121f] border-[#1f2c45] text-[#90a1c4]'
                  }`}
                >
                  {tier === 'all' ? 'Wszystkie' : tier === 'regal' ? 'Regal+' : 'Exalted+'}
                </button>
              ))}
            </div>
          </div>

          {/* Live Ground Drop Label Preview */}
          <div className="lg:col-span-6 bg-[#070a11] border border-[#1f2c45] rounded-xl p-5 space-y-2.5 flex flex-col items-center">
            <div className="text-[10px] uppercase tracking-wider text-[#64789e] self-start">Podgląd etykiet na ziemi</div>
            <div className="px-4 py-1.5 text-sm font-bold tracking-wide bg-white text-[#e02424] border-2 border-[#e02424] rounded">
              DIVINE ORB
            </div>
            <div className="px-3.5 py-1 text-xs font-semibold bg-[#350d0d] text-[#af6025] border border-[#af6025] rounded">
              Evergaze (Unique Amulet)
            </div>
            {filterCfg.minCurrencyTier !== 'exalted' && (
              <div className="px-3 py-1 text-xs font-medium bg-[#18140c] text-[#e8d474] border border-[#e8d474] rounded">
                Regal Orb
              </div>
            )}
            {filterCfg.highlightStaffWand && (
              <div className="px-3 py-1 text-xs font-medium bg-[#0c1729] text-[#6ec4f2] border border-[#6ec4f2] rounded">
                Voltaic Staff (Rare)
              </div>
            )}
            {filterCfg.highlightEsBases && (
              <div className="px-3 py-1 text-xs font-medium bg-[#1a1026] text-[#c78ef5] border border-[#c78ef5] rounded">
                Vile Robe (ES Base)
              </div>
            )}
            {filterCfg.highlightSkillGems && (
              <div className="px-3 py-1 text-xs font-medium bg-[#0f1d18] text-[#7ec296] border border-[#7ec296] rounded">
                Uncut Skill Gem (Level 14)
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
