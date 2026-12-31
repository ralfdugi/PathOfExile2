import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Compass,
  Download,
  Flame,
  LayoutDashboard,
  Menu,
  Shield,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { EntityInspectorProvider } from './components/EntityInspector';
import { Arena3DSection } from './components/Arena3DSection';
import { AILabSection } from './components/AILabSection';
import { PassiveTreeView } from './components/PassiveTreeView';
import {
  DesignOptionsShowcase,
  renderDesignOption,
  type DesignOptionId,
} from './components/DesignOptionsShowcase';
import {
  BuildsTierSection,
  HomeSection,
  LevelingPlannerSection,
  ProgressSourcesSection,
  SkillsGearSection,
} from './components/GuideSections';
import {
  calculatePoE2Dps,
  DEFAULT_GEAR_BY_STAGE,
  type BuildRoute,
  type DpsResult,
  type GearAndPassiveState,
} from './lib/poe2Math';
import {
  auth,
  deleteUserBuild,
  fetchDpsBenchmarks,
  fetchUserBuilds,
  loadProgressFromFirestore,
  saveBuildToFirestore,
  saveDpsBenchmarkToFirestore,
  saveProgressToFirestore,
  signInWithGooglePopup,
  signOutUser,
  testConnection,
  type DpsBenchmarkRecord,
  type SavedBuildRecord,
} from './lib/firebase';
import { buildStandaloneCompendiumHtml } from './lib/exportHtml';
import type { PassiveNodeItem } from './data/poe2Data';
import {
  DEFAULT_ASCENDANCY_ID,
  DEFAULT_CLASS_ID,
  findPoE2Ascendancy,
  findPoE2Class,
} from './data/poe2Classes';

type PageId = 'home' | 'tier' | 'leveling' | 'skills' | 'tree' | 'arena' | 'ai' | 'progress';

const VALID_PAGES: PageId[] = [
  'home',
  'tier',
  'leveling',
  'skills',
  'tree',
  'arena',
  'ai',
  'progress',
];

const LS_KEY = 'poe2_kompendium_state_v1';

interface LocalPersistedState {
  activeRoute: BuildRoute;
  skillId: string;
  gearState: GearAndPassiveState;
  checkedIds: string[];
  savedBuilds: SavedBuildRecord[];
  benchmarks: DpsBenchmarkRecord[];
  selectedClassId?: string;
  selectedAscendancyId?: string;
}

function loadLocalState(): LocalPersistedState {
  const fallback: LocalPersistedState = {
    activeRoute: 'lightning',
    skillId: 'spark',
    gearState: { ...DEFAULT_GEAR_BY_STAGE.early },
    checkedIds: [],
    savedBuilds: [],
    benchmarks: [],
    selectedClassId: DEFAULT_CLASS_ID,
    selectedAscendancyId: DEFAULT_ASCENDANCY_ID,
  };
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<LocalPersistedState>;
    const route: BuildRoute =
      parsed.activeRoute === 'cold' || parsed.activeRoute === 'fire' || parsed.activeRoute === 'lightning'
        ? parsed.activeRoute
        : 'lightning';
    const cls = findPoE2Class(typeof parsed.selectedClassId === 'string' ? parsed.selectedClassId : undefined);
    const asc = findPoE2Ascendancy(
      cls,
      typeof parsed.selectedAscendancyId === 'string' ? parsed.selectedAscendancyId : undefined
    );
    return {
      activeRoute: route,
      skillId: typeof parsed.skillId === 'string' && parsed.skillId ? parsed.skillId : 'spark',
      gearState:
        parsed.gearState && typeof parsed.gearState === 'object'
          ? { ...DEFAULT_GEAR_BY_STAGE.early, ...parsed.gearState }
          : { ...DEFAULT_GEAR_BY_STAGE.early },
      checkedIds: Array.isArray(parsed.checkedIds) ? parsed.checkedIds : [],
      savedBuilds: Array.isArray(parsed.savedBuilds) ? parsed.savedBuilds : [],
      benchmarks: Array.isArray(parsed.benchmarks) ? parsed.benchmarks : [],
      selectedClassId: cls.id,
      selectedAscendancyId: asc?.id ?? '',
    };
  } catch {
    return fallback;
  }
}

function resolveInitialPage(): PageId {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'arena';
    const hash = window.location.hash.replace(/^#/, '') as PageId;
    if (VALID_PAGES.includes(hash)) return hash;
  } catch {
    // ignore
  }
  return 'home';
}

const ROUTE_LABELS: Record<BuildRoute, string> = {
  lightning: 'Błyskawice',
  cold: 'Lód',
  fire: 'Ogień',
};

const TOP_NAV_ITEMS: Array<{ id: PageId; label: string }> = [
  { id: 'home', label: 'Pulpit' },
  { id: 'tree', label: 'Drzewko' },
  { id: 'skills', label: 'Klejnoty' },
  { id: 'leveling', label: 'Leveling' },
  { id: 'ai', label: 'Laboratorium' },
];

const SIDE_RAIL_ITEMS: Array<{ id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Pulpit Meta Hub', icon: LayoutDashboard },
  { id: 'tree', label: 'Radialne drzewko pasywne', icon: Compass },
  { id: 'skills', label: 'Umiejętności i animacje', icon: Flame },
  { id: 'leveling', label: 'Leveling 5–90 i bossy', icon: Shield },
  { id: 'arena', label: 'Arena Testowa 3D', icon: Swords },
  { id: 'ai', label: 'Laboratorium AI', icon: Sparkles },
  { id: 'progress', label: 'Postęp i eksport HTML', icon: BookOpen },
];

export default function App() {
  const initial = useMemo(() => loadLocalState(), []);
  const [page, setPage] = useState<PageId>(() => resolveInitialPage());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [activeRoute, setActiveRoute] = useState<BuildRoute>(initial.activeRoute);
  const [skillId, setSkillId] = useState<string>(initial.skillId);
  const [gearState, setGearState] = useState<GearAndPassiveState>(initial.gearState);
  const [checkedIds, setCheckedIds] = useState<string[]>(initial.checkedIds);
  const [savedBuilds, setSavedBuilds] = useState<SavedBuildRecord[]>(initial.savedBuilds);
  const [benchmarks, setBenchmarks] = useState<DpsBenchmarkRecord[]>(initial.benchmarks);
  const [selectedClassId, setSelectedClassId] = useState<string>(initial.selectedClassId ?? DEFAULT_CLASS_ID);
  const [selectedAscendancyId, setSelectedAscendancyId] = useState<string>(
    initial.selectedAscendancyId ?? DEFAULT_ASCENDANCY_ID
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [previewOptionParam] = useState<DesignOptionId | null>(() => {
    try {
      const p = Number(new URLSearchParams(window.location.search).get('previewOption'));
      if (p >= 1 && p <= 5) return p as DesignOptionId;
    } catch {
      // ignore
    }
    return null;
  });
  const [showDesignGallery, setShowDesignGallery] = useState<boolean>(false);
  const [selectedDesignOption, setSelectedDesignOption] = useState<DesignOptionId | null>(3);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  const handleSelectDesignOption = useCallback(
    (id: DesignOptionId) => {
      setSelectedDesignOption(id);
      try {
        localStorage.setItem('poe2_chosen_design_option', String(id));
      } catch {
        // ignore
      }
      showToast(`Wybrano Opcję ${id} — potwierdź w czacie, aby zastosować w całej aplikacji.`);
    },
    [showToast]
  );

  const dpsResult = useMemo(() => calculatePoE2Dps(skillId, gearState), [skillId, gearState]);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const selectedClassObj = useMemo(() => findPoE2Class(selectedClassId), [selectedClassId]);
  const selectedAscObj = useMemo(
    () => findPoE2Ascendancy(selectedClassObj, selectedAscendancyId),
    [selectedClassObj, selectedAscendancyId]
  );

  const handleSelectClass = useCallback((classId: string, defaultAscId: string) => {
    setSelectedClassId(classId);
    setSelectedAscendancyId(defaultAscId);
  }, []);

  const handleSelectAscendancy = useCallback((ascId: string) => {
    setSelectedAscendancyId(ascId);
  }, []);

  // Persist local state whenever key values change
  useEffect(() => {
    try {
      const payload: LocalPersistedState = {
        activeRoute,
        skillId,
        gearState,
        checkedIds,
        savedBuilds,
        benchmarks,
        selectedClassId,
        selectedAscendancyId,
      };
      localStorage.setItem(LS_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [activeRoute, skillId, gearState, checkedIds, savedBuilds, benchmarks, selectedClassId, selectedAscendancyId]);

  // Hash navigation sync
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#/, '') as PageId;
      if (VALID_PAGES.includes(hash)) {
        setPage(hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((target: string) => {
    const next: PageId = VALID_PAGES.includes(target as PageId) ? (target as PageId) : 'home';
    setPage(next);
    setMobileMenuOpen(false);
    if (window.location.hash !== `#${next}`) {
      window.history.pushState(null, '', `#${next}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Firebase bootstrap & auth subscription
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (!u) return;
      try {
        const [remoteProgress, remoteBuilds, remoteBench] = await Promise.all([
          loadProgressFromFirestore(u.uid),
          fetchUserBuilds(u.uid),
          fetchDpsBenchmarks(u.uid),
        ]);
        if (remoteProgress) {
          setActiveRoute(remoteProgress.activeRoute);
          setGearState((prev) => ({ ...prev, characterLevel: remoteProgress.currentLevel }));
          setCheckedIds(remoteProgress.checkedIds);
        }
        if (remoteBuilds.length > 0) setSavedBuilds(remoteBuilds);
        if (remoteBench.length > 0) setBenchmarks(remoteBench);
      } catch (err) {
        console.warn('Nie udało się zsynchronizować danych z chmurą:', err);
      }
    });
    return () => unsub();
  }, []);

  const syncProgressRemote = useCallback(
    (nextRoute: BuildRoute, nextLevel: number, nextChecked: string[]) => {
      if (!user) return;
      void saveProgressToFirestore(user.uid, nextRoute, nextLevel, nextChecked).catch((err) => {
        console.warn('Błąd zapisu postępu w chmurze:', err);
      });
    },
    [user]
  );

  const handleSelectRoute = useCallback(
    (r: BuildRoute) => {
      setActiveRoute(r);
      const defaultSkill = r === 'cold' ? 'frost-bomb' : r === 'fire' ? 'ember-fusillade' : 'spark';
      setSkillId(defaultSkill);
      syncProgressRemote(r, gearState.characterLevel, checkedIds);
    },
    [checkedIds, gearState.characterLevel, syncProgressRemote]
  );

  const handleChangeLevel = useCallback(
    (lvl: number) => {
      setGearState((prev) => ({ ...prev, characterLevel: lvl }));
      syncProgressRemote(activeRoute, lvl, checkedIds);
    },
    [activeRoute, checkedIds, syncProgressRemote]
  );

  const handleToggleCheck = useCallback(
    (id: string) => {
      setCheckedIds((prev) => {
        const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
        syncProgressRemote(activeRoute, gearState.characterLevel, next);
        return next;
      });
    },
    [activeRoute, gearState.characterLevel, syncProgressRemote]
  );

  const handleClearChecks = useCallback(() => {
    setCheckedIds([]);
    syncProgressRemote(activeRoute, gearState.characterLevel, []);
  }, [activeRoute, gearState.characterLevel, syncProgressRemote]);

  const handleSaveBuild = useCallback(
    async (name: string, notes: string) => {
      const recordBase = {
        name,
        route: activeRoute,
        level: gearState.characterLevel,
        skillId,
        notes,
        spellLevels: gearState.spellLevels,
        spellDamagePct: gearState.spellDamagePct,
        castSpeedPct: gearState.castSpeedPct,
        critChancePct: Math.min(100, dpsResult.effectiveCritChance),
        penetrationPct: gearState.penetrationPct,
        estimatedDps: dpsResult.totalDps,
      };
      if (user) {
        const created = await saveBuildToFirestore(user.uid, recordBase);
        setSavedBuilds((prev) => [created, ...prev].slice(0, 25));
      } else {
        const localRec: SavedBuildRecord = {
          id: `local-${Date.now()}`,
          ownerId: 'local',
          ...recordBase,
        };
        setSavedBuilds((prev) => [localRec, ...prev].slice(0, 25));
      }
      showToast('Zapisano konfigurację builda.');
    },
    [activeRoute, dpsResult.effectiveCritChance, dpsResult.totalDps, gearState, showToast, skillId, user]
  );

  const handleDeleteBuild = useCallback(
    async (id: string) => {
      try {
        if (user && !id.startsWith('local-')) {
          await deleteUserBuild(user.uid, id);
        }
        setSavedBuilds((prev) => prev.filter((b) => b.id !== id));
        showToast('Usunięto zapisany build.');
      } catch {
        showToast('Nie udało się usunąć builda z chmury.');
      }
    },
    [showToast, user]
  );

  const handleExportHtml = useCallback(async () => {
    try {
      const res = await fetch('/poe2-czarodziejka-kompendium.html', { cache: 'no-store' });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'poe2-czarodziejka-kompendium.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast('Pobrano kompletny plik offline .html z osadzonymi grafikami i animacjami.');
        return;
      }
    } catch {
      // fall through to dynamic export
    }
    const html = buildStandaloneCompendiumHtml({
      activeRoute,
      characterLevel: gearState.characterLevel,
      checkedIds,
      savedBuilds,
      benchmarks,
    });
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'poe2-czarodziejka-kompendium.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Wygenerowano i pobrano plik .html.');
  }, [activeRoute, benchmarks, checkedIds, gearState.characterLevel, savedBuilds, showToast]);

  const handleLoadBuild = useCallback(
    (b: SavedBuildRecord) => {
      setActiveRoute(b.route);
      setSkillId(b.skillId || 'spark');
      setGearState((prev) => ({
        ...prev,
        characterLevel: b.level,
        spellLevels: b.spellLevels ?? prev.spellLevels,
        spellDamagePct: b.spellDamagePct ?? prev.spellDamagePct,
        castSpeedPct: b.castSpeedPct ?? prev.castSpeedPct,
        penetrationPct: b.penetrationPct ?? prev.penetrationPct,
      }));
      showToast(`Wczytano build: ${b.name}`);
      navigate('arena');
    },
    [navigate, showToast]
  );

  const handleSaveBenchmark = useCallback(
    async (label: string, result: DpsResult, skillName: string) => {
      const payload = {
        label,
        route: activeRoute,
        skillName,
        dps: result.totalDps,
        avgHit: result.avgHitAfterCrit,
        castsPerSec: result.castsPerSec,
        effectiveCrit: result.effectiveCritChance,
      };
      if (user) {
        const created = await saveDpsBenchmarkToFirestore(user.uid, payload);
        setBenchmarks((prev) => [created, ...prev].slice(0, 20));
      } else {
        const localRec: DpsBenchmarkRecord = {
          id: `local-dps-${Date.now()}`,
          ownerId: 'local',
          ...payload,
        };
        setBenchmarks((prev) => [localRec, ...prev].slice(0, 20));
      }
      showToast(`Zapisano test: ${result.totalDps.toLocaleString('pl-PL')} DPS`);
    },
    [activeRoute, showToast, user]
  );

  const handleApplyPassiveNode = useCallback(
    (node: PassiveNodeItem) => {
      setGearState((prev) => {
        const next = { ...prev };
        switch (node.id) {
          case 'raw-power':
            next.spellDamagePct = Math.min(600, prev.spellDamagePct + 20);
            break;
          case 'practiced-signs':
            next.castSpeedPct = Math.min(160, prev.castSpeedPct + 12);
            break;
          case 'elemental-force':
            next.spellDamagePct = Math.min(600, prev.spellDamagePct + 18);
            next.fireRes = Math.min(75, prev.fireRes + 8);
            next.coldRes = Math.min(75, prev.coldRes + 8);
            next.lightningRes = Math.min(75, prev.lightningRes + 8);
            break;
          case 'potent-incantation':
            next.spellDamagePct = Math.min(600, prev.spellDamagePct + 30);
            break;
          case 'secrets-orb':
            next.hasOrbOfStorms = true;
            break;
          case 'empowering-infusions':
            next.hasEmpoweringInfusion = true;
            break;
          case 'stormcharged':
            next.penetrationPct = Math.min(80, prev.penetrationPct + 18);
            next.critChancePct = Math.min(400, prev.critChancePct + 25);
            break;
          case 'stormbreaker':
            next.hasStormbreaker = true;
            break;
          case 'branching-bolts':
            next.extraElemPct = Math.min(120, prev.extraElemPct + 15);
            setSkillId('spark');
            break;
          case 'chaos-inoculation':
            next.life = 1;
            next.energyShield = Math.max(prev.energyShield, 3600);
            next.fireRes = 75;
            next.coldRes = 75;
            next.lightningRes = 75;
            break;
          default:
            next.spellDamagePct = Math.min(600, prev.spellDamagePct + 12);
        }
        return next;
      });
      showToast(`Zastosowano węzeł: ${node.name}`);
      navigate('arena');
    },
    [navigate, showToast]
  );

  const handleSignIn = useCallback(async () => {
    const signedUser = await signInWithGooglePopup();
    setUser(signedUser);
    showToast(`Zalogowano jako ${signedUser.displayName || 'Exile'}.`);
  }, [showToast]);

  const handleSignOut = useCallback(async () => {
    await signOutUser();
    setUser(null);
    showToast('Wylogowano z konta Google.');
  }, [showToast]);

  if (previewOptionParam !== null) {
    return (
      <ErrorBoundary>
        <EntityInspectorProvider
          onTryOnArena={(id) => {
            setSkillId(id);
            setShowDesignGallery(false);
            navigate('arena');
          }}
        >
          {renderDesignOption(previewOptionParam, () => {
            window.location.href = '/#arena';
          })}
        </EntityInspectorProvider>
      </ErrorBoundary>
    );
  }

  if (showDesignGallery) {
    return (
      <ErrorBoundary>
        <EntityInspectorProvider
          onTryOnArena={(id) => {
            setSkillId(id);
            setShowDesignGallery(false);
            navigate('arena');
          }}
        >
          <DesignOptionsShowcase
            selectedOption={selectedDesignOption}
            onSelectOption={handleSelectDesignOption}
            onEnterCompendium={() => setShowDesignGallery(false)}
          />
          {toastMsg && (
            <div
              role="status"
              aria-live="polite"
              className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#181d28] border border-[#d9b468] text-[#f2efe9] text-xs px-4 py-2.5 rounded-lg shadow-xl"
            >
              {toastMsg}
            </div>
          )}
        </EntityInspectorProvider>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <EntityInspectorProvider
        onTryOnArena={(id) => {
          setSkillId(id);
          navigate('arena');
        }}
      >
      <div className="min-h-screen bg-[#090d16] text-[#eef2f9] flex">
        {/* Slim Left Icon Sidebar (Meta Hub Option 3) */}
        <aside
          aria-label="Szybka nawigacja Meta Hub"
          className="hidden md:flex w-16 shrink-0 flex-col items-center py-4 gap-4 bg-[#0d121f] border-r border-[#1f2c45] sticky top-0 h-screen"
        >
          <button
            type="button"
            onClick={() => navigate('home')}
            title="PoE2 Meta Hub"
            aria-label="Przejdź do pulpitu PoE2 Meta Hub"
            className="w-10 h-10 rounded-xl bg-[#141d31] border border-[#2c3f63] flex items-center justify-center hover:border-[#6ec4f2] transition-colors cursor-pointer"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" fill="#090d16" stroke="#6ec4f2" strokeWidth="1.4" />
              <ellipse cx="12" cy="12" rx="7.5" ry="3.2" fill="none" stroke="#e8d474" strokeWidth="1.2" className="poe-spin-slow" />
              <circle cx="12" cy="12" r="3" fill="#9cd3ff" />
            </svg>
          </button>

          <div className="flex flex-col gap-2 flex-1">
            {SIDE_RAIL_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  title={item.label}
                  aria-label={item.label}
                  className={`p-2.5 rounded-lg transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1a2540] text-[#6ec4f2]'
                      : 'text-[#7f90b3] hover:bg-[#141d31] hover:text-[#eef2f9]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </button>
              );
            })}
          </div>

          <a
            href="/poe2-czarodziejka-kompendium.html"
            download="poe2-czarodziejka-kompendium.html"
            title="Pobierz jeden samodzielny plik HTML (offline)"
            aria-label="Pobierz jeden samodzielny plik HTML"
            className="p-2.5 rounded-lg text-[#e8d474] hover:bg-[#141d31] transition-colors"
          >
            <Download className="w-5 h-5" />
          </a>
        </aside>

        <div className="flex-1 min-w-0 flex flex-col">
          {/* Strict 3-Zone Top Bar (h-14, single-line, gap-8) */}
          <header className="sticky top-0 z-40 h-14 bg-[#0d121f]/95 border-b border-[#1f2c45] backdrop-blur-sm">
            <div className="max-w-[1400px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 md:gap-8">
              {/* Zone 1: Brand Wordmark */}
              <button
                type="button"
                onClick={() => navigate('home')}
                className="font-display text-lg tracking-wide text-[#eef2f9] hover:text-[#6ec4f2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                PoE2 <span className="text-[#6ec4f2]">Meta Hub</span>
              </button>

              {/* Zone 2: Primary Navigation (5 single-line links) */}
              <nav
                aria-label="Nawigacja główna"
                className="hidden md:flex items-center gap-6 shrink-0"
              >
                {TOP_NAV_ITEMS.map((item) => {
                  const active = page === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(item.id)}
                      className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active ? 'text-[#6ec4f2]' : 'text-[#9fb0d1] hover:text-[#eef2f9]'
                      }`}
                    >
                      {item.label}
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-[#6ec4f2]"
                        />
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('arena')}
                  className={`px-4 py-1.5 text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    page === 'arena'
                      ? 'bg-[#8ed3f8] text-[#090d16]'
                      : 'bg-[#6ec4f2] text-[#090d16] hover:bg-[#8ed3f8]'
                  }`}
                >
                  Arena 3D
                </button>
                <button
                  type="button"
                  aria-label={mobileMenuOpen ? 'Zamknij menu' : 'Otwórz menu'}
                  onClick={() => setMobileMenuOpen((v) => !v)}
                  className="md:hidden p-2 rounded-lg border border-[#2c3f63] text-[#eef2f9] hover:border-[#6ec4f2] cursor-pointer"
                >
                  {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Mobile Drawer */}
            {mobileMenuOpen && (
              <div className="md:hidden bg-[#0d121f] border-b border-[#1f2c45] px-4 py-3 space-y-1">
                {[
                  ...TOP_NAV_ITEMS,
                  { id: 'tier' as PageId, label: 'Tier lista buildów' },
                  { id: 'progress' as PageId, label: 'Postęp i eksport HTML' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium cursor-pointer ${
                      page === item.id
                        ? 'bg-[#1a2540] text-[#6ec4f2]'
                        : 'text-[#cfd8eb] hover:bg-[#141d31]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </header>

          {/* Main Content */}
          <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-5 md:py-6 space-y-5">
            {/* Compact Context Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#172136] text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('tier')}
                  className={`cursor-pointer transition-colors whitespace-nowrap ${
                    page === 'tier' ? 'text-[#6ec4f2] font-medium' : 'text-[#90a1c4] hover:text-[#eef2f9]'
                  }`}
                >
                  Tier lista
                </button>
                <button
                  type="button"
                  onClick={() => navigate('progress')}
                  className={`cursor-pointer transition-colors whitespace-nowrap ${
                    page === 'progress' ? 'text-[#6ec4f2] font-medium' : 'text-[#90a1c4] hover:text-[#eef2f9]'
                  }`}
                >
                  Mój postęp ({checkedIds.length}/12)
                </button>
                <a
                  href="/poe2-czarodziejka-kompendium.html"
                  download="poe2-czarodziejka-kompendium.html"
                  className="text-[#e8d474] hover:underline whitespace-nowrap"
                >
                  Plik offline .html
                </a>
              </div>
              <div className="text-[#90a1c4] font-mono-num flex flex-wrap items-center gap-2">
                <span className="text-[#cfd8eb]">
                  {selectedClassObj.name}
                  {selectedAscObj ? ` → ${selectedAscObj.name}` : ''}
                </span>
                <span aria-hidden="true">·</span>
                <span>{ROUTE_LABELS[activeRoute]}</span>
                <span aria-hidden="true">·</span>
                <span>poz. {gearState.characterLevel}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#e8d474]">{dpsResult.totalDps.toLocaleString('pl-PL')} DPS</span>
              </div>
            </div>

            {page === 'home' && (
              <HomeSection
                activeRoute={activeRoute}
                onSelectRoute={handleSelectRoute}
                onGo={navigate}
                dpsResult={dpsResult}
                gearState={gearState}
                selectedClassId={selectedClassId}
                selectedAscendancyId={selectedAscendancyId}
                onSelectClass={handleSelectClass}
                onSelectAscendancy={handleSelectAscendancy}
              />
            )}

            {page === 'tier' && (
            <BuildsTierSection
              activeRoute={activeRoute}
              onSelectRoute={handleSelectRoute}
              onGo={navigate}
            />
          )}

          {page === 'leveling' && (
            <LevelingPlannerSection
              activeRoute={activeRoute}
              onSelectRoute={handleSelectRoute}
              level={gearState.characterLevel}
              onChangeLevel={handleChangeLevel}
              gearState={gearState}
              dpsResult={dpsResult}
              onSaveBuild={handleSaveBuild}
            />
          )}

          {page === 'skills' && (
            <SkillsGearSection
              onTrySkillInArena={(id) => {
                setSkillId(id);
                navigate('arena');
              }}
            />
          )}

          {page === 'tree' && (
            <PassiveTreeView
              characterLevel={gearState.characterLevel}
              onSelectApplyBonus={handleApplyPassiveNode}
            />
          )}

          {page === 'arena' && (
            <Arena3DSection
              route={activeRoute}
              skillId={skillId}
              onChangeSkill={setSkillId}
              gearState={gearState}
              onChangeGearState={setGearState}
              onSaveBenchmark={handleSaveBenchmark}
              isSignedIn={Boolean(user)}
            />
          )}

          {page === 'ai' && (
            <AILabSection
              route={activeRoute}
              gearState={gearState}
              dpsResult={dpsResult}
              onNavigateSection={navigate}
            />
          )}

          {page === 'progress' && (
            <ProgressSourcesSection
              checkedIds={checkedIds}
              onToggleCheck={handleToggleCheck}
              onClearChecks={handleClearChecks}
              user={user}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              savedBuilds={savedBuilds}
              onDeleteBuild={handleDeleteBuild}
              onLoadBuild={handleLoadBuild}
              benchmarks={benchmarks}
              onExportHtml={() => void handleExportHtml()}
            />
          )}
        </main>

          {/* Quiet Footer */}
          <footer className="border-t border-[#172136] py-5 px-4 sm:px-6 text-xs text-[#7c8eb3]">
            <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span>PoE2 Meta Hub Czarodziejki · Nieoficjalny poradnik fanowski Path of Exile 2</span>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setShowDesignGallery(true)}
                  className="text-[#6ec4f2] hover:underline whitespace-nowrap cursor-pointer"
                >
                  5 opcji wyglądu
                </button>
                <a
                  href="/poe2-czarodziejka-kompendium.html"
                  download="poe2-czarodziejka-kompendium.html"
                  className="text-[#e8d474] hover:underline whitespace-nowrap"
                >
                  Pobierz jeden plik .html (offline)
                </a>
                <span>Dane na Arenie 3D służą do porównywania zmian sprzętu.</span>
              </div>
            </div>
          </footer>
        </div>

        {/* Subtle Toast Notification */}
        {toastMsg && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-[#141d31] border border-[#6ec4f2]/70 text-xs text-[#eef2f9] shadow-lg"
          >
            {toastMsg}
          </div>
        )}
      </div>
      </EntityInspectorProvider>
    </ErrorBoundary>
  );
}
