import React from 'react';

export type PoE2IconKind =
  // Skills
  | 'spark'
  | 'orb-of-storms'
  | 'ember-fusillade'
  | 'frost-bomb'
  | 'flame-wall'
  | 'firestorm'
  | 'comet'
  | 'mana-tempest'
  | 'elemental-weakness'
  | 'mana-remnants'
  | 'sigil-of-power'
  // Currencies & Runes
  | 'orb-transmutation'
  | 'orb-augmentation'
  | 'regal-orb'
  | 'exalted-orb'
  | 'rune'
  | 'jewellers-orb'
  // Equipment slots & bases
  | 'staff'
  | 'chiming-staff'
  | 'helm'
  | 'chest'
  | 'gloves'
  | 'boots'
  | 'amulet'
  | 'ring'
  | 'belt'
  | 'focus'
  // Passives & Stats
  | 'passive-lightning'
  | 'passive-cold'
  | 'passive-fire'
  | 'passive-utility'
  | 'chaos-inoculation'
  | 'energy-shield'
  | 'spell-damage'
  | 'cast-speed'
  | 'spirit'
  | 'exposure'
  | 'life'
  | 'movement-speed'
  | 'mana'
  | 'resistance'
  | 'penetration'
  | 'support-gem'
  | 'meta-skill'
  | 'infusion-cold'
  | 'infusion-lightning'
  | 'infusion-fire'
  | 'ailment'
  | 'uncut-gem'
  | 'flask'
  | 'wand'
  | 'gem-level';

interface IconProps {
  kind: PoE2IconKind;
  size?: number;
  className?: string;
  animated?: boolean;
}

export const PoE2EntityIcon: React.FC<IconProps> = ({
  kind,
  size = 18,
  className = '',
  animated = true,
}) => {
  const anim = (name: string) => (animated ? name : '');
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    className: `inline-block shrink-0 align-middle ${className}`,
    'aria-hidden': true,
  };

  switch (kind) {
    case 'spark':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" fill="#231f10" stroke="#e8d474" strokeWidth="1.2" opacity="0.9" />
          <path
            d="M13 3L7 13h5l-1 8 6-10h-5l1-8z"
            fill="#f7e78b"
            stroke="#d9b468"
            strokeWidth="0.6"
            className={anim('poe-glint')}
          />
        </svg>
      );

    case 'orb-of-storms':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" fill="#101a28" stroke="#6db6f5" strokeWidth="1.2" />
          <ellipse cx="12" cy="12" rx="8" ry="3.4" fill="none" stroke="#e8d474" strokeWidth="1.2" className={anim('poe-spin-slow')} />
          <circle cx="12" cy="12" r="3.4" fill="#9cd3ff" className={anim('poe-pulse')} />
        </svg>
      );

    case 'ember-fusillade':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" fill="#24130d" stroke="#ee8450" strokeWidth="1.2" />
          <g className={anim('poe-flicker')}>
            <path d="M5 17l6-10 1 2-5 9z" fill="#ffbe6b" />
            <path d="M10 18l6-12 1.2 2.2-5.4 10.6z" fill="#ff7f3b" />
            <circle cx="16.5" cy="7.5" r="2.2" fill="#ffe19e" />
          </g>
        </svg>
      );

    case 'frost-bomb':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" fill="#0f1d28" stroke="#7ad4ea" strokeWidth="1.2" />
          <g className={anim('poe-pulse')}>
            <polygon points="12,4 15.5,8.5 20,12 15.5,15.5 12,20 8.5,15.5 4,12 8.5,8.5" fill="#7ad4ea" opacity="0.85" />
            <polygon points="12,7.5 14.5,12 12,16.5 9.5,12" fill="#e6f9ff" />
          </g>
        </svg>
      );

    case 'flame-wall':
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="16" rx="3" fill="#26120c" stroke="#ee8450" strokeWidth="1.1" />
          <path d="M7 18c-.5-3 1.2-4.8 1-7 1.8 1 2.2 2.5 2.4 4 .5-2.6 1.8-5.6 1.6-8 2.2 1.8 3.2 4.3 2.8 7 1-1.3 1.6-2.8 1.5-4.3 1.7 1.7 2.2 4.8 1 8.3z" fill="#ff984a" className={anim('poe-flicker')} />
          <path d="M10 18c0-2 1-3.5 2-5 1 1.5 2 3 2 5z" fill="#ffe49e" />
        </svg>
      );

    case 'firestorm':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" fill="#26120b" stroke="#f07840" strokeWidth="1.2" />
          <ellipse cx="12" cy="7.5" rx="5.5" ry="2.2" fill="#462015" stroke="#ee8450" strokeWidth="0.9" />
          <g className={anim('poe-float')}>
            <path d="M8.5 10l-1.5 6" stroke="#ffbe66" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M12.5 10l-1 7.5" stroke="#ff7c36" strokeWidth="2" strokeLinecap="round" />
            <path d="M16 10l-1.2 5.5" stroke="#ffd88c" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'comet':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" fill="#0d1926" stroke="#7ad4ea" strokeWidth="1.2" />
          <path d="M18 5L10 13" stroke="#93e2ff" strokeWidth="2.8" strokeLinecap="round" opacity="0.6" />
          <path d="M19 4L12 11" stroke="#eaf9ff" strokeWidth="1.2" strokeLinecap="round" />
          <polygon points="8.5,11 13,12.5 11.5,17.5 6.8,16.5" fill="#7ad4ea" stroke="#e4f9ff" strokeWidth="0.7" className={anim('poe-glint')} />
        </svg>
      );

    case 'mana-tempest':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" fill="#10182a" stroke="#72b6ff" strokeWidth="1.2" />
          <circle cx="12" cy="12" r="5.5" fill="none" stroke="#9bd0ff" strokeWidth="1.2" strokeDasharray="3 2" className={anim('poe-spin-slow')} />
          <path d="M13 6l-3 6h3l-2 6" fill="none" stroke="#f2e28d" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'elemental-weakness':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" fill="#1a1426" stroke="#b98cf0" strokeWidth="1.2" />
          <g className={anim('poe-spin-slow')}>
            <polygon points="12,5 18,16 6,16" fill="none" stroke="#d7b6ff" strokeWidth="1.3" />
          </g>
          <circle cx="12" cy="12.5" r="2.2" fill="#e87979" className={anim('poe-pulse')} />
        </svg>
      );

    case 'mana-remnants':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" fill="#0f1829" stroke="#6aa6f7" strokeWidth="1.2" />
          <g className={anim('poe-float')}>
            <path d="M12 5c3 4 4.5 6.5 4.5 9a4.5 4.5 0 01-9 0c0-2.5 1.5-5 4.5-9z" fill="#5da6ff" stroke="#cce4ff" strokeWidth="0.8" />
          </g>
        </svg>
      );

    case 'sigil-of-power':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" fill="#1d180e" stroke="#d9b468" strokeWidth="1.3" />
          <g className={anim('poe-spin-slow')}>
            <rect x="7.5" y="7.5" width="9" height="9" fill="none" stroke="#f2d388" strokeWidth="1.1" transform="rotate(45 12 12)" />
          </g>
          <circle cx="12" cy="12" r="2.5" fill="#fff0b8" className={anim('poe-pulse')} />
        </svg>
      );

    // Currencies & Runes
    case 'orb-transmutation':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" fill="#2c211a" stroke="#9e7f63" strokeWidth="1.4" />
          <path d="M6 12c2.5-3 5-1.5 6 0s3.5 3 6 0" fill="none" stroke="#8ad4ff" strokeWidth="1.5" className={anim('poe-glint')} />
          <circle cx="12" cy="12" r="3" fill="#4f9ed6" opacity="0.7" />
        </svg>
      );

    case 'orb-augmentation':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" fill="#102133" stroke="#6bb8f5" strokeWidth="1.4" />
          <path d="M12 5v14M5 12h14" stroke="#b6e2ff" strokeWidth="1.6" strokeLinecap="round" className={anim('poe-pulse')} />
          <circle cx="12" cy="12" r="3.4" fill="#4a9ee8" />
        </svg>
      );

    case 'regal-orb':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" fill="#2b200e" stroke="#e3b659" strokeWidth="1.4" />
          <polygon points="12,5 14.5,10 19,12 14.5,14 12,19 9.5,14 5,12 9.5,10" fill="#f5d37f" className={anim('poe-glint')} />
          <circle cx="12" cy="12" r="2.1" fill="#4e340e" />
        </svg>
      );

    case 'exalted-orb':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" fill="#30200b" stroke="#f0a83a" strokeWidth="1.5" />
          <g className={anim('poe-pulse')}>
            <circle cx="9.2" cy="9.5" r="1.7" fill="#ffe194" />
            <circle cx="14.8" cy="9.5" r="1.7" fill="#ffe194" />
            <circle cx="12" cy="14.5" r="2" fill="#ffe194" />
            <path d="M12 5.2L12 8M6.5 16.5l2.5-1.5M17.5 16.5l-2.5-1.5" stroke="#ffbd59" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'rune':
      return (
        <svg {...common}>
          <polygon points="12,3 19,8 17,20 7,20 5,8" fill="#1e2430" stroke="#7ad4ea" strokeWidth="1.2" />
          <path d="M12 6.5v11M12 8l3.5 3-3.5 3" fill="none" stroke="#96ebff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={anim('poe-glint')} />
        </svg>
      );

    case 'jewellers-orb':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" fill="#1a1f2d" stroke="#d9b468" strokeWidth="1.4" />
          <circle cx="9" cy="10" r="2.2" fill="#0d0f14" stroke="#7ad4ea" strokeWidth="1.2" />
          <circle cx="15" cy="10" r="2.2" fill="#0d0f14" stroke="#ee8450" strokeWidth="1.2" />
          <circle cx="12" cy="15.5" r="2.2" fill="#0d0f14" stroke="#e8d474" strokeWidth="1.2" className={anim('poe-pulse')} />
        </svg>
      );

    // Gear slots
    case 'staff':
    case 'chiming-staff':
      return (
        <svg {...common}>
          <path d="M6 19L16 9" stroke={kind === 'chiming-staff' ? '#d9b468' : '#b7a98a'} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="17.5" cy="7.5" r="3.4" fill="none" stroke="#d9b468" strokeWidth="1.3" />
          <circle cx="17.5" cy="7.5" r="1.6" fill={kind === 'chiming-staff' ? '#f2d388' : '#7ad4ea'} className={anim('poe-glint')} />
        </svg>
      );

    case 'helm':
      return (
        <svg {...common}>
          <path d="M4 17l2.5-8.5 3.5 3.5 2-6 2 6 3.5-3.5L20 17z" fill="#23293a" stroke="#d9b468" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="12" cy="14" r="1.8" fill="#7ad4ea" className={anim('poe-glint')} />
        </svg>
      );

    case 'chest':
      return (
        <svg {...common}>
          <path d="M8 4h8l4 4-3 3v9H7v-9L4 8z" fill="#1e273a" stroke="#8fc4f5" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M12 7v12" stroke="#d9b468" strokeWidth="1.2" />
          <circle cx="12" cy="10" r="1.5" fill="#7ad4ea" className={anim('poe-pulse')} />
        </svg>
      );

    case 'gloves':
      return (
        <svg {...common}>
          <path d="M7 19V9a1 1 0 012 0v3V6a1 1 0 012 0v6V5a1 1 0 012 0v7V7a1 1 0 012 0v6l2-2c.8-.7 2 .3 1.4 1.3L15 19z" fill="#232a3b" stroke="#d9b468" strokeWidth="1.1" strokeLinejoin="round" />
        </svg>
      );

    case 'boots':
      return (
        <svg {...common}>
          <path d="M7 4h6v9l5 3a2 2 0 01-1 3.7H6V5a1 1 0 011-1z" fill="#1f2536" stroke="#e8d474" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M9 9l2.5 2-1.5 1.5" fill="none" stroke="#7ad4ea" strokeWidth="1.2" strokeLinecap="round" className={anim('poe-glint')} />
        </svg>
      );

    case 'amulet':
      return (
        <svg {...common}>
          <path d="M7 4a5 5 0 0010 0" fill="none" stroke="#d9b468" strokeWidth="1.3" />
          <path d="M8.5 7.5L12 12l3.5-4.5" fill="none" stroke="#d9b468" strokeWidth="1.1" />
          <polygon points="12,11 16,15 12,20 8,15" fill="#63b5f5" stroke="#d9b468" strokeWidth="1.1" className={anim('poe-glint')} />
        </svg>
      );

    case 'ring':
      return (
        <svg {...common}>
          <circle cx="12" cy="13.5" r="6" fill="none" stroke="#d9b468" strokeWidth="2.1" />
          <polygon points="12,4 14.8,7.2 12,10.2 9.2,7.2" fill="#7ad4ea" stroke="#f2efe9" strokeWidth="0.6" className={anim('poe-glint')} />
        </svg>
      );

    case 'belt':
      return (
        <svg {...common}>
          <rect x="3" y="9" width="18" height="6" rx="1.5" fill="#28231c" stroke="#c9a45a" strokeWidth="1.2" />
          <rect x="9" y="8" width="6" height="8" rx="1" fill="#181c26" stroke="#e8d474" strokeWidth="1.3" />
        </svg>
      );

    case 'focus':
      return (
        <svg {...common}>
          <polygon points="12,3 17,9 15,20 9,20 7,9" fill="#1b2640" stroke="#7ad4ea" strokeWidth="1.2" />
          <polygon points="12,6 14.5,11 12,17 9.5,11" fill="#a8e8ff" className={anim('poe-pulse')} />
        </svg>
      );

    // Passives & Stats
    case 'chaos-inoculation':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" fill="#181224" stroke="#c78ef5" strokeWidth="1.3" />
          <path d="M12 5l6 4v5c0 3.2-2.6 5.2-6 6.2-3.4-1-6-3-6-6.2V9z" fill="#2c1d40" stroke="#d9b468" strokeWidth="1" />
          <circle cx="12" cy="12" r="2.2" fill="#e8c8ff" className={anim('poe-pulse')} />
        </svg>
      );

    case 'energy-shield':
      return (
        <svg {...common}>
          <path d="M12 3l8 3.5v5.5c0 4.8-3.4 8-8 9.2C7.4 20 4 16.8 4 12V6.5z" fill="#122334" stroke="#7ad4ea" strokeWidth="1.3" />
          <path d="M12 6.5v11.5" stroke="#a6eaff" strokeWidth="1.1" opacity="0.8" />
        </svg>
      );

    case 'spell-damage':
      return (
        <svg {...common}>
          <polygon points="12,3 14.6,9 21,9.6 16,13.8 17.5,20 12,16.8 6.5,20 8,13.8 3,9.6 9.4,9" fill="#2c2312" stroke="#d9b468" strokeWidth="1.2" className={anim('poe-glint')} />
        </svg>
      );

    case 'cast-speed':
      return (
        <svg {...common}>
          <path d="M4 12h12m-4-5l5 5-5 5" fill="none" stroke="#e8d474" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M19 6v12" stroke="#7ad4ea" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'spirit':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" fill="#242014" stroke="#e6d28f" strokeWidth="1.2" />
          <circle cx="12" cy="12" r="3.8" fill="#f7e9b5" className={anim('poe-pulse')} />
        </svg>
      );

    case 'exposure':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" fill="#122230" stroke="#7ad4ea" strokeWidth="1.2" />
          <path d="M12 6v9m-3.5-3.5L12 15l3.5-3.5" fill="none" stroke="#d4f6ff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'life':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" fill="#2a1316" stroke="#e17c7c" strokeWidth="1.3" />
          <path d="M12 16.5s-4.5-2.6-4.5-5.6A2.5 2.5 0 0112 9.4a2.5 2.5 0 014.5 1.5c0 3-4.5 5.6-4.5 5.6z" fill="#e86f6f" className={anim('poe-pulse')} />
        </svg>
      );

    case 'movement-speed':
      return (
        <svg {...common}>
          <path d="M4 15l5-4 4 2 7-6" fill="none" stroke="#7ec296" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15 7h5v5" fill="none" stroke="#7ec296" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'mana':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" fill="#111e33" stroke="#6aa6f7" strokeWidth="1.3" />
          <path d="M12 6.5c2.2 3 3.6 5.2 3.6 7a3.6 3.6 0 01-7.2 0c0-1.8 1.4-4 3.6-7z" fill="#6ab5ff" />
        </svg>
      );

    case 'resistance':
    case 'penetration':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" fill="#181f2e" stroke={kind === 'penetration' ? '#ee8450' : '#7ec296'} strokeWidth="1.2" />
          <circle cx="12" cy="12" r="4" fill="none" stroke={kind === 'penetration' ? '#f7b089' : '#a8e6be'} strokeWidth="1.2" />
          <circle cx="12" cy="12" r="1.5" fill={kind === 'penetration' ? '#ee8450' : '#7ec296'} />
        </svg>
      );

    case 'support-gem':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" fill="#141e33" stroke="#7ad4ea" strokeWidth="1.2" />
          <polygon points="12,5 17.5,12 12,19 6.5,12" fill="#2c6fa8" stroke="#c7ebff" strokeWidth="0.9" className={anim('poe-glint')} />
          <circle cx="12" cy="12" r="2" fill="#eef9ff" />
        </svg>
      );

    case 'meta-skill':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" fill="#1b142c" stroke="#c78ef5" strokeWidth="1.3" />
          <circle cx="12" cy="12" r="5" fill="none" stroke="#6ec4f2" strokeWidth="1.2" strokeDasharray="3 2" className={anim('poe-spin-slow')} />
          <path d="M12.5 6.5L8.5 13h3.2L11 17.5l4.5-6.5h-3z" fill="#e8d474" className={anim('poe-pulse')} />
        </svg>
      );

    case 'infusion-cold':
    case 'infusion-lightning':
    case 'infusion-fire': {
      const iCol = kind === 'infusion-cold' ? '#7ad4ea' : kind === 'infusion-fire' ? '#ee8450' : '#e8d474';
      const iBg = kind === 'infusion-cold' ? '#0f2030' : kind === 'infusion-fire' ? '#28140d' : '#24200e';
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" fill={iBg} stroke={iCol} strokeWidth="1.2" />
          <path d="M12 5c2.8 3.2 4.6 5.8 4.6 8.6a4.6 4.6 0 01-9.2 0c0-2.8 1.8-5.4 4.6-8.6z" fill={iCol} opacity="0.88" className={anim('poe-pulse')} />
          <circle cx="12" cy="13.5" r="2" fill="#ffffff" opacity="0.85" />
        </svg>
      );
    }

    case 'ailment':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" fill="#1d1528" stroke="#e87979" strokeWidth="1.2" />
          <path d="M12 4.5l1.8 4.4 4.7.3-3.6 3 1.1 4.6L12 14.3 8 16.8l1.1-4.6-3.6-3 4.7-.3z" fill="#f0a870" stroke="#ffe0a8" strokeWidth="0.6" className={anim('poe-flicker')} />
        </svg>
      );

    case 'uncut-gem':
      return (
        <svg {...common}>
          <polygon points="12,3 18.5,7.5 17,17 12,21 7,17 5.5,7.5" fill="#1f2536" stroke="#e8d474" strokeWidth="1.2" />
          <polygon points="12,5.5 15.5,9 14,15.5 12,18 10,15.5 8.5,9" fill="#9ec8ff" opacity="0.7" className={anim('poe-glint')} />
        </svg>
      );

    case 'flask':
      return (
        <svg {...common}>
          <path d="M10 4h4v3.5l4.2 7.2A3 3 0 0115.6 19H8.4a3 3 0 01-2.6-4.3L10 7.5z" fill="#1c273b" stroke="#d9b468" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M7.8 14.5h8.4l-.8 3a1.5 1.5 0 01-1.4 1h-4a1.5 1.5 0 01-1.4-1z" fill="#6ec4f2" className={anim('poe-pulse')} />
          <rect x="9" y="2.8" width="6" height="1.8" rx="0.8" fill="#d9b468" />
        </svg>
      );

    case 'wand':
      return (
        <svg {...common}>
          <path d="M5.5 19L15 9.5" stroke="#c8b99c" strokeWidth="2.1" strokeLinecap="round" />
          <polygon points="16.5,4.5 18,7 20.5,8.5 18,10 16.5,12.5 15,10 12.5,8.5 15,7" fill="#7ad4ea" className={anim('poe-glint')} />
        </svg>
      );

    case 'gem-level':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" fill="#231f10" stroke="#e8d474" strokeWidth="1.2" />
          <path d="M12 6.5v11M6.5 12h11" stroke="#f7e78b" strokeWidth="2.1" strokeLinecap="round" className={anim('poe-pulse')} />
        </svg>
      );

    case 'passive-lightning':
    case 'passive-cold':
    case 'passive-fire':
    case 'passive-utility':
    default: {
      const col =
        kind === 'passive-cold'
          ? '#7ad4ea'
          : kind === 'passive-fire'
            ? '#ee8450'
            : kind === 'passive-lightning'
              ? '#e8d474'
              : '#d9b468';
      return (
        <svg {...common}>
          <polygon points="12,3 20,12 12,21 4,12" fill="#171d29" stroke={col} strokeWidth="1.4" />
          <circle cx="12" cy="12" r="2.6" fill={col} className={anim('poe-pulse')} />
        </svg>
      );
    }
  }
};
