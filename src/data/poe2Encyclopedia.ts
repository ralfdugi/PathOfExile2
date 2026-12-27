import { ASSET_IMAGES } from './poe2Data.ts';
import type { PoE2IconKind } from '../components/PoE2Icons';
import { EXTRA_ENCYCLOPEDIA_ENTRIES } from './poe2ExtraEntries.ts';

export interface EntityStat {
  label: string;
  value: string;
}

export interface EncyclopediaEntry {
  id: string;
  name: string;
  plName: string;
  aliases: string[];
  category: 'skill' | 'passive' | 'item' | 'currency' | 'stat';
  categoryLabel: string;
  iconKind: PoE2IconKind;
  image: string;
  summary: string;
  stats: EntityStat[];
  interactions: string[];
  tip: string;
  sourceUrl?: string;
  arenaSkillId?: string;
}

const CORE_ENCYCLOPEDIA_ENTRIES: EncyclopediaEntry[] = [
  // ---- SKILLS (PoE2DB-grounded summaries) ----
  {
    id: 'frost-bomb',
    name: 'Frost Bomb',
    plName: 'Lodowa bomba',
    aliases: ['Frost Bomb'],
    category: 'skill',
    categoryLabel: 'Umiejętność · Lód / Orb',
    iconKind: 'frost-bomb',
    image: ASSET_IMAGES.frostSigil,
    summary:
      'Rzuca lodową kulę, która przez 4 sekundy pulsuje, schładza wrogów i nakłada potężne Elemental Exposure. Po wybuchu zostawia Cold Infusion do wzmocnienia innych zaklęć.',
    stats: [
      { label: 'Czas rzucania', value: '0.80 s' },
      { label: 'Cooldown / Limit', value: '6.0 s · max 1 aktywna' },
      { label: 'Elemental Exposure', value: '30% → 50% (+2% / puls)' },
      { label: 'Czas trwania Exposure', value: '8.0 s' },
      { label: 'Detonacja / Chill', value: '4.0 s · 300% more chill' },
      { label: 'Pozostałość (Remnant)', value: 'Cold Infusion po wybuchu' },
    ],
    interactions: [
      'Jeden z najważniejszych mnożników na bossy — obniża odporności wszystkich żywiołów jednocześnie.',
      'W połączeniu z Elemental Weakness drastycznie zwiększa realny DPS Spark i Ember Fusillade.',
      'Działa dobrze z Rapid Casting I, Potent Exposure i Spell Cascade.',
    ],
    tip: 'Utrzymuj Frost Bomb na aktualnym poziomie klejnotu i rzucaj na początku rotacji bossa.',
    sourceUrl: 'https://poe2db.tw/us/Frost_Bomb',
    arenaSkillId: 'frost-bomb',
  },
  {
    id: 'spark',
    name: 'Spark',
    plName: 'Iskra',
    aliases: ['Spark'],
    category: 'skill',
    categoryLabel: 'Umiejętność · Błyskawice',
    iconKind: 'spark',
    image: ASSET_IMAGES.lightning,
    summary:
      'Wypuszcza nieprzewidywalne elektryczne pociski odbijające się od ścian i przeszkód. Doskonały skill startowy w Akcie 1 oraz główny skill endgame po zdobyciu Branching Bolts.',
    stats: [
      { label: 'Czas rzucania', value: '~0.65 s (bazowy)' },
      { label: 'Cooldown', value: 'Brak (spam)' },
      { label: 'Tagi', value: 'Spell, Projectile, Lightning, Duration' },
      { label: 'Rola', value: 'Czyszczenie map + odbicia na bossach' },
    ],
    interactions: [
      'Przelatując przez Flame Wall, każda iskra otrzymuje dodatkowe obrażenia ognia.',
      'Rzucanie w zasięgu Orb of Storms wyzwala dodatkowe łańcuchy błyskawic.',
      'Najlepsze wsparcia: Projectile Acceleration, Efficiency, Considered Casting, Elemental Penetration.',
    ],
    tip: 'Na zamkniętych arenach bossów Spark zadaje znacznie wyższy DPS dzięki wielokrotnym odbiciom.',
    sourceUrl: 'https://poe2db.tw/us/Spark',
    arenaSkillId: 'spark',
  },
  {
    id: 'orb-of-storms',
    name: 'Orb of Storms',
    plName: 'Kula burzy',
    aliases: ['Orb of Storms'],
    category: 'skill',
    categoryLabel: 'Umiejętność · Błyskawice / Orb',
    iconKind: 'orb-of-storms',
    image: ASSET_IMAGES.lightning,
    summary:
      'Stawia elektryczną kulę na polu walki, która razi pobliskich wrogów za każdym razem, gdy rzucisz inne zaklęcie w jej zasięgu. Po wygaśnięciu zostawia Lightning Infusion.',
    stats: [
      { label: 'Czas rzucania', value: '~0.75 s' },
      { label: 'Tagi', value: 'Spell, AoE, Lightning, Orb, Remnant' },
      { label: 'Pozostałość (Remnant)', value: 'Lightning Infusion' },
      { label: 'Kluczowy pasyw', value: 'Secrets of the Orb (+1 limit)' },
    ],
    interactions: [
      'Genialna synergia z szybkim rzucaniem Ember Fusillade (0.40 s!) — wywołuje serię piorunów.',
      'Warto włożyć pierwszy Lesser Jeweller’s Orb właśnie w Orb of Storms.',
      'Dobre wsparcia: Overabundance I/II, Unleash, Considered Casting.',
    ],
    tip: 'Zawsze stawiaj Orb of Storms przy bossie zanim zaczniesz główną serię ataków.',
    sourceUrl: 'https://poe2db.tw/us/Orb_of_Storms',
    arenaSkillId: 'orb-of-storms',
  },
  {
    id: 'ember-fusillade',
    name: 'Ember Fusillade',
    plName: 'Salwa żarów',
    aliases: ['Ember Fusillade'],
    category: 'skill',
    categoryLabel: 'Umiejętność · Ogień / Pociski',
    iconKind: 'ember-fusillade',
    image: ASSET_IMAGES.fire,
    summary:
      'Odblokowywana od Uncut Skill Gem tier 5 (poz. 14). Jedno z najszybszych zaklęć niekanałowanych w PoE2 — wystrzeliwuje serię żarów i świetnie napędza Orb of Storms.',
    stats: [
      { label: 'Czas rzucania', value: '0.40 s (bardzo szybkie!)' },
      { label: 'Koszt many (poz. 5–20)', value: '6 → 37 many' },
      { label: 'Tagi', value: 'Projectile, AoE, Fire, Duration, Repeatable' },
      { label: 'Infuzja', value: 'Zużywa Lightning/Fire Infusion' },
    ],
    interactions: [
      'Przechodząc przez Flame Wall zyskuje płaskie obrażenia ognia na każdym pocisku.',
      'Ekstremalnie szybki cast time sprawia, że błyskawicznie aktywuje Orb of Storms.',
      'Wsparcia: Compressed Duration I/II, Swift Affliction I/II, Rapid Casting.',
    ],
    tip: 'Na poziomie 14 to największy skok DPS całej kampanii Czarodziejki.',
    sourceUrl: 'https://poe2db.tw/us/Ember_Fusillade',
    arenaSkillId: 'ember-fusillade',
  },
  {
    id: 'flame-wall',
    name: 'Flame Wall',
    plName: 'Ściana ognia',
    aliases: ['Flame Wall'],
    category: 'skill',
    categoryLabel: 'Umiejętność · Ogień / Buff',
    iconKind: 'flame-wall',
    image: ASSET_IMAGES.fire,
    summary:
      'Stawia ognistą barierę raniącą i podpalającą wrogów wewnątrz. Każdy Twój pocisk (Spark, Ember Fusillade) przechodzący przez ścianę zyskuje dodatkowe obrażenia ognia.',
    stats: [
      { label: 'Tagi', value: 'Spell, Area, Duration, Fire' },
      { label: 'Efekt na pociski', value: 'Dodatkowe płaskie obrażenia Fire' },
      { label: 'Infuzja (Lightning)', value: 'Może dodać również obrażenia Lightning' },
    ],
    interactions: [
      'Zawsze stawiaj ścianę bezpośrednio przed sobą na linii strzału do bossa.',
      'Wsparcia: Prolonged Duration I/II, Rapid Casting I/II.',
    ],
    tip: 'Nie musisz skalować ignite — liczy się darmowe płaskie obrażenie dodane do każdego pocisku.',
    sourceUrl: 'https://poe2db.tw/us/Flame_Wall',
  },
  {
    id: 'firestorm',
    name: 'Firestorm',
    plName: 'Burza ognia',
    aliases: ['Firestorm'],
    category: 'skill',
    categoryLabel: 'Umiejętność · Ogień / Storm',
    iconKind: 'firestorm',
    image: ASSET_IMAGES.fire,
    summary:
      'Sprowadza deszcz ognistych pocisków na wskazany obszar (poz. 41–90). Może zużywać wszystkie trzy rodzaje Infuzji żywiołów, zmieniając żywioł i moc deszczu.',
    stats: [
      { label: 'Czas rzucania', value: '1.40 s' },
      { label: 'Koszt many (poz. 11–20)', value: '57 → 147 many' },
      { label: 'Obrażenia (poz. 11–20)', value: '37–56 → 133–200 Fire' },
      { label: 'Promień / Limit', value: '3 m burza · 1 m uderzenie · max 1' },
      { label: 'Odstęp trafień', value: '1 hit / 0.15 s na wroga' },
      { label: 'Fire-Infused', value: '+1.5 m, 100% szybciej, 100% more DMG' },
    ],
    interactions: [
      'Fire Infusion podwaja częstotliwość i obrażenia burzy!',
      'Lightning/Cold Infusion zmieniają żywioł spadających pocisków.',
      'Wsparcia: Rising Tempest, Controlled Destruction, Considered Casting, Deliberation.',
    ],
    tip: 'Idealny dodatkowy burst na stacjonarnych bossach w Aktach 5–6.',
    sourceUrl: 'https://poe2db.tw/us/Firestorm',
    arenaSkillId: 'firestorm',
  },
  {
    id: 'comet',
    name: 'Comet',
    plName: 'Kometa',
    aliases: ['Comet'],
    category: 'skill',
    categoryLabel: 'Umiejętność · Lód / Burst',
    iconKind: 'comet',
    image: ASSET_IMAGES.cold,
    summary:
      'Zrzuca z nieba masywny odłamek lodu o ogromnych obrażeniach bazowych i wysokiej szansie krytycznej. W endgame wyzwalana automatycznie przez Cast on Elemental Ailment.',
    stats: [
      { label: 'Czas rzucania', value: '2.40 s (bardzo długi!)' },
      { label: 'Szansa krytyczna', value: '13.0%' },
      { label: 'Koszt many (poz. 11–20)', value: '67 → 173 many' },
      { label: 'Obrażenia (poz. 11–20)', value: '212–787 do 318–1181 Cold' },
      { label: 'Fire Infusion', value: 'Wyzwala mieszaną eksplozję lód + ogień' },
    ],
    interactions: [
      'Rzucenie blisko siebie powoduje automatyczny odskok postaci do tyłu.',
      'W setupie CoEA unikasz długiego cast time (2.40 s) i uruchamiasz ją seryjnie.',
      'Wsparcia: Controlled Destruction, Efficiency II, Elemental Focus, Boundless Energy II.',
    ],
    tip: 'Nie używaj ręcznie w kampanii — pełny potencjał pokazuje w endgame z wysokim Spirit.',
    sourceUrl: 'https://poe2db.tw/us/Comet',
    arenaSkillId: 'comet',
  },
  {
    id: 'sigil-of-power',
    name: 'Sigil of Power',
    plName: 'Pieczęć mocy',
    aliases: ['Sigil of Power'],
    category: 'skill',
    categoryLabel: 'Umiejętność · Buff (Set II)',
    iconKind: 'sigil-of-power',
    image: ASSET_IMAGES.frostSigil,
    summary:
      'Tworzy krąg na ziemi wzmacniający obrażenia zaklęć sojuszników stojących wewnątrz. Zyskuje do 4 etapów wraz z wydaną maną (tani Chiming Staff w Weapon Set II).',
    stats: [
      { label: 'Promień / Czas trwania', value: '3 m · 10.0–11.9 s' },
      { label: 'Maksymalne etapy', value: '4 etapy (co 50% wydanej many)' },
      { label: 'Premia na etap', value: '10–14% more Spell Damage' },
      { label: 'Odstęp etapów', value: 'min. 1.0 s' },
    ],
    interactions: [
      'W Weapon Set II z tanim Chiming Staff daje ogromny darmowy burst na start walki z bossem.',
      'Świetnie łączy się z wysokim zużyciem many Spark / Ember Fusillade.',
    ],
    tip: 'Postaw Sigil przed rozpoczęciem rotacji i trzymaj się w obrębie 3 metrów od runy.',
    sourceUrl: 'https://poe2db.tw/us/Sigil_of_Power',
  },
  {
    id: 'elemental-weakness',
    name: 'Elemental Weakness',
    plName: 'Klątwa żywiołów',
    aliases: ['Elemental Weakness'],
    category: 'skill',
    categoryLabel: 'Umiejętność · Klątwa / Debuff',
    iconKind: 'elemental-weakness',
    image: ASSET_IMAGES.frostSigil,
    summary:
      'Klątwa obszarowa obniżająca wszystkie odporności żywiołów (ogień, zimno, błyskawice) trafionych wrogów. Kluczowy mnożnik obrażeń w starciach z bossami.',
    stats: [
      { label: 'Czas trwania (poz. 7–20)', value: '8.4 → 9.0 s' },
      { label: 'Tagi', value: 'Spell, Area, Duration, Curse' },
      { label: 'Synergia', value: 'Kumuluje się z Exposure (Frost Bomb)' },
    ],
    interactions: [
      'Używaj z Weapon Set II posiadającym premię do curse magnitude.',
      'Wsparcia: Focused Curse, Expanse.',
    ],
    tip: 'Rzucaj głównie na trudnych bossów i elity — na zwykłe grupy szkoda many.',
    sourceUrl: 'https://poe2db.tw/us/Elemental_Weakness',
  },
  {
    id: 'mana-remnants',
    name: 'Mana Remnants',
    plName: 'Pozostałości many',
    aliases: ['Mana Remnants'],
    category: 'skill',
    categoryLabel: 'Umiejętność · Persistent (Spirit)',
    iconKind: 'mana-remnants',
    image: ASSET_IMAGES.lightning,
    summary:
      'Stała umiejętność rezerwująca Spirit. Zabijanie lub trafienia krytyczne we wrogów z dolegliwościami żywiołów generują kule odnawiające manę (mogące przekroczyć maksimum!).',
    stats: [
      { label: 'Szansa przy zabójstwie', value: '25% (z Elemental Ailment)' },
      { label: 'Trafienie krytyczne', value: '1 kulka co ~2 s cooldownu' },
      { label: 'Efekt specjalny', value: 'Może przepełnić maksymalną manę (overflow)' },
    ],
    interactions: [
      'Wymaga wolnego budżetu Spirit na napierśniku lub amulecie.',
      'Wsparcia: Harmonic Remnants I/II, Remnant Potency.',
    ],
    tip: 'Pomaga utrzymać ciągły ostrzał Spark i Comet bez picia mikstur.',
    sourceUrl: 'https://poe2db.tw/us/Mana_Remnants',
  },
  {
    id: 'mana-tempest',
    name: 'Mana Tempest',
    plName: 'Burza many',
    aliases: ['Mana Tempest'],
    category: 'skill',
    categoryLabel: 'Umiejętność · Błyskawice / Buff',
    iconKind: 'mana-tempest',
    image: ASSET_IMAGES.lightning,
    summary:
      'Tworzy krąg burzy gwałtownie zwiększający obrażenia zaklęć kosztem ogromnego drenażu many. Używaj krótko na okno burstu i od razu wyjdź.',
    stats: [
      { label: 'Ryzyko', value: 'Bardzo szybki drenaż many' },
      { label: 'Wsparcia', value: 'Efficiency II, Mobility' },
    ],
    interactions: ['Współgra z Open Mind i wysoką regeneracją many.'],
    tip: 'Wejdź tylko na 1–2 sekundy serii obrażeń, potem wyjdź poza krąg.',
    sourceUrl: 'https://poe2db.tw/us/Mana_Tempest',
  },

  // ---- CURRENCIES & RUNES ----
  {
    id: 'orb-of-transmutation',
    name: 'Orb of Transmutation',
    plName: 'Kula Transmutacji',
    aliases: ['Orb of Transmutation'],
    category: 'currency',
    categoryLabel: 'Waluta craftingu',
    iconKind: 'orb-transmutation',
    image: ASSET_IMAGES.orbs,
    summary:
      'Ulepsza przedmiot Normalny (biały) do Magicznego (niebieskiego), dodając 1 modyfikator. Podstawowe narzędzie wczesnej kampanii.',
    stats: [
      { label: 'Działanie', value: 'Normal → Magic (1 mod)' },
      { label: 'Kiedy używać', value: 'Akt 1–2 na dobrych bazach kosturów' },
    ],
    interactions: ['Szukaj +Level of all Spell Skills lub Spell Damage na świeżej bazie kosturu.'],
    tip: 'Zawsze podnoś białe bazy aktualnego tieru kosturu i sprawdzaj je Transmutacją.',
  },
  {
    id: 'orb-of-augmentation',
    name: 'Orb of Augmentation',
    plName: 'Kula Augmentacji',
    aliases: ['Orb of Augmentation'],
    category: 'currency',
    categoryLabel: 'Waluta craftingu',
    iconKind: 'orb-augmentation',
    image: ASSET_IMAGES.orbs,
    summary:
      'Dodaje drugi losowy modyfikator do przedmiotu Magicznego (niebieskiego), który ma tylko jeden mod.',
    stats: [
      { label: 'Działanie', value: 'Dodaje 2. mod do Magic' },
      { label: 'Priorytet', value: 'Udany niebieski kostur / buty z MS' },
    ],
    interactions: ['Używaj po udanym Orb of Transmutation przed decyzją o Regal Orb.'],
    tip: 'Dobre niebieskie buty z Movement Speed + odpornością są warte więcej niż losowy Rare.',
  },
  {
    id: 'regal-orb',
    name: 'Regal Orb',
    plName: 'Królewska Kula',
    aliases: ['Regal Orb'],
    category: 'currency',
    categoryLabel: 'Waluta craftingu',
    iconKind: 'regal-orb',
    image: ASSET_IMAGES.orbs,
    summary:
      'Ulepsza przedmiot Magiczny (niebieski) do Rzadkiego (Rare), zachowując dotychczasowe modyfikatory i dodając 1 nowy.',
    stats: [
      { label: 'Działanie', value: 'Magic → Rare (+1 mod)' },
      { label: 'Oszczędność', value: 'Rzadka wczesna waluta!' },
    ],
    interactions: ['Świetnie sprawdza się na kosturze z +poziomami zaklęć i wysokim Spell Damage.'],
    tip: 'Nie marnuj Regal Orb na bazę ze słabym startowym modem — lepiej poczekać.',
  },
  {
    id: 'exalted-orb',
    name: 'Exalted Orb',
    plName: 'Wyniosła Kula',
    aliases: ['Exalted Orb'],
    category: 'currency',
    categoryLabel: 'Waluta craftingu · Endgame',
    iconKind: 'exalted-orb',
    image: ASSET_IMAGES.orbs,
    summary:
      'Dodaje nowy losowy modyfikator do przedmiotu Rzadkiego (Rare) posiadającego wolny slot afiksu.',
    stats: [
      { label: 'Działanie', value: '+1 mod do Rare' },
      { label: 'Wartość', value: 'Wysoka — także jako waluta handlu' },
    ],
    interactions: ['Używaj głównie na silnych bazach endgame (np. Permafrost Staff, Ancestral Tiara).'],
    tip: 'W kampanii często lepiej zachować Exalted Orb na handel lub późny sprzęt.',
  },
  {
    id: 'runy',
    name: 'Runes',
    plName: 'Runy żywiołów i żelaza',
    aliases: [
      'Greater Runes', 'Greater runy', 'Runes', 'Runy', 'runy',
      'Lesser Iron / Desert / Glacial / Storm Rune',
      'Greater Iron / Desert / Glacial / Storm Rune',
      'Perfect Iron / Desert / Glacial / Storm Rune',
      'Lesser Iron', 'Greater Iron', 'Perfect Iron',
      'Desert Rune', 'Glacial Rune', 'Storm Rune', 'Iron Rune',
    ],
    category: 'currency',
    categoryLabel: 'Gniazda sprzętu · Runy',
    iconKind: 'rune',
    image: ASSET_IMAGES.orbs,
    summary:
      'Wkładane w gniazda (sockets) broni i pancerza. Zapewniają szybkie uzupełnienie odporności żywiołów (Desert=Fire, Glacial=Cold, Storm=Lightning) lub premię do obrażeń.',
    stats: [
      { label: 'Tiery', value: 'Lesser → Standard → Greater → Perfect' },
      { label: 'Zastosowanie', value: 'Łatanie braków do 75% Resistance' },
    ],
    interactions: ['W trakcie kampanii wymieniaj runy przy każdej zmianie bazy pancerza.'],
    tip: 'Trzymaj zapas Desert, Glacial i Storm Rune, aby błyskawicznie wyrównywać odporności.',
  },
  {
    id: 'lesser-jewellers-orb',
    name: "Lesser Jeweller's Orb",
    plName: 'Mniejsza Kula Jubilera',
    aliases: ["Lesser Jeweller's Orb", 'Lesser Jeweller’s Orb'],
    category: 'currency',
    categoryLabel: 'Waluta klejnotów',
    iconKind: 'jewellers-orb',
    image: ASSET_IMAGES.orbs,
    summary:
      'Odblokowuje dodatkowe (trzecie) gniazdo wsparcia (Support Gem) w aktywnym klejnocie umiejętności.',
    stats: [
      { label: 'Efekt', value: '2 → 3 sloty Support Gem' },
      { label: 'Priorytet użycia', value: '1. Orb of Storms / główny skill' },
    ],
    interactions: ['Dodatkowe gniazdo w głównym skillu to natychmiastowy skok mnożnika obrażeń.'],
    tip: 'Najpierw ulepsz Orb of Storms lub główny skill (Ember Fusillade / Spark).',
  },

  // ---- EQUIPMENT SLOTS & KEY BASES ----
  {
    id: 'kostur',
    name: 'Staff',
    plName: 'Kostur (Broń główna dwuręczna)',
    aliases: ['Broń główna (Kostur)', 'Kostur', 'kosturu', 'kosturem', 'Druidic Staff', 'Pyrophyte Staff', 'Roaring Staff', 'Ravenous Staff', 'Permafrost Staff', 'Staff'],
    category: 'item',
    categoryLabel: 'Ekwipunek · Broń główna',
    iconKind: 'staff',
    image: ASSET_IMAGES.staff,
    summary:
      'Najważniejszy slot ofensywny Czarodziejki. Szukaj +Level of all Spell Skills, +Lightning/Fire Levels, Spell Damage, Cast Speed oraz Gain Damage as Extra Elemental.',
    stats: [
      { label: 'Najlepszy mod', value: '+Level of all Spell Skills' },
      { label: 'Bazy progresji', value: 'Druidic → Pyrophyte → Roaring → Ravenous → Permafrost' },
    ],
    interactions: ['Nawet magiczny (niebieski) kostur z +2/+3 do zaklęć często bije przeciętny Rare.'],
    tip: 'Sprawdzaj handlarza w mieście po każdym awansie poziomu postaci.',
  },
  {
    id: 'chiming-staff',
    name: 'Chiming Staff',
    plName: 'Dźwięczący kostur (Zestaw II — Buff)',
    aliases: ['Chiming Staff'],
    category: 'item',
    categoryLabel: 'Ekwipunek · Weapon Set II',
    iconKind: 'chiming-staff',
    image: ASSET_IMAGES.staff,
    summary:
      'Tani drugi kostur w Weapon Set II dający dostęp do Sigil of Power bez marnowania głównego slotu ofensywnego.',
    stats: [
      { label: 'Rola', value: 'Sigil of Power + Exposure + Curse' },
      { label: 'Kiedy zdobyć', value: 'Od ~poz. 30 (Akty 3–4)' },
    ],
    interactions: ['Skonfiguruj Frost Bomb i Elemental Weakness pod Weapon Set II.'],
    tip: 'Nie musisz wydawać na niego fortuny — liczy się sam skill Sigil of Power i curse magnitude.',
  },
  {
    id: 'helm-tiara',
    name: 'Helmet / Tiara',
    plName: 'Hełm / Tiara (Energy Shield)',
    aliases: ['Hełm', 'Helmet', 'Wicker Tiara', 'Chain Tiara', 'Desert Circlet', 'Skycrown Tiara', 'Kamasan Tiara', 'Ancestral Tiara'],
    category: 'item',
    categoryLabel: 'Ekwipunek · Hełm',
    iconKind: 'helm',
    image: ASSET_IMAGES.armor,
    summary:
      'Główne źródło płaskiego Energy Shield pod przejście na Chaos Inoculation. W kampanii łącz z życiem i odpornościami.',
    stats: [
      { label: 'Priorytet', value: 'Energy Shield · Life (przed CI) · Odporności' },
      { label: 'Baza endgame', value: 'Ancestral Tiara' },
    ],
    interactions: ['Wysoka baza ES na hełmie mnoży wszystkie węzły % Energy Shield z drzewka.'],
    tip: 'Wymień hełm przed przejściem na Chaos Inoculation (cel: łącznie ≥ 3200 ES).',
  },
  {
    id: 'chest-robe',
    name: 'Body Armour / Robe',
    plName: 'Napierśnik / Szata (ES + Spirit)',
    aliases: ['Napierśnik', 'Body Armour', 'Robe', "Hexer's Robe", 'Hexer’s Robe', 'Keth Raiment', 'Luxurious Robe', 'Vile Robe', 'Sacramental Robe', 'Feathered Raiment'],
    category: 'item',
    categoryLabel: 'Ekwipunek · Napierśnik',
    iconKind: 'chest',
    image: ASSET_IMAGES.armor,
    summary:
      'Największa pula bazowego Energy Shield oraz kluczowe źródło Spirit pod persistent skille (Mana Remnants, CoEA).',
    stats: [
      { label: 'Priorytet', value: 'Wysoka ES · Spirit · Odporności · Life' },
      { label: 'Baza endgame', value: 'Feathered Raiment' },
    ],
    interactions: ['Wartościowy Spirit na szacie pozwala włączyć dodatkowe aury i triggery.'],
    tip: 'Przed CI nie rezygnuj z odporności na rzecz samej ES.',
  },
  {
    id: 'buty',
    name: 'Boots',
    plName: 'Buty (Szybkość ruchu i obrona)',
    aliases: ['Boots', 'Buty', 'butów'],
    category: 'item',
    categoryLabel: 'Ekwipunek · Buty',
    iconKind: 'boots',
    image: ASSET_IMAGES.armor,
    summary:
      'Movement Speed to bezwzględny priorytet podczas levelingu — skraca czas kampanii i ułatwia unikanie ataków bossów.',
    stats: [
      { label: 'Priorytet #1', value: 'Movement Speed (15–30%+)' },
      { label: 'Priorytet #2', value: 'Energy Shield · Odporności' },
    ],
    interactions: ['Łatwiej wyjść z Mana Tempest i telegraphed attacks bossów.'],
    tip: 'Nie zdejmuj butów z Movement Speed dla drobnego bonusu pancerza.',
  },
  {
    id: 'rekawice',
    name: 'Gloves',
    plName: 'Rękawice (Defensywa i Cast Speed)',
    aliases: ['Gloves', 'Rękawice'],
    category: 'item',
    categoryLabel: 'Ekwipunek · Rękawice',
    iconKind: 'gloves',
    image: ASSET_IMAGES.armor,
    summary: 'Uzupełnienie Energy Shield, odporności i opcjonalnego Cast Speed.',
    stats: [{ label: 'Priorytet', value: 'ES · Odporności · Life · Cast Speed' }],
    interactions: ['Traktuj Cast Speed jako miły dodatek, nie kosztem 75% odporności.'],
    tip: 'Dobry slot na uzupełnienie brakujących atrybutów (INT/DEX/STR).',
  },
  {
    id: 'amulet',
    name: 'Amulet',
    plName: 'Amulet (Silny slot skalowania DPS)',
    aliases: ['Amulet'],
    category: 'item',
    categoryLabel: 'Ekwipunek · Biżuteria',
    iconKind: 'amulet',
    image: ASSET_IMAGES.armor,
    summary: 'Jeden z najsilniejszych slotów w grze — może dać +Spell Levels, Spirit, Cast Speed i Mana Regen.',
    stats: [{ label: 'Priorytet', value: '+Spell Levels · Spirit · ES · Mana Regen' }],
    interactions: ['Podwaja siłę kosturu z poziomami zaklęć.'],
    tip: 'W endgame szukaj amuletu łączącego +Spell Levels z dodatkowym Spirit.',
  },
  {
    id: 'pierscienie',
    name: 'Rings',
    plName: 'Pierścienie (Odporności i mana)',
    aliases: ['Rings', 'Ring', 'Pierścienie'],
    category: 'item',
    categoryLabel: 'Ekwipunek · Biżuteria',
    iconKind: 'ring',
    image: ASSET_IMAGES.armor,
    summary: 'Kluczowy slot do domknięcia odporności do 75%. W wariancie endgame Comet używa się unikatowego Call of the Brotherhood.',
    stats: [{ label: 'Priorytet', value: 'Odporności · Cast Speed · Mana · Elemental DMG' }],
    interactions: ['Call of the Brotherhood konwertuje obrażenia błyskawic na zimno pod zamrażanie i CoEA.'],
    tip: 'Trzymaj w skrzynce pierścienie pod różne odporności na trudne walki z bossami.',
  },
  {
    id: 'pas',
    name: 'Belt',
    plName: 'Pas (Stabilizacja defensywy)',
    aliases: ['Belt', 'Pas'],
    category: 'item',
    categoryLabel: 'Ekwipunek · Pas',
    iconKind: 'belt',
    image: ASSET_IMAGES.armor,
    summary: 'Prosty slot wzmacniający życie, odporności żywiołów oraz efektywność mikstur i charmów.',
    stats: [{ label: 'Priorytet', value: 'Life · Odporności · Modyfikatory mikstur' }],
    interactions: ['Charms chronią przed groźnymi statusami (Freeze/Stun/Ignite) podczas kampanii.'],
    tip: 'Zwracaj uwagę na liczbę slotów charmów na pasie.',
  },
  {
    id: 'fokus',
    name: 'Focus / Off-hand',
    plName: 'Fokus / Off-hand (Alternatywa do kosturu)',
    aliases: ['Focus / Off-hand', 'Fokus / Off-hand', 'Focus', 'Fokus'],
    category: 'item',
    categoryLabel: 'Ekwipunek · Off-hand',
    iconKind: 'focus',
    image: ASSET_IMAGES.armor,
    summary: 'Używany w parze z różdżką (Wand) zamiast dwuręcznego kosturu — oferuje dużo Energy Shield, +Spell Levels i odporności.',
    stats: [{ label: 'Priorytet', value: '+Spell Levels · Energy Shield · Odporności' }],
    interactions: ['Zawsze porównaj łączny DPS i ES pary Wand + Focus z dwuręcznym kosturem na Arenie 3D.'],
    tip: 'Daje świetny skok defensywy przed przejściem na Chaos Inoculation.',
  },

  // ---- KEY PASSIVES & STATS ----
  {
    id: 'chaos-inoculation',
    name: 'Chaos Inoculation',
    plName: 'Odporność na Chaos (CI)',
    aliases: ['Chaos Inoculation'],
    category: 'passive',
    categoryLabel: 'Keystone · Drzewko pasywne',
    iconKind: 'chaos-inoculation',
    image: ASSET_IMAGES.frostSigil,
    summary:
      'Ustawia maksymalne życie na 1 w zamian za całkowitą odporność na obrażenia Chaos. Bezpieczne wyłącznie przy bardzo wysokiej puli Energy Shield.',
    stats: [
      { label: 'Maks. życie', value: '1 (nieodwracalne bez respecu)' },
      { label: 'Chaos Resistance', value: 'Pełna odporność (100%)' },
      { label: 'Bezpieczny próg ES', value: '≥ 3200–4500 Energy Shield' },
    ],
    interactions: ['Wymaga domkniętych odporności Fire/Cold/Lightning do 75%.'],
    tip: 'Nigdy nie bierz CI w środku kampanii — przetestuj najpierw swoją pulę w Arenie 3D.',
  },
  {
    id: 'secrets-orb',
    name: 'Secrets of the Orb',
    plName: 'Sekrety kuli',
    aliases: ['Secrets of the Orb'],
    category: 'passive',
    categoryLabel: 'Notable · Stormweaver',
    iconKind: 'orb-of-storms',
    image: ASSET_IMAGES.lightning,
    summary: 'Zwiększa limit aktywnych umiejętności typu Orb o +1 oraz wydłuża ich czas trwania.',
    stats: [{ label: 'Bonus', value: '+1 Orb Limit · +20% Orb Duration' }],
    interactions: ['Wzmacnia równoczesne używanie Orb of Storms i Frost Bomb.'],
    tip: 'Jeden z najważniejszych węzłów w Akcie 2 (~26 pkt drzewa).',
  },
  {
    id: 'empowering-infusions',
    name: 'Empowering Infusions',
    plName: 'Wzmocnione infuzje',
    aliases: ['Empowering Infusions'],
    category: 'passive',
    categoryLabel: 'Notable · Stormweaver',
    iconKind: 'passive-fire',
    image: ASSET_IMAGES.fire,
    summary: 'Zapewnia silną premię do Spell Damage po zużyciu elementalnej Infuzji.',
    stats: [{ label: 'Bonus', value: '+35% Spell Damage (on Infusion)' }],
    interactions: ['Napędza pętlę Orb of Storms → Lightning Infusion → Ember Fusillade.'],
    tip: 'Daje świetny skok DPS zarówno na mapach, jak i na bossach.',
  },
  {
    id: 'stormcharged',
    name: 'Stormcharged',
    plName: 'Naładowanie burzą',
    aliases: ['Stormcharged'],
    category: 'passive',
    categoryLabel: 'Notable · Stormweaver',
    iconKind: 'passive-lightning',
    image: ASSET_IMAGES.lightning,
    summary: 'Zapewnia penetrację odporności żywiołów i dodatkową szansę trafienia krytycznego.',
    stats: [{ label: 'Bonus', value: '+18% Elem Penetration · +25% Crit Chance' }],
    interactions: ['Najmocniej działa przeciwko bossom o wysokich odpornościach.'],
    tip: 'Węzeł z Aktów 3–4 (~44 pkt).',
  },
  {
    id: 'stormbreaker',
    name: 'Stormbreaker',
    plName: 'Łamacz burz',
    aliases: ['Stormbreaker'],
    category: 'passive',
    categoryLabel: 'Notable · Stormweaver',
    iconKind: 'passive-lightning',
    image: ASSET_IMAGES.lightning,
    summary: 'Mnożnik More Damage rosnący wraz z liczbą różnych dolegliwości żywiołów (Shock / Chill / Ignite) na celu.',
    stats: [{ label: 'Bonus', value: '+24% More Damage (3 ailments)' }],
    interactions: ['Naturalnie uruchamiany przez kombinację Spark + Frost Bomb + Flame Wall.'],
    tip: 'Jeden z najsilniejszych mnożników końcowych kampanii.',
  },
  {
    id: 'branching-bolts',
    name: 'Branching Bolts',
    plName: 'Rozgałęzione pioruny',
    aliases: ['Branching Bolts'],
    category: 'passive',
    categoryLabel: 'Notable · Spark Endgame',
    iconKind: 'spark',
    image: ASSET_IMAGES.lightning,
    summary: 'Umożliwia dodatkowe łańcuchowe przeskoki umiejętności błyskawic — kluczowy powód powrotu do Spark w endgame.',
    stats: [{ label: 'Bonus', value: '+2 Chain / Spark bounce boost' }],
    interactions: ['Dramatycznie zwiększa zasięg czyszczenia map.'],
    tip: 'Cel ok. 73 pkt drzewa pasywnego.',
  },
  {
    id: 'energy-shield',
    name: 'Energy Shield',
    plName: 'Tarcza energetyczna (ES)',
    aliases: ['Energy Shield', 'ES'],
    category: 'stat',
    categoryLabel: 'Statystyka obronna',
    iconKind: 'energy-shield',
    image: ASSET_IMAGES.armor,
    summary: 'Niebieska bariera pochłaniająca obrażenia przed życiem. Regeneruje się samoczynnie po unikaniu obrażeń przez krótką chwilę.',
    stats: [{ label: 'Próg pod CI', value: '≥ 3200–4500 ES' }],
    interactions: ['Najsilniej skaluje się na hełmie (Tiara) i napierśniku (Robe).'],
    tip: 'W kampanii łącz ES z życiem; na czystą ES przechodź dopiero w endgame.',
  },
  {
    id: 'spell-damage',
    name: 'Spell Damage',
    plName: 'Obrażenia zaklęć',
    aliases: ['Spell Damage'],
    category: 'stat',
    categoryLabel: 'Statystyka ofensywna',
    iconKind: 'spell-damage',
    image: ASSET_IMAGES.staff,
    summary: 'Procentowe wzmocnienie wszystkich zaklęć niezależnie od żywiołu (sumuje się addytywnie z Elemental / Fire / Lightning / Cold Damage).',
    stats: [{ label: 'Priorytet', value: 'Drugi po +Level of Spell Skills' }],
    interactions: ['Działa jednocześnie na Spark, Ember Fusillade, Orb of Storms i Frost Bomb.'],
    tip: 'Łącz źródła Increased z mnożnikami More (np. Stormbreaker, Sigil of Power).',
  },
  {
    id: 'cast-speed',
    name: 'Cast Speed',
    plName: 'Szybkość rzucania',
    aliases: ['Cast Speed'],
    category: 'stat',
    categoryLabel: 'Statystyka ofensywna',
    iconKind: 'cast-speed',
    image: ASSET_IMAGES.staff,
    summary: 'Skraca animację rzucania zaklęć, bezpośrednio podnosząc DPS oraz wygodę unikania ciosów bossa.',
    stats: [{ label: 'Uwaga', value: 'Zwiększa także zużycie many / sekundę!' }],
    interactions: ['Kluczowe dla wyzwalania dodatkowych błyskawic z Orb of Storms.'],
    tip: 'Zawsze kontroluj wskaźnik kosztu many na Arenie 3D.',
  },
  {
    id: 'spirit',
    name: 'Spirit',
    plName: 'Duch (zasób aur)',
    aliases: ['Spirit'],
    category: 'stat',
    categoryLabel: 'Zasób postaci',
    iconKind: 'spirit',
    image: ASSET_IMAGES.armor,
    summary: 'Zasób służący do włączania umiejętności stałych (Persistent Skills), takich jak Mana Remnants, Arctic Armour czy Cast on Elemental Ailment.',
    stats: [{ label: 'Źródła', value: 'Questy kampanii · Napierśnik · Amulet' }],
    interactions: ['Każdy dodatkowy +Spirit przybliża Cię do konfiguracji CoEA + Comet.'],
    tip: 'Nie zapomnij odebrać darmowych punktów Spirit z nagród questowych!',
  },
  {
    id: 'exposure',
    name: 'Exposure',
    plName: 'Wrażliwość żywiołów',
    aliases: ['Exposure'],
    category: 'stat',
    categoryLabel: 'Mechanika debuffu',
    iconKind: 'exposure',
    image: ASSET_IMAGES.frostSigil,
    summary: 'Debuff obniżający odporności żywiołów wroga. Z Frost Bomb zaczyna od 30% i może sięgnąć nawet 50%!',
    stats: [{ label: 'Kumulacja', value: 'Sumuje się z klątwą i penetracją' }],
    interactions: ['Największy wzrost realnego DPS w walkach z bossami.'],
    tip: 'Utrzymuj Exposure aktywne przez całą walkę z bossem.',
  },
  {
    id: 'mana-regen',
    name: 'Mana Regen',
    plName: 'Regeneracja many',
    aliases: ['Mana Regen', 'Mana Regeneration'],
    category: 'stat',
    categoryLabel: 'Statystyka utrzymania',
    iconKind: 'mana',
    image: ASSET_IMAGES.lightning,
    summary: 'Szybkość odnawiania many na sekundę. Kluczowa przy rosnącym koszcie zaklęć i wysokim Cast Speed.',
    stats: [{ label: 'Venom Draught', value: 'Wybierz 25% Mana Regeneration Rate' }],
    interactions: ['Uzupełnia Open Mind oraz Mana Remnants.'],
    tip: 'Jeśli na Arenie 3D widzisz ostrzeżenie o manie, podbij Mana Regen.',
  },
];

export const ENCYCLOPEDIA_ENTRIES: EncyclopediaEntry[] = [
  ...CORE_ENCYCLOPEDIA_ENTRIES,
  ...EXTRA_ENCYCLOPEDIA_ENTRIES,
];

// Fast alias -> entry lookup sorted longest-first to avoid partial matches
const ALIAS_MAP = new Map<string, EncyclopediaEntry>();
const ALL_ALIASES: string[] = [];

for (const entry of ENCYCLOPEDIA_ENTRIES) {
  const keys = Array.from(new Set([entry.name, ...entry.aliases]));
  for (const k of keys) {
    const lower = k.toLowerCase();
    if (!ALIAS_MAP.has(lower)) {
      ALIAS_MAP.set(lower, entry);
      ALL_ALIASES.push(k);
    }
  }
}

ALL_ALIASES.sort((a, b) => b.length - a.length);

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const ENTITY_TOKEN_REGEX = new RegExp(
  `(?<![\\p{L}\\p{N}])(${ALL_ALIASES.map(escapeRegex).join('|')})(?![\\p{L}\\p{N}])`,
  'giu'
);

export const POLISH_LABEL_TOKENS = new Set([
  'kostur', 'kosturu', 'kosturem', 'broń główna (kostur)', 'hełm', 'napierśnik',
  'buty', 'butów', 'rękawice', 'pierścienie', 'pas', 'fokus', 'różdżka', 'różdżką',
  'runy', 'greater runy', 'życie', 'życia', 'odporności', 'infuzje', 'infuzji',
  'charmy', 'charmów', 'ruch na butach', '+poziomy zaklęć', '+poziomami spell skills',
  '+poziomami zaklęć', '+poziomami',
]);

/** Returns the English display label for any matched token (keeps exact English bases/tiers like "Rapid Casting I" or "Druidic Staff"). */
export function getEnglishDisplayLabel(matched: string, entry: EncyclopediaEntry): string {
  const trimmed = matched.trim();
  const lower = trimmed.toLowerCase();
  if (lower === 'greater runy') return 'Greater Runes';
  if (lower === 'es') return 'Energy Shield';
  if (lower === 'coea') return 'Cast on Elemental Ailment';
  if (lower === 'all res') return 'All Resistances';
  if (lower === '75% res') return '75% Resistances';
  if (POLISH_LABEL_TOKENS.has(lower)) return entry.name;
  return trimmed;
}

export function findEncyclopediaEntry(query: string): EncyclopediaEntry | undefined {
  return ALIAS_MAP.get(query.trim().toLowerCase());
}

export function getEntryById(id: string): EncyclopediaEntry | undefined {
  return ENCYCLOPEDIA_ENTRIES.find((e) => e.id === id);
}
