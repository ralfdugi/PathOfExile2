export interface SkillVideoClip {
  youtubeId: string;
  title: string;
  creator: string;
  label: string;
  summary: string;
  watchUrl: string;
  embedUrl: string;
}

const makeClip = (
  youtubeId: string,
  title: string,
  creator: string,
  label: string,
  summary: string
): SkillVideoClip => ({
  youtubeId,
  title,
  creator,
  label,
  summary,
  watchUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
  embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`,
});

export const SKILL_VIDEO_CLIPS: Record<string, SkillVideoClip> = {
  spark: makeClip(
    'iGEbbkLWCvs',
    'Spark Stormweaver Build 1.0 — czyszczenie map i bossy',
    'YouTube Showcase',
    'Spark + Orb of Storms',
    'Pokaz walki Spark odbijającym się po całej arenie w połączeniu z Orb of Storms.'
  ),
  'orb-of-storms': makeClip(
    'iGEbbkLWCvs',
    'Spark + Orb of Storms Stormweaver — pełna rotacja',
    'YouTube Showcase',
    'Orb of Storms',
    'Zobacz, jak Orb of Storms wyzwala serię błyskawic przy każdym szybkim zaklęciu.'
  ),
  'ember-fusillade': makeClip(
    'Sv5Jd4JKTh0',
    'Ember Fusillade + Firestorm — Fire Stormweaver 1.0',
    'Caliath',
    'Ember Fusillade',
    'Leveling i walka z bossami z użyciem salwy żarów Ember Fusillade i Orb of Storms.'
  ),
  'frost-bomb': makeClip(
    '4zHz2L1vav0',
    'Frost Bomb — pokaz działania i Exposure (PoE2)',
    'Ginger Gaming Mentor',
    'Frost Bomb',
    'Dokładna prezentacja wybuchu Frost Bomb, opóźnienia pulsu i osłabienia odporności.'
  ),
  'flame-wall': makeClip(
    'Sv5Jd4JKTh0',
    'Ember Fusillade + Flame Wall + Firestorm (PoE2 1.0)',
    'Caliath',
    'Flame Wall',
    'Wzmocnienie pocisków przelatujących przez ścianę ognia podczas walki w kampanii.'
  ),
  firestorm: makeClip(
    'Sv5Jd4JKTh0',
    'Firestorm Stormweaver — deszcz meteorów i burst',
    'Caliath',
    'Firestorm',
    'Pokaz obszarowego ataku Firestorm w połączeniu z Ember Fusillade na bossach.'
  ),
  comet: makeClip(
    'E50ZWuxCQww',
    'CoC Comet Sorceress — Mapping Gameplay Showcase',
    'YouTube Showcase',
    'Comet (Endgame)',
    'Automatyczne uderzenia Comet czyszczące całe fale przeciwników w endgame.'
  ),
  'mana-tempest': makeClip(
    '-Et1B181Sf8',
    'Stormweaver Mechanics — Mana Tempest & Weapon Set II',
    'YouTube Showcase',
    'Mana Tempest',
    'Praktyczne użycie Mana Tempest do gwałtownego podbicia obrażeń w krótkim oknie.'
  ),
  'elemental-weakness': makeClip(
    '-Et1B181Sf8',
    'Stormweaver Deep Dive — Elemental Weakness i combo',
    'YouTube Showcase',
    'Elemental Weakness',
    'Jak łączyć klątwę Elemental Weakness i Weapon Set II na trudnych bossach.'
  ),
  'mana-remnants': makeClip(
    'vFbZ0P4f7C4',
    'COMET Stormweaver 1.0 — utrzymanie many i walka',
    'Anime Princess',
    'Mana Remnants',
    'Prezentacja pełnego buildu Stormweaver z utrzymaniem rotacji i many na mapach.'
  ),
  'sigil-of-power': makeClip(
    '-Et1B181Sf8',
    'Stormweaver Weapon Set II — Sigil of Power w walce',
    'YouTube Showcase',
    'Sigil of Power',
    'Automatyczne przełączenie na drugi kostur pod Sigil of Power przed serią ataków.'
  ),
};

export interface CombatShowcaseItem {
  id: string;
  route: 'lightning' | 'cold' | 'fire';
  skillId: string;
  title: string;
  subtitle: string;
  accent: string;
  clip: SkillVideoClip;
}

export const COMBAT_SHOWCASE_REELS: CombatShowcaseItem[] = [
  {
    id: 'reel-lightning',
    route: 'lightning',
    skillId: 'spark',
    title: 'Spark + Orb of Storms',
    subtitle: 'Błyskawice · Szybkie czyszczenie map',
    accent: '#e8d474',
    clip: SKILL_VIDEO_CLIPS.spark,
  },
  {
    id: 'reel-cold',
    route: 'cold',
    skillId: 'comet',
    title: 'Frost Bomb + Comet',
    subtitle: 'Lód · Zamrażanie i potężny burst',
    accent: '#6ec4f2',
    clip: makeClip(
      'stdgcoqwAa8',
      'Spark/Comet Sorceress — Endgame Showcase (PoE2 1.0)',
      'YouTube Showcase',
      'Spark / Comet Endgame',
      'Szybkie mapowanie i topienie bossów w endgame z automatycznym wyzwalaniem Comet.'
    ),
  },
  {
    id: 'reel-fire',
    route: 'fire',
    skillId: 'ember-fusillade',
    title: 'Flame Wall + Ember Fusillade',
    subtitle: 'Ogień · Kampania i burst bossowy',
    accent: '#ee8450',
    clip: SKILL_VIDEO_CLIPS['ember-fusillade'],
  },
];

export const BOSS_ROTATION_VIDEO: SkillVideoClip = makeClip(
  'vFbZ0P4f7C4',
  'Pełny poradnik walki Stormweaver (Leveling → Endgame Comet)',
  'Anime Princess',
  'Rotacja i walka z bossami',
  'Zobacz sekwencję rzucania zaklęć i poruszania się Czarodziejką podczas walki na żywo.'
);
