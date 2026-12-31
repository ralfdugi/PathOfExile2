export type PoE2Attribute = 'STR' | 'DEX' | 'INT';

export type PoE2ClassFilter = 'all' | 'STR' | 'DEX' | 'INT' | 'hybrid';

export interface PoE2Ascendancy {
  id: string;
  name: string;
  plName: string;
  summary: string;
  playstyle: string;
  accentHex: string;
  poe2dbUrl: string;
  fullGuideAvailable?: boolean;
  iconSvgInner: string;
}

export interface PoE2Class {
  id: string;
  name: string;
  plName: string;
  attributes: PoE2Attribute[];
  status: 'active' | 'planned';
  accentHex: string;
  secondaryHex?: string;
  summary: string;
  weaponFocus: string;
  poe2dbUrl: string;
  fullGuideAvailable?: boolean;
  iconSvgInner: string;
  ascendancies: PoE2Ascendancy[];
}

export const ATTRIBUTE_META: Record<PoE2Attribute, { label: string; plLabel: string; color: string }> = {
  STR: { label: 'STR', plLabel: 'Siła', color: '#ee8450' },
  DEX: { label: 'DEX', plLabel: 'Zręczność', color: '#7ec296' },
  INT: { label: 'INT', plLabel: 'Inteligencja', color: '#6ec4f2' },
};

export const DEFAULT_CLASS_ID = 'sorceress';
export const DEFAULT_ASCENDANCY_ID = 'stormweaver';

export const POE2_CLASSES: PoE2Class[] = [
  {
    id: 'sorceress',
    name: 'Sorceress',
    plName: 'Czarodziejka',
    attributes: ['INT'],
    status: 'active',
    accentHex: '#6ec4f2',
    summary: 'Mistrzyni żywiołów dysponująca niszczycielskimi zaklęciami błyskawic, lodu i ognia oraz wysoką tarczą Energy Shield.',
    weaponFocus: 'Staff / Wand + Focus',
    poe2dbUrl: 'https://poe2db.tw/us/Sorceress',
    fullGuideAvailable: true,
    iconSvgInner:
      '<circle cx="12" cy="12" r="9.2" fill="#0d1b2c" stroke="#6ec4f2" stroke-width="1.3"/><ellipse cx="12" cy="12" rx="7.2" ry="3.2" fill="none" stroke="#e8d474" stroke-width="1.1" transform="rotate(-24 12 12)"/><path d="M12 5.2l2.1 4.6 4.7 2.2-4.7 2.2L12 18.8l-2.1-4.6L5.2 12l4.7-2.2z" fill="#9cd3ff"/>',
    ascendancies: [
      {
        id: 'stormweaver',
        name: 'Stormweaver',
        plName: 'Tkaczka Burz',
        summary: 'Skupia się na nasyceniach błyskawic i lodu, łańcuchowych zaklęciach, podwójnym Shock oraz kontroli pola bitwy.',
        playstyle: 'Elemental / Spark / Infusions',
        accentHex: '#6ec4f2',
        poe2dbUrl: 'https://poe2db.tw/us/Stormweaver',
        fullGuideAvailable: true,
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#0e1b2d" stroke="#6ec4f2" stroke-width="1.2"/><path d="M13 3.8L7.6 12.6h4.2l-1.1 7.6 5.8-8.8h-4.3z" fill="#e8d474"/><circle cx="12" cy="12" r="6.8" fill="none" stroke="#6ec4f2" stroke-width="0.9" stroke-dasharray="2.5 2"/>',
      },
      {
        id: 'chronomancer',
        name: 'Chronomancer',
        plName: 'Chronomantka',
        summary: 'Manipuluje czasem: zamraża lub spowalnia wrogów, cofa obrażenia oraz powiela sekwencje rzucanych zaklęć.',
        playstyle: 'Time Control / Slow / Burst',
        accentHex: '#9ec5ff',
        poe2dbUrl: 'https://poe2db.tw/us/Chronomancer',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#0f172b" stroke="#9ec5ff" stroke-width="1.2"/><path d="M8 6h8l-4 6 4 6H8l4-6z" fill="none" stroke="#e8d474" stroke-width="1.4" stroke-linejoin="round"/><circle cx="12" cy="12" r="1.6" fill="#9ec5ff"/>',
      },
      {
        id: 'disciple-of-varashta',
        name: 'Disciple of Varashta',
        plName: 'Uczennica Varashty',
        summary: 'Przyzywa potężne dżiny i duchy żywiołów (Navira, Kelari, Ruzhan), łącząc magię pustyni z rozkazami dla przywołańców.',
        playstyle: 'Djinn Summons / Elemental',
        accentHex: '#e8d474',
        poe2dbUrl: 'https://poe2db.tw/us/Disciple_of_Varashta',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#1d1810" stroke="#e8d474" stroke-width="1.2"/><path d="M12 4.8c2.6 2.8 4.8 5 4.8 8.2a4.8 4.8 0 01-9.6 0c0-3.2 2.2-5.4 4.8-8.2z" fill="#6ec4f2" opacity="0.85"/><path d="M12 8.5l2.2 3.8L12 16.2l-2.2-3.9z" fill="#ffe699"/>',
      },
    ],
  },
  {
    id: 'witch',
    name: 'Witch',
    plName: 'Wiedźma',
    attributes: ['INT'],
    status: 'active',
    accentHex: '#c78ef5',
    summary: 'Okultystka władająca nieumarłymi, demonami, magią krwi oraz klątwami chaosu i mrozu.',
    weaponFocus: 'Sceptre / Wand + Focus',
    poe2dbUrl: 'https://poe2db.tw/us/Witch',
    iconSvgInner:
      '<circle cx="12" cy="12" r="9.2" fill="#1a1228" stroke="#c78ef5" stroke-width="1.3"/><circle cx="11.2" cy="12" r="5.8" fill="#d9a8ff"/><circle cx="13.9" cy="11.1" r="4.9" fill="#1a1228"/><circle cx="15.6" cy="9.5" r="1.3" fill="#e8d474"/>',
    ascendancies: [
      {
        id: 'infernalist',
        name: 'Infernalist',
        plName: 'Infernalistka',
        summary: 'Przyzywa demony, przemienia zasoby w płomień piekielny i wywołuje potężne eksplozje ognia.',
        playstyle: 'Demons / Fire / Explosions',
        accentHex: '#ee8450',
        poe2dbUrl: 'https://poe2db.tw/us/Infernalist',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#26120c" stroke="#ee8450" stroke-width="1.2"/><path d="M12 4.5c2.2 3.2 4.8 4.8 4.4 9.1-.3 3.1-2.1 5.4-4.4 5.4s-4.1-2.3-4.4-5.4c-.4-4.3 2.2-5.9 4.4-9.1z" fill="#ff8f42"/><path d="M12 10.5c1.2 1.6 2 2.9 1.8 5-.1 1.4-.8 2.4-1.8 2.4s-1.7-1-1.8-2.4c-.2-2.1.6-3.4 1.8-5z" fill="#ffe194"/>',
      },
      {
        id: 'blood-mage',
        name: 'Blood Mage',
        plName: 'Magini Krwi',
        summary: 'Zasilana życiem zamiast samej many; skaluje obrażenia krytyczne, kradzież życia (leech) i krwawe zaklęcia.',
        playstyle: 'Life Cost / Crit / Leech',
        accentHex: '#e86f6f',
        poe2dbUrl: 'https://poe2db.tw/us/Blood_Mage',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#281115" stroke="#e86f6f" stroke-width="1.2"/><path d="M12 4.8c3 4 4.8 6.4 4.8 9.2a4.8 4.8 0 01-9.6 0c0-2.8 1.8-5.2 4.8-9.2z" fill="#e04f58"/><circle cx="10.4" cy="13.2" r="1.1" fill="#ffc4c8"/>',
      },
      {
        id: 'lich',
        name: 'Lich',
        plName: 'Lisz',
        summary: 'Mistrzyni mrocznego chaosu i zimna, zatruwająca ziemię i wzmacniająca klątwy oraz esencję nieśmiertelności.',
        playstyle: 'Chaos / Cold / Occult',
        accentHex: '#c78ef5',
        poe2dbUrl: 'https://poe2db.tw/us/Lich',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#181228" stroke="#c78ef5" stroke-width="1.2"/><path d="M8.5 11.5a3.5 3.5 0 117 0v3.2l-1.4 2.5h-4.2l-1.4-2.5z" fill="#d9b6ff" opacity="0.9"/><circle cx="10.4" cy="11.2" r="1.1" fill="#181228"/><circle cx="13.6" cy="11.2" r="1.1" fill="#181228"/>',
      },
    ],
  },
  {
    id: 'warrior',
    name: 'Warrior',
    plName: 'Wojownik',
    attributes: ['STR'],
    status: 'active',
    accentHex: '#ee8450',
    summary: 'Nieugięty mistrz ciężkiego oręża, uderzeń obszarowych (slams), ogłuszeń i wysokiej wytrzymałości pancerza.',
    weaponFocus: '2H Mace / 1H Mace + Shield',
    poe2dbUrl: 'https://poe2db.tw/us/Warrior',
    iconSvgInner:
      '<circle cx="12" cy="12" r="9.2" fill="#24150d" stroke="#ee8450" stroke-width="1.3"/><path d="M12 4.6l6.2 2.7v4.9c0 4.2-2.6 6.7-6.2 8.2-3.6-1.5-6.2-4-6.2-8.2V7.3z" fill="#3a2115" stroke="#e8d474" stroke-width="1.1"/><path d="M12 8v8M9 11h6" stroke="#ee8450" stroke-width="1.6" stroke-linecap="round"/>',
    ascendancies: [
      {
        id: 'titan',
        name: 'Titan',
        plName: 'Tytan',
        summary: 'Masywne ciosy dwuręczne, potężne ogłuszenia (Stun), Aftershocks i bezkompromisowa odporność fizyczna.',
        playstyle: 'Slams / Stun / Heavy Armour',
        accentHex: '#ee8450',
        poe2dbUrl: 'https://poe2db.tw/us/Titan',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#23160f" stroke="#ee8450" stroke-width="1.2"/><rect x="7" y="6" width="10" height="5.5" rx="1" fill="#e8d474"/><path d="M12 11.5V19" stroke="#ee8450" stroke-width="2.4" stroke-linecap="round"/>',
      },
      {
        id: 'warbringer',
        name: 'Warbringer',
        plName: 'Zwiastun Wojny',
        summary: 'Wzmacnia ataki okrzykami bojowymi (Warcries), duchami przodków i potężnym blokiem tarczą.',
        playstyle: 'Warcries / Totems / Block',
        accentHex: '#e8d474',
        poe2dbUrl: 'https://poe2db.tw/us/Warbringer',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#22190f" stroke="#e8d474" stroke-width="1.2"/><path d="M6.5 14.5l6.5-5.5 2 3-8.5 3.5z" fill="#e8d474"/><path d="M16.2 7.5a5 5 0 010 9" fill="none" stroke="#ee8450" stroke-width="1.4" stroke-linecap="round"/>',
      },
      {
        id: 'smith-of-kitava',
        name: 'Smith of Kitava',
        plName: 'Kowal Kitavy',
        summary: 'Przekuwa broń i pancerz w ogniu, zamienia obrażenia fizyczne na ogień i wzmacnia wytrzymałość zbroi.',
        playstyle: 'Forging / Fire / Tank',
        accentHex: '#f06e3e',
        poe2dbUrl: 'https://poe2db.tw/us/Smith_of_Kitava',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#29120b" stroke="#f06e3e" stroke-width="1.2"/><path d="M6.5 13h11l-1.8 4.2H8.3z" fill="#8b96ab"/><path d="M8 10.5l4-4 4 4" fill="none" stroke="#ff9f43" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
      },
    ],
  },
  {
    id: 'ranger',
    name: 'Ranger',
    plName: 'Łowczyni',
    attributes: ['DEX'],
    status: 'active',
    accentHex: '#7ec296',
    summary: 'Zwinna strzelczyni operująca łukiem, wysoką mobilnością, unikami oraz precyzyjnymi atakami na dystans.',
    weaponFocus: 'Bow + Quiver',
    poe2dbUrl: 'https://poe2db.tw/us/Ranger',
    iconSvgInner:
      '<circle cx="12" cy="12" r="9.2" fill="#0f2119" stroke="#7ec296" stroke-width="1.3"/><path d="M8 5.8c4.5 2 4.5 10.4 0 12.4" fill="none" stroke="#e8d474" stroke-width="1.5" stroke-linecap="round"/><path d="M6.5 12h11M14.5 9l3 3-3 3" fill="none" stroke="#7ec296" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
    ascendancies: [
      {
        id: 'deadeye',
        name: 'Deadeye',
        plName: 'Celne Oko',
        summary: 'Dodatkowe pociski, prędkość lotu strzał, Tailwind i niszczycielskie serie z łuku na duży dystans.',
        playstyle: 'Projectiles / Speed / Multi-hit',
        accentHex: '#7ec296',
        poe2dbUrl: 'https://poe2db.tw/us/Deadeye',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#0f2118" stroke="#7ec296" stroke-width="1.2"/><circle cx="12" cy="12" r="4.8" fill="none" stroke="#a6e6bc" stroke-width="1.2"/><path d="M12 4.8v3M12 16.2v3M4.8 12h3M16.2 12h3" stroke="#7ec296" stroke-width="1.3" stroke-linecap="round"/><circle cx="12" cy="12" r="1.6" fill="#e8d474"/>',
      },
      {
        id: 'pathfinder',
        name: 'Pathfinder',
        plName: 'Tropicielka',
        summary: 'Specjalistka od flaszek, trucizn, chaosu rozłożonego w czasie (DoT) oraz płynnego unikania obrażeń.',
        playstyle: 'Flasks / Poison / Chaos DoT',
        accentHex: '#9ed96b',
        poe2dbUrl: 'https://poe2db.tw/us/Pathfinder',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#132210" stroke="#9ed96b" stroke-width="1.2"/><path d="M10 5.5h4v3l3 5.5a2 2 0 01-1.8 3H8.8a2 2 0 01-1.8-3l3-5.5z" fill="#2c4f24" stroke="#9ed96b" stroke-width="1.1"/><path d="M8.6 13.5h6.8l-.8 2.2H9.4z" fill="#b9f27c"/>',
      },
    ],
  },
  {
    id: 'huntress',
    name: 'Huntress',
    plName: 'Łowczyni Włóczni',
    attributes: ['DEX'],
    status: 'active',
    accentHex: '#7ec296',
    secondaryHex: '#e8d474',
    summary: 'Wojowniczka z włócznią i puklerzem, łącząca dynamiczne doskoki w zwarciu z rzutami i rytuałami Azmeri.',
    weaponFocus: 'Spear + Buckler',
    poe2dbUrl: 'https://poe2db.tw/us/Huntress',
    iconSvgInner:
      '<circle cx="12" cy="12" r="9.2" fill="#112219" stroke="#7ec296" stroke-width="1.3"/><path d="M6.5 17.5L16.5 7.5" stroke="#e8d474" stroke-width="1.7" stroke-linecap="round"/><polygon points="18.4,5.6 14.2,6.4 17.6,9.8" fill="#7ec296"/>',
    ascendancies: [
      {
        id: 'amazon',
        name: 'Amazon',
        plName: 'Amazonka',
        summary: 'Zwinne ataki włócznią na średnim dystansie, precyzyjne kontry tarczą i bonusy za dobrą pozycję.',
        playstyle: 'Spear / Parry / Crit',
        accentHex: '#e8d474',
        poe2dbUrl: 'https://poe2db.tw/us/Amazon',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#1b1c10" stroke="#e8d474" stroke-width="1.2"/><path d="M12 4.8l5.5 3.6v4.6c0 3.3-2.3 5.5-5.5 6.4-3.2-.9-5.5-3.1-5.5-6.4V8.4z" fill="none" stroke="#e8d474" stroke-width="1.2"/><path d="M12 7v10" stroke="#7ec296" stroke-width="1.6" stroke-linecap="round"/>',
      },
      {
        id: 'spirit-walker',
        name: 'Spirit Walker',
        plName: 'Wędrowczyni Duchów',
        summary: 'Współpracuje z duchami Azmeri (Wilk, Niedźwiedź, Orzeł), wzmacniając towarzyszy oraz ataki wiatrem i pociskami.',
        playstyle: 'Spirits / Companions / Agile',
        accentHex: '#7ec296',
        poe2dbUrl: 'https://poe2db.tw/us/Spirit_Walker',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#10211c" stroke="#7ec296" stroke-width="1.2"/><path d="M7.5 15c1.5-4 4-6.5 9-6.5-2.5 2-3.5 4.2-4 7-1.6-1-3-1.2-5-.5z" fill="#8de0b2"/>',
      },
      {
        id: 'ritualist',
        name: 'Ritualist',
        plName: 'Rytualistka',
        summary: 'Wzmacnia rytualne klątwy, biżuterię i specjalne buffy bojowe, zyskując dodatkowe efekty podczas starć.',
        playstyle: 'Rituals / Rings / Buffs',
        accentHex: '#c78ef5',
        poe2dbUrl: 'https://poe2db.tw/us/Ritualist',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#1d1424" stroke="#c78ef5" stroke-width="1.2"/><polygon points="12,5 17.5,14.5 6.5,14.5" fill="none" stroke="#e8d474" stroke-width="1.2"/><circle cx="12" cy="12" r="2.2" fill="#c78ef5"/>',
      },
    ],
  },
  {
    id: 'mercenary',
    name: 'Mercenary',
    plName: 'Najemnik',
    attributes: ['STR', 'DEX'],
    status: 'active',
    accentHex: '#ee8450',
    secondaryHex: '#7ec296',
    summary: 'Strzelec taktyczny z kuszą i różnymi rodzajami amunicji — od pocisków przebijających po granaty i kontrolę tłumu.',
    weaponFocus: 'Crossbow / Ammunition',
    poe2dbUrl: 'https://poe2db.tw/us/Mercenary',
    iconSvgInner:
      '<circle cx="12" cy="12" r="9.2" fill="#1d1812" stroke="#ee8450" stroke-width="1.3"/><path d="M5.8 11.2h12.4M12 6.2v12" stroke="#e8d474" stroke-width="1.4" stroke-linecap="round"/><path d="M7.5 8.5c2.2 3.2 6.8 3.2 9 0" fill="none" stroke="#7ec296" stroke-width="1.6" stroke-linecap="round"/>',
    ascendancies: [
      {
        id: 'tactician',
        name: 'Tactician',
        plName: 'Taktyk',
        summary: 'Kontrola pola bitwy, unieruchamianie wrogów (Pin), wsparcie drużyny i taktyczne wykorzystanie amunicji.',
        playstyle: 'Control / Banners / Pin',
        accentHex: '#e8d474',
        poe2dbUrl: 'https://poe2db.tw/us/Tactician',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#1c1911" stroke="#e8d474" stroke-width="1.2"/><path d="M8 5.5v13M8 6.5h8l-2 3.2 2 3.3H8" fill="#e8d474" fill-opacity="0.28" stroke="#e8d474" stroke-width="1.2" stroke-linejoin="round"/>',
      },
      {
        id: 'witchhunter',
        name: 'Witchhunter',
        plName: 'Łowca Czarownic',
        summary: 'Specjalista od eliminowania magów i bossów — przełamuje bariery, nakłada eksplozje oraz silne egzekucje.',
        playstyle: 'Anti-Caster / Cull / Clear',
        accentHex: '#ee8450',
        poe2dbUrl: 'https://poe2db.tw/us/Witchhunter',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#231411" stroke="#ee8450" stroke-width="1.2"/><path d="M12 5v14M7.5 9.5h9" stroke="#e8d474" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="12" r="2.2" fill="#ee8450"/>',
      },
      {
        id: 'gemling-legionnaire',
        name: 'Gemling Legionnaire',
        plName: 'Legionista Klejnotów',
        summary: 'Wykorzystuje dodatkowe gniazda klejnotów, jakość skilli i skalowanie atrybutów do hybrydowych buildów.',
        playstyle: 'Attribute Stack / Gems',
        accentHex: '#7ec296',
        poe2dbUrl: 'https://poe2db.tw/us/Gemling_Legionnaire',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#111d18" stroke="#7ec296" stroke-width="1.2"/><polygon points="12,5 17,9.5 15,17 9,17 7,9.5" fill="#244a3a" stroke="#e8d474" stroke-width="1.2"/><circle cx="12" cy="11.8" r="2.1" fill="#7ec296"/>',
      },
    ],
  },
  {
    id: 'duelist',
    name: 'Duelist',
    plName: 'Pojedynkowicz',
    attributes: ['STR', 'DEX'],
    status: 'active',
    accentHex: '#ee8450',
    secondaryHex: '#7ec296',
    summary: 'Mistrz szermierki i walki hybrydowej, łączący szybką wymianę broni z precyzyjnymi kontrami i wysoką mobilnością.',
    weaponFocus: 'Swords / Weapon Swap',
    poe2dbUrl: 'https://poe2db.tw/us/Duelist',
    iconSvgInner:
      '<circle cx="12" cy="12" r="9.2" fill="#1c1914" stroke="#e8d474" stroke-width="1.3"/><path d="M6.8 17.2L17 7M17.2 17.2L7 7" stroke="#eef2f9" stroke-width="1.6" stroke-linecap="round"/><path d="M6 14.5l3.5 3.5M18 14.5l-3.5 3.5" stroke="#ee8450" stroke-width="1.4" stroke-linecap="round"/>',
    ascendancies: [
      {
        id: 'master-at-arms',
        name: 'Master at Arms',
        plName: 'Mistrz Oręża',
        summary: 'Płynne kombinacje przy zmianie zestawu broni oraz uniwersalna kontrola różnego typu uzbrojenia.',
        playstyle: 'Weapon Swap / Combos',
        accentHex: '#ee8450',
        poe2dbUrl: 'https://poe2db.tw/us/Master_at_Arms',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#231610" stroke="#ee8450" stroke-width="1.2"/><path d="M7 16.5L16.5 7M12 18l5-5" stroke="#e8d474" stroke-width="1.6" stroke-linecap="round"/><path d="M7 7l3 3" stroke="#7ec296" stroke-width="1.6" stroke-linecap="round"/>',
      },
      {
        id: 'knight',
        name: 'Knight',
        plName: 'Rycerz',
        summary: 'Opancerzona szermierka, precyzyjne cięcia, parowanie ciosów oraz wysoka stabilność w walce w zwarciu.',
        playstyle: 'Fencing / Armour / Counters',
        accentHex: '#7ec296',
        poe2dbUrl: 'https://poe2db.tw/us/Knight',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#141e21" stroke="#7ec296" stroke-width="1.2"/><path d="M8.5 7.5h7l-1 8.5-2.5 2.5-2.5-2.5z" fill="#283847" stroke="#e8d474" stroke-width="1.2"/><path d="M9.5 11.5h5" stroke="#7ec296" stroke-width="1.4" stroke-linecap="round"/>',
      },
    ],
  },
  {
    id: 'monk',
    name: 'Monk',
    plName: 'Mnich',
    attributes: ['DEX', 'INT'],
    status: 'active',
    accentHex: '#6ec4f2',
    secondaryHex: '#7ec296',
    summary: 'Zwinny wojownik walczący kijem (Quarterstaff) lub bez broni, przeplatający ciosy żywiołów, iluzje i czary.',
    weaponFocus: 'Quarterstaff / Unarmed',
    poe2dbUrl: 'https://poe2db.tw/us/Monk',
    iconSvgInner:
      '<circle cx="12" cy="12" r="9.2" fill="#0f1e24" stroke="#6ec4f2" stroke-width="1.3"/><path d="M12 4.8a7.2 7.2 0 110 14.4 3.6 3.6 0 110-7.2 3.6 3.6 0 100-7.2z" fill="#7ec296" fill-opacity="0.72"/><circle cx="12" cy="8.4" r="1.4" fill="#090d16"/><circle cx="12" cy="15.6" r="1.4" fill="#eef2f9"/>',
    ascendancies: [
      {
        id: 'martial-artist',
        name: 'Martial Artist',
        plName: 'Mistrz Sztuk Walki',
        summary: 'Iluzje w walce wręcz i kijem, runiczne tatuaże (Runic Meridians) oraz błyskawiczne łańcuchy kombinacji.',
        playstyle: 'Combos / Illusions / Tattoos',
        accentHex: '#7ec296',
        poe2dbUrl: 'https://poe2db.tw/us/Martial_Artist',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#0f211e" stroke="#7ec296" stroke-width="1.2"/><circle cx="12" cy="12" r="5" fill="none" stroke="#e8d474" stroke-width="1.2" stroke-dasharray="3 2"/><path d="M7 16L17 8" stroke="#7ec296" stroke-width="1.8" stroke-linecap="round"/>',
      },
      {
        id: 'invoker',
        name: 'Invoker',
        plName: 'Przyzywacz Żywiołów',
        summary: 'Łączy ataki kijem z magią lodu i błyskawic, generując ładunki żywiołów oraz potężne fale uderzeniowe.',
        playstyle: 'Cold & Lightning / Melee-Spell',
        accentHex: '#6ec4f2',
        poe2dbUrl: 'https://poe2db.tw/us/Invoker',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#0e1b2c" stroke="#6ec4f2" stroke-width="1.2"/><path d="M12.5 4.8L8.2 12h3.8l-.8 7.2 4.6-7.2H12z" fill="#6ec4f2"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="#e8d474" stroke-width="0.9"/>',
      },
      {
        id: 'acolyte-of-chayula',
        name: 'Acolyte of Chayula',
        plName: 'Akolita Chayuli',
        summary: 'Porzuca część żywiołów na rzecz chaosu Breach, wzmacniania Energy Shield oraz mrocznych płomieni pustki.',
        playstyle: 'Chaos / Breach / Energy Shield',
        accentHex: '#c78ef5',
        poe2dbUrl: 'https://poe2db.tw/us/Acolyte_of_Chayula',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#1a1228" stroke="#c78ef5" stroke-width="1.2"/><path d="M12 5.2l5 6.8-5 6.8-5-6.8z" fill="#4f2a75" stroke="#c78ef5" stroke-width="1.2"/><circle cx="12" cy="12" r="2" fill="#e8c8ff"/>',
      },
    ],
  },
  {
    id: 'shadow',
    name: 'Shadow',
    plName: 'Cień',
    attributes: ['DEX', 'INT'],
    status: 'active',
    accentHex: '#c78ef5',
    secondaryHex: '#7ec296',
    summary: 'Skradający się zabójca i sabotażysta korzystający z trafień krytycznych, trucizn, pułapek oraz min.',
    weaponFocus: 'Daggers / Traps / Mines',
    poe2dbUrl: 'https://poe2db.tw/us/Shadow',
    iconSvgInner:
      '<circle cx="12" cy="12" r="9.2" fill="#171422" stroke="#c78ef5" stroke-width="1.3"/><path d="M7.5 16.5L15.5 6.5l1.5 1.5-8 10-2.2 0.7z" fill="#cfd8eb"/><path d="M12.5 9.5l3 3" stroke="#7ec296" stroke-width="1.5" stroke-linecap="round"/>',
    ascendancies: [
      {
        id: 'assassin',
        name: 'Assassin',
        plName: 'Zabójca',
        summary: 'Skupia się na maksymalnym Crit, cichym podejściu, truciznach i natychmiastowym wykańczaniu osłabionych celów.',
        playstyle: 'Crit / Poison / Execute',
        accentHex: '#c78ef5',
        poe2dbUrl: 'https://poe2db.tw/us/Assassin',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#1a1224" stroke="#c78ef5" stroke-width="1.2"/><polygon points="12,5 14.5,12 12,19 9.5,12" fill="#c78ef5"/><path d="M6.5 12h11" stroke="#eef2f9" stroke-width="1.1"/>',
      },
      {
        id: 'infiltrator',
        name: 'Infiltrator',
        plName: 'Infiltrator',
        summary: 'Zastawia pułapki i miny, łącząc sabotaż obszarowy z taktyczną kontrolą i błyskawiczną ucieczką.',
        playstyle: 'Traps / Mines / Sabotage',
        accentHex: '#7ec296',
        poe2dbUrl: 'https://poe2db.tw/us/Infiltrator',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#12201b" stroke="#7ec296" stroke-width="1.2"/><rect x="7.5" y="9" width="9" height="6" rx="1.5" fill="#234136" stroke="#e8d474" stroke-width="1.2"/><circle cx="12" cy="12" r="1.6" fill="#ee8450"/>',
      },
    ],
  },
  {
    id: 'druid',
    name: 'Druid',
    plName: 'Druid',
    attributes: ['STR', 'INT'],
    status: 'active',
    accentHex: '#7ec296',
    secondaryHex: '#6ec4f2',
    summary: 'Strażnik natury łączący przemiany w bestie (Wilk, Niedźwiedź, Wiwerna) z zaklęciami burzy i totemami żywiołów.',
    weaponFocus: 'Talisman / Staff / Shapeshift',
    poe2dbUrl: 'https://poe2db.tw/us/Druid',
    iconSvgInner:
      '<circle cx="12" cy="12" r="9.2" fill="#112018" stroke="#7ec296" stroke-width="1.3"/><path d="M8 14c0-4 2.5-7 4-8.2 1.5 1.2 4 4.2 4 8.2a4 4 0 01-8 0z" fill="#7ec296" fill-opacity="0.3" stroke="#7ec296" stroke-width="1.3"/><path d="M12 7v11M12 12l2.5-2M12 14l-2.5-2" stroke="#e8d474" stroke-width="1.2" stroke-linecap="round"/>',
    ascendancies: [
      {
        id: 'oracle',
        name: 'Oracle',
        plName: 'Wyrocznia',
        summary: 'Prorocza magia burz i natury wzmacniająca zaklęcia żywiołów oraz precyzyjne okna wysokiego burstu.',
        playstyle: 'Storm Magic / Spells / Prophecy',
        accentHex: '#6ec4f2',
        poe2dbUrl: 'https://poe2db.tw/us/Oracle',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#0f1d2b" stroke="#6ec4f2" stroke-width="1.2"/><ellipse cx="12" cy="12" rx="6.2" ry="3.8" fill="none" stroke="#e8d474" stroke-width="1.2"/><circle cx="12" cy="12" r="2.2" fill="#6ec4f2"/>',
      },
      {
        id: 'shaman',
        name: 'Shaman',
        plName: 'Szaman',
        summary: 'Płynnie zmienia postać między Wilkiem, Niedźwiedziem i Wiwerną, wspierając walkę totemami żywiołów.',
        playstyle: 'Shapeshift / Totems / Rage',
        accentHex: '#ee8450',
        poe2dbUrl: 'https://poe2db.tw/us/Shaman',
        iconSvgInner:
          '<circle cx="12" cy="12" r="9" fill="#1f1a10" stroke="#ee8450" stroke-width="1.2"/><path d="M8 10l2-3.5 2 2.5 2-2.5 2 3.5-1.5 6.5h-5z" fill="#e8d474" fill-opacity="0.32" stroke="#ee8450" stroke-width="1.2" stroke-linejoin="round"/><circle cx="10.4" cy="12" r="0.9" fill="#e8d474"/><circle cx="13.6" cy="12" r="0.9" fill="#e8d474"/>',
      },
    ],
  },
  {
    id: 'marauder',
    name: 'Marauder',
    plName: 'Maruder',
    attributes: ['STR'],
    status: 'planned',
    accentHex: '#ee8450',
    summary: 'Zapowiadana klasa czystej Siły nastawiona na topory, szał bojowy i bezpośrednią siłę w zwarciu.',
    weaponFocus: 'Axes / 2H Melee',
    poe2dbUrl: 'https://poe2db.tw/us/Marauder',
    iconSvgInner:
      '<circle cx="12" cy="12" r="9.2" fill="#211410" stroke="#ee8450" stroke-width="1.2" stroke-dasharray="3 2"/><path d="M7.5 8.5c2.2-1.5 6.8-1.5 9 0l-1.5 4.2h-6z" fill="#ee8450" fill-opacity="0.5"/><path d="M12 12.7v6" stroke="#b7a98a" stroke-width="2" stroke-linecap="round"/>',
    ascendancies: [],
  },
  {
    id: 'templar',
    name: 'Templar',
    plName: 'Templariusz',
    attributes: ['STR', 'INT'],
    status: 'planned',
    accentHex: '#e8d474',
    secondaryHex: '#6ec4f2',
    summary: 'Zapowiadana klasa Siły i Inteligencji łącząca święte zaklęcia, berła oraz ciężką zbroję wiary.',
    weaponFocus: 'Flails / Sceptres / Shield',
    poe2dbUrl: 'https://poe2db.tw/us/Templar',
    iconSvgInner:
      '<circle cx="12" cy="12" r="9.2" fill="#1b1a12" stroke="#e8d474" stroke-width="1.2" stroke-dasharray="3 2"/><path d="M12 5.5v13M7.5 10.5h9" stroke="#e8d474" stroke-width="1.9" stroke-linecap="round"/><circle cx="12" cy="10.5" r="2.2" fill="#6ec4f2" fill-opacity="0.6"/>',
    ascendancies: [],
  },
];

export function findPoE2Class(id?: string): PoE2Class {
  return POE2_CLASSES.find((c) => c.id === id) ?? POE2_CLASSES[0];
}

export function findPoE2Ascendancy(cls: PoE2Class, ascId?: string): PoE2Ascendancy | null {
  if (cls.ascendancies.length === 0) return null;
  return cls.ascendancies.find((a) => a.id === ascId) ?? cls.ascendancies[0];
}

export function getTotalActiveAscendancies(): number {
  return POE2_CLASSES.reduce((sum, c) => sum + c.ascendancies.length, 0);
}
