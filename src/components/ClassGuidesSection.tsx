import React, { useState } from 'react';
import { ArrowRight, Users } from 'lucide-react';
import { DETAILED_CLASS_GUIDES, QUICK_CLASS_BLUEPRINTS } from '../data/poe2ClassGuides';
import type { PageId } from './AppSidebar';

interface Props {
  onSelectClass: (classId: string, ascId: string) => void;
  onNavigate: (page: PageId) => void;
}

export const ClassGuidesSection: React.FC<Props> = ({ onSelectClass, onNavigate }) => {
  const [selectedId, setSelectedId] = useState(DETAILED_CLASS_GUIDES[0].classId);
  const guide = DETAILED_CLASS_GUIDES.find((g) => g.classId === selectedId) ?? DETAILED_CLASS_GUIDES[0];

  return (
    <div className="space-y-6 animate-panel">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#6ec4f2] tracking-wide mb-1">Kompendium wieloklasowe · Poza Czarodziejką</p>
          <h2 className="font-display text-2xl md:text-3xl text-[#eef2f9]">Poradniki dla Innych Klas PoE2</h2>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('classes-3d')}
          className="px-4 py-2 text-xs font-medium bg-[#141d31] border border-[#2c3f63] text-[#eef2f9] rounded-lg hover:border-[#6ec4f2] flex items-center gap-1.5 cursor-pointer self-start"
        >
          <Users className="w-3.5 h-3.5 text-[#6ec4f2]" />
          Otwórz Galerię Klas 3D
        </button>
      </div>

      {/* Priority Detailed Guides Switcher */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {DETAILED_CLASS_GUIDES.map((g) => {
          const active = g.classId === guide.classId;
          return (
            <button
              key={g.classId}
              type="button"
              onClick={() => setSelectedId(g.classId)}
              className={`p-3.5 rounded-xl border text-left cursor-pointer transition-colors ${
                active
                  ? 'bg-[#17233b] border-[#6ec4f2]'
                  : 'bg-[#0d121f] border-[#1f2c45] hover:border-[#2c3f63]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-base text-[#eef2f9]">{g.className}</span>
                <span className="font-mono-num text-[11px] font-semibold" style={{ color: g.accentHex }}>
                  Tier {g.tier}
                </span>
              </div>
              <div className="text-xs text-[#90a1c4]">{g.ascName} ({g.plAscName})</div>
              <div className="text-[10px] text-[#64789e] mt-1">{g.difficulty} · {g.archetype}</div>
            </button>
          );
        })}
      </div>

      {/* Active Guide Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 bg-[#101727] border border-[#1f2c45] rounded-xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1f2c45] pb-4">
            <div>
              <h3 className="font-display text-2xl text-[#eef2f9]">
                {guide.className} · <span style={{ color: guide.accentHex }}>{guide.ascName}</span>
              </h3>
              <p className="text-xs text-[#90a1c4] mt-0.5">{guide.plClassName} → {guide.plAscName} · {guide.archetype}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                onSelectClass(guide.classId, guide.ascendancyId);
                onNavigate('creator');
              }}
              className="px-4 py-2 text-xs font-semibold bg-[#6ec4f2] text-[#090d16] rounded-lg hover:bg-[#8ed3f8] flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              Użyj w Kreatorze
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-sm text-[#cfd8eb] leading-relaxed">{guide.summary}</p>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64789e]">Główne umiejętności i wsparcia</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {guide.coreSkills.map((sk) => (
                <div key={sk.name} className="bg-[#0d121f] border border-[#1f2c45] rounded-lg p-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#eef2f9]">{sk.name}</span>
                    <span className="text-[10px] text-[#e8d474]">{sk.role}</span>
                  </div>
                  <div className="text-[11px] text-[#6ec4f2]">{sk.plName}</div>
                  <div className="text-[11px] text-[#90a1c4] pt-1">Supports: {sk.supports}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64789e]">Rotacja bojowa</h4>
              <ol className="space-y-1.5 text-xs text-[#cfd8eb] list-decimal list-inside">
                {guide.rotation.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64789e]">Kolejność Ascendancy</h4>
              <ul className="space-y-1.5 text-xs text-[#cfd8eb]">
                {guide.ascendancyOrder.map((a, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="font-mono-num text-[11px]" style={{ color: guide.accentHex }}>{i + 1}.</span>
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-5 space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64789e]">Spirit / Aury</h4>
            <ul className="space-y-1.5 text-xs text-[#cfd8eb]">
              {guide.spiritSetup.map((s) => (
                <li key={s}>• {s}</li>
              ))}
            </ul>
          </div>
          <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-5 space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64789e]">Plan obrony</h4>
            <p className="text-xs text-[#cfd8eb] leading-relaxed">{guide.defensePlan}</p>
          </div>
          <div className="bg-[#101727] border border-[#1f2c45] rounded-xl p-5 space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64789e]">Kluczowe pasywy i sprzęt</h4>
            <div className="text-xs text-[#e8d474]">{guide.keyPassives.join(' · ')}</div>
            <ul className="space-y-1 text-xs text-[#9fb0d1] pt-1">
              {guide.gearPriorities.map((g) => (
                <li key={g}>› {g}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Quick Blueprints for Remaining Active Classes */}
      <div className="bg-[#0d121f] border border-[#1f2c45] rounded-xl p-5 space-y-4">
        <h3 className="font-display text-lg text-[#eef2f9]">Szybkie schematy startowe dla pozostałych klas</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {QUICK_CLASS_BLUEPRINTS.map((bp) => (
            <div key={bp.classId} className="bg-[#101727] border border-[#1f2c45] rounded-lg p-3.5 space-y-1">
              <div className="text-xs font-semibold text-[#eef2f9]">{bp.name}</div>
              <div className="text-[11px] text-[#6ec4f2]">{bp.plName} · {bp.weapon}</div>
              <div className="text-[11px] text-[#e8d474]">{bp.style}</div>
              <p className="text-[11px] text-[#90a1c4] pt-0.5">{bp.tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
