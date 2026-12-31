import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Menu, Search, Swords } from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { EntityInspectorProvider } from './components/EntityInspector';
import { AppSidebar, getNavItem, type PageId } from './components/AppSidebar';
import { QuickSearchModal } from './components/QuickSearchModal';
import { BuildCreatorSection } from './components/BuildCreatorSection';
import { CompareABSection } from './components/CompareABSection';
import { DefenseCalculatorSection } from './components/DefenseCalculatorSection';
import { CraftingSimulatorSection } from './components/CraftingSimulatorSection';
import { CampaignPlannerSection } from './components/CampaignPlannerSection';
import { SkillStage3DSection } from './components/SkillStage3DSection';
import { ClassGallery3DSection } from './components/ClassGallery3DSection';
import { ItemInspector3DSection, type InspectModelKind } from './components/ItemInspector3DSection';
import { ClassGuidesSection } from './components/ClassGuidesSection';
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
  calculateDefenseEhp,
  createDefenseFromGear,
  createSnapshotFromState,
  DEFAULT_DEFENSE_INPUT,
  type BuildSnapshotAB,
  type DefenseInput,
} from './lib/poe2Defense';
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

const VALID_PAGES: PageId[] = [
  'home',
  'classes-3d',
  'creator',
  'compare',
  'defense',
  'tree',
  'arena',
  'skill-3d',
  'crafting',
  'items-3d',
  'skills',
  'campaign',
  'leveling',
  'tier',
  'class-guides',
  'ai',
  'progress',
];

const LS_KEY = 'poe2_kompendium_state_v2';

interface LocalPersistedState {
  activeRoute: BuildRoute;
  skillId: string;
  gearState: GearAndPassiveState;
  checkedIds: string[];
  savedBuilds: SavedBuildRecord[];
  benchmarks: DpsBenchmarkRecord[];
  selectedClassId?: string;
  selectedAscendancyId?: string;
  sidebarCollapsed?: boolean;
  slotA?: BuildSnapshotAB | null;
  slotB?: BuildSnapshotAB | null;
  campaignSplits?: Record<number, number>;
  defenseInput?: DefenseInput;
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
    sidebarCollapsed: false,
    slotA: null,
    slotB: null,
    campaignSplits: {},
    defenseInput: { ...DEFAULT_DEFENSE_INPUT },
  };
  try {
    const raw = localStorage.getItem(LS_KEY) || localStorage.getItem('poe2_kompendium_state_v1');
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
      sidebarCollapsed: Boolean(parsed.sidebarCollapsed),
      slotA: parsed.slotA ?? null,
      slotB: parsed.slotB ?? null,
      campaignSplits: parsed.campaignSplits && typeof parsed.campaignSplits === 'object' ? parsed.campaignSplits : {},
      defenseInput:
        parsed.defenseInput && typeof parsed.defenseInput === 'object'
          ? { ...DEFAULT_DEFENSE_INPUT, ...parsed.defenseInput }
          : { ...DEFAULT_DEFENSE_INPUT },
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

export default function App() {
  const initial = useMemo(() => loadLocalState(), []);
  const [page, setPage] = useState<PageId>(() => resolveInitialPage());
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(Boolean(initial.sidebarCollapsed));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [activeRoute, setActiveRoute] = useState<BuildRoute>(initial.activeRoute);
  const [skillId, setSkillId] = useState<string>(initial.skillId);
  const [gearState, setGearState] = useState<GearAndPassiveState>(initial.gearState);
  const [defenseInput, setDefenseInput] = useState<DefenseInput>(
    initial.defenseInput ?? createDefenseFromGear(initial.gearState)
  );
  const [checkedIds, setCheckedIds] = useState<string[]>(initial.checkedIds);
  const [savedBuilds, setSavedBuilds] = useState<SavedBuildRecord[]>(initial.savedBuilds);
  const [benchmarks, setBenchmarks] = useState<DpsBenchmarkRecord[]>(initial.benchmarks);
  const [selectedClassId, setSelectedClassId] = useState<string>(initial.selectedClassId ?? DEFAULT_CLASS_ID);
  const [selectedAscendancyId, setSelectedAscendancyId] = useState<string>(
    initial.selectedAscendancyId ?? DEFAULT_ASCENDANCY_ID
  );
  const [slotA, setSlotA] = useState<BuildSnapshotAB | null>(initial.slotA ?? null);
  const [slotB, setSlotB] = useState<BuildSnapshotAB | null>(initial.slotB ?? null);
  const [campaignSplits, setCampaignSplits] = useState<Record<number, number>>(initial.campaignSplits ?? {});
  const [focusNodeId, setFocusNodeId] = useState<string | null>(null);
  const [inspectModel, setInspectModel] = useState<InspectModelKind>('staff');
  const [inspectRarity, setInspectRarity] = useState<'normal' | 'magic' | 'rare'>('rare');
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

  const showToast = useCallback((msg: string) => setToastMsg(msg), []);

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
  const defenseResult = useMemo(() => calculateDefenseEhp(defenseInput), [defenseInput]);
  const currentSnapshot = useMemo(
    () =>
      createSnapshotFromState(
        `Obecny (${ROUTE_LABELS[activeRoute]} poz. ${gearState.characterLevel})`,
        selectedClassId,
        selectedAscendancyId,
        activeRoute,
        skillId,
        gearState,
        dpsResult,
        defenseResult
      ),
    [activeRoute, defenseResult, dpsResult, gearState, selectedAscendancyId, selectedClassId, skillId]
  );

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  // Global Ctrl+K / Cmd+K Quick Search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const selectedClassObj = useMemo(() => findPoE2Class(selectedClassId), [selectedClassId]);
  const selectedAscObj = useMemo(
    () => findPoE2Ascendancy(selectedClassObj, selectedAscendancyId),
    [selectedClassObj, selectedAscendancyId]
  );

  const handleSelectClass = useCallback(
    (classId: string, defaultAscId: string) => {
      setSelectedClassId(classId);
      setSelectedAscendancyId(defaultAscId);
      const c = findPoE2Class(classId);
      showToast(`Aktywna klasa: ${c.name} (${c.plName})`);
    },
    [showToast]
  );

  const handleSelectAscendancy = useCallback((ascId: string) => {
    setSelectedAscendancyId(ascId);
  }, []);

  // Persist local state cleanly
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
        sidebarCollapsed,
        slotA,
        slotB,
        campaignSplits,
        defenseInput,
      };
      localStorage.setItem(LS_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [
    activeRoute,
    benchmarks,
    campaignSplits,
    checkedIds,
    defenseInput,
    gearState,
    savedBuilds,
    selectedAscendancyId,
    selectedClassId,
    sidebarCollapsed,
    skillId,
    slotA,
    slotB,
  ]);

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
        showToast('Pobrano archiwalną wersję offline .html.');
        return;
      }
    } catch {
      // fall through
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

  const activeNav = getNavItem(page);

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
          {/* Collapsible Grouped Sidebar + Mobile Drawer */}
          <AppSidebar
            page={page}
            collapsed={sidebarCollapsed}
            mobileOpen={mobileMenuOpen}
            onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
            onCloseMobile={() => setMobileMenuOpen(false)}
            onNavigate={(id) => navigate(id)}
          />

          <div className="flex-1 min-w-0 flex flex-col">
            {/* Clean 3-Zone Top Bar: Breadcrumbs | Quick Search | Single Primary Action */}
            <header className="sticky top-0 z-30 h-14 bg-[#0d121f]/95 border-b border-[#1f2c45] backdrop-blur-sm">
              <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    aria-label="Otwórz menu nawigacji"
                    onClick={() => setMobileMenuOpen(true)}
                    className="md:hidden p-2 rounded-lg border border-[#2c3f63] text-[#eef2f9] hover:border-[#6ec4f2] cursor-pointer shrink-0"
                  >
                    <Menu className="w-4 h-4" />
                  </button>
                  <div className="text-xs text-[#7f90b3] truncate">
                    <span>{activeNav.group}</span>
                    <span className="mx-2 text-[#3a4f78]" aria-hidden="true">/</span>
                    <span className="text-[#eef2f9] font-medium">{activeNav.label}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    className="px-3 py-1.5 text-xs bg-[#141d31] border border-[#2c3f63] text-[#9fb0d1] rounded-lg hover:border-[#6ec4f2] hover:text-[#eef2f9] flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Search className="w-3.5 h-3.5 text-[#6ec4f2]" />
                    <span className="hidden sm:inline">Szukaj</span>
                    <span className="hidden sm:inline font-mono-num text-[10px] text-[#64789e]">Ctrl+K</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('arena')}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-[#6ec4f2] text-[#090d16] rounded-lg hover:bg-[#8ed3f8] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Swords className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Arena 3D</span>
                  </button>
                </div>
              </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
              {/* Compact Active Build Context Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#172136] text-xs">
                <div className="flex flex-wrap items-center gap-2 text-[#90a1c4] font-mono-num">
                  <button
                    type="button"
                    onClick={() => navigate('classes-3d')}
                    className="text-[#eef2f9] hover:text-[#6ec4f2] font-sans font-medium cursor-pointer"
                  >
                    {selectedClassObj.name}
                    {selectedAscObj ? ` → ${selectedAscObj.name}` : ''}
                  </button>
                  <span aria-hidden="true">·</span>
                  <span>{ROUTE_LABELS[activeRoute]}</span>
                  <span aria-hidden="true">·</span>
                  <span>poz. {gearState.characterLevel}</span>
                </div>
                <div className="flex flex-wrap items-center gap-3 font-mono-num">
                  <span className="text-[#e8d474]">DPS {dpsResult.totalDps.toLocaleString('pl-PL')}</span>
                  <button
                    type="button"
                    onClick={() => navigate('defense')}
                    className="text-[#7ec296] hover:underline cursor-pointer"
                  >
                    EHP {defenseResult.overallEhp.toLocaleString('pl-PL')}
                  </button>
                  <span className={defenseResult.ciReady ? 'text-[#c78ef5]' : 'text-[#64789e]'}>
                    CI: {defenseResult.ciReady ? 'Gotowe' : `${defenseResult.ciReadinessScore}%`}
                  </span>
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

              {page === 'classes-3d' && (
                <ClassGallery3DSection
                  selectedClassId={selectedClassId}
                  selectedAscendancyId={selectedAscendancyId}
                  onSelectClass={handleSelectClass}
                  onOpenGuides={() => navigate('class-guides')}
                />
              )}

              {page === 'creator' && (
                <BuildCreatorSection
                  selectedClassId={selectedClassId}
                  selectedAscendancyId={selectedAscendancyId}
                  activeRoute={activeRoute}
                  skillId={skillId}
                  gearState={gearState}
                  onSelectClass={handleSelectClass}
                  onSelectRoute={handleSelectRoute}
                  onSelectSkill={setSkillId}
                  onChangeGearState={setGearState}
                  onSaveBuild={handleSaveBuild}
                  onSendToCompare={(slot, snap) => {
                    if (slot === 'A') setSlotA(snap);
                    else setSlotB(snap);
                    showToast(`Zapisano build do slotu ${slot} w Porównywarce A/B.`);
                    navigate('compare');
                  }}
                  onNavigate={navigate}
                />
              )}

              {page === 'compare' && (
                <CompareABSection
                  slotA={slotA}
                  slotB={slotB}
                  currentSnapshot={currentSnapshot}
                  onSetSlotA={setSlotA}
                  onSetSlotB={setSlotB}
                  onSwap={() => {
                    setSlotA(slotB);
                    setSlotB(slotA);
                  }}
                />
              )}

              {page === 'defense' && (
                <DefenseCalculatorSection
                  defense={defenseInput}
                  onChangeDefense={setDefenseInput}
                  onApplyCiToBuild={() => {
                    setGearState((prev) => ({
                      ...prev,
                      life: 1,
                      energyShield: defenseInput.energyShield,
                      fireRes: 75,
                      coldRes: 75,
                      lightningRes: 75,
                    }));
                    showToast('Zastosowano parametry CI do aktywnego buildu.');
                  }}
                />
              )}

              {page === 'tree' && (
                <PassiveTreeView
                  characterLevel={gearState.characterLevel}
                  focusNodeId={focusNodeId}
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

              {page === 'skill-3d' && (
                <SkillStage3DSection
                  initialSkillId={skillId}
                  onTryInArena={(id) => {
                    setSkillId(id);
                    navigate('arena');
                  }}
                />
              )}

              {page === 'crafting' && (
                <CraftingSimulatorSection
                  onInspectIn3D={(modelKind, rarity) => {
                    setInspectModel(modelKind);
                    setInspectRarity(rarity);
                    navigate('items-3d');
                  }}
                  onSaveCraftBonusToCompare={(label, spellLvls, spellDmg, castSpd, esBonus) => {
                    const modded = {
                      ...gearState,
                      spellLevels: Math.min(12, gearState.spellLevels + Math.max(0, spellLvls - 2)),
                      spellDamagePct: Math.min(600, gearState.spellDamagePct + spellDmg),
                      castSpeedPct: Math.min(160, gearState.castSpeedPct + castSpd),
                      energyShield: Math.min(8000, gearState.energyShield + esBonus),
                    };
                    const modDps = calculatePoE2Dps(skillId, modded);
                    const snap = createSnapshotFromState(
                      label,
                      selectedClassId,
                      selectedAscendancyId,
                      activeRoute,
                      skillId,
                      modded,
                      modDps
                    );
                    if (!slotA) setSlotA(currentSnapshot);
                    setSlotB(snap);
                    showToast('Wysłano wycraftowany przedmiot jako Slot B w Porównywarce A/B.');
                    navigate('compare');
                  }}
                />
              )}

              {page === 'items-3d' && (
                <ItemInspector3DSection
                  initialModel={inspectModel}
                  initialRarity={inspectRarity}
                  onOpenCrafting={() => navigate('crafting')}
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

              {page === 'campaign' && (
                <CampaignPlannerSection
                  activeRoute={activeRoute}
                  checkedIds={checkedIds}
                  onToggleCheck={handleToggleCheck}
                  splitsSec={campaignSplits}
                  onSaveSplit={(act, sec) => {
                    setCampaignSplits((prev) => ({ ...prev, [act]: sec }));
                    showToast(`Zapisano czas splitu dla Aktu ${act}.`);
                  }}
                  onResetSplits={() => {
                    setCampaignSplits({});
                    showToast('Wyczyszczono zapisane splity.');
                  }}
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

              {page === 'tier' && (
                <BuildsTierSection
                  activeRoute={activeRoute}
                  onSelectRoute={handleSelectRoute}
                  onGo={navigate}
                />
              )}

              {page === 'class-guides' && (
                <ClassGuidesSection
                  onSelectClass={handleSelectClass}
                  onNavigate={navigate}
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
              <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span>PoE2 Meta Hub · Nieoficjalny poradnik fanowski Path of Exile 2</span>
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setShowDesignGallery(true)}
                    className="text-[#6ec4f2] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    5 opcji wyglądu
                  </button>
                  <span>Sceny 3D działają lokalnie w Three.js (WebGL).</span>
                </div>
              </div>
            </footer>
          </div>

          <QuickSearchModal
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            onNavigate={navigate}
            onSelectClass={handleSelectClass}
            onSelectSkill={setSkillId}
            onFocusNode={(nodeId) => setFocusNodeId(nodeId)}
          />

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
