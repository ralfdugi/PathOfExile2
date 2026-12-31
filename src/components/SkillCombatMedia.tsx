import React, { useState } from 'react';
import { ExternalLink, Film, Play, Sparkles } from 'lucide-react';
import { SKILL_VIDEO_CLIPS, type SkillVideoClip } from '../data/poe2Videos';
import { ASSET_IMAGES } from '../data/poe2Data';
import { SkillAnimationCanvas } from './SkillAnimationCanvas';

const BACKDROP_BY_SKILL: Record<string, string> = {
  spark: ASSET_IMAGES.sceneLightning,
  'orb-of-storms': ASSET_IMAGES.sceneLightning,
  'mana-tempest': ASSET_IMAGES.sceneLightning,
  'mana-remnants': ASSET_IMAGES.sceneLightning,
  'frost-bomb': ASSET_IMAGES.sceneCold,
  comet: ASSET_IMAGES.sceneCold,
  'elemental-weakness': ASSET_IMAGES.frostSigil,
  'ember-fusillade': ASSET_IMAGES.sceneFire,
  'flame-wall': ASSET_IMAGES.sceneFire,
  firestorm: ASSET_IMAGES.sceneFire,
  'sigil-of-power': ASSET_IMAGES.arenaFloor,
};

export const VideoEmbedFacade: React.FC<{
  clip: SkillVideoClip;
  fallbackBackdrop?: string;
  heightClass?: string;
}> = ({ clip, fallbackBackdrop, heightClass = 'aspect-video' }) => {
  const [playing, setPlaying] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);

  const thumbSrc = thumbFailed
    ? fallbackBackdrop || ASSET_IMAGES.metaHero
    : `https://i.ytimg.com/vi/${clip.youtubeId}/hqdefault.jpg`;

  if (playing) {
    return (
      <div className="space-y-1.5">
        <div className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-[#2c3f63] bg-[#090d16]`}>
          <iframe
            src={`${clip.embedUrl}&autoplay=1`}
            title={clip.title}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#90a1c4] px-0.5">
          <span className="truncate">{clip.title} · {clip.creator}</span>
          <a
            href={clip.watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#6ec4f2] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
          >
            Otwórz na YouTube <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={() => setPlaying(true)}
        className={`group relative w-full ${heightClass} rounded-xl overflow-hidden border border-[#1f2c45] hover:border-[#6ec4f2] bg-[#090d16] text-left cursor-pointer transition-colors block`}
        aria-label={`Odtwórz filmik: ${clip.title}`}
      >
        <img
          src={thumbSrc}
          alt={clip.title}
          onError={() => setThumbFailed(true)}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-80 group-hover:opacity-95 group-hover:scale-[1.02] transition-all duration-200"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090d16]/95 via-[#090d16]/35 to-transparent" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-[#6ec4f2]/95 text-[#090d16] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
            <Play className="w-5 h-5 ml-0.5 fill-current" />
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 p-3 space-y-0.5">
          <div className="text-[10.5px] font-medium text-[#8ed3f8]">
            YouTube · {clip.label}
          </div>
          <div className="text-xs font-semibold text-[#eef2f9] leading-snug line-clamp-1">
            {clip.title}
          </div>
        </div>
      </button>
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#90a1c4] px-0.5">
        <span className="truncate">{clip.summary}</span>
        <a
          href={clip.watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#6ec4f2] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
        >
          YouTube <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};

export const SkillCombatMedia: React.FC<{
  skillId: string;
  height?: number;
  defaultMode?: 'sim' | 'video';
}> = ({ skillId, height = 182, defaultMode = 'sim' }) => {
  const [mode, setMode] = useState<'sim' | 'video'>(defaultMode);
  const clip = SKILL_VIDEO_CLIPS[skillId];

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 p-0.5 bg-[#0c1220] border border-[#1f2c45] rounded-lg">
          <button
            type="button"
            onClick={() => setMode('sim')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              mode === 'sim'
                ? 'bg-[#6ec4f2] text-[#090d16]'
                : 'text-[#90a1c4] hover:text-[#eef2f9]'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            Symulacja walki
          </button>
          {clip && (
            <button
              type="button"
              onClick={() => setMode('video')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                mode === 'video'
                  ? 'bg-[#e8d474] text-[#090d16]'
                  : 'text-[#90a1c4] hover:text-[#eef2f9]'
              }`}
            >
              <Film className="w-3 h-3" />
              Filmik z gry
            </button>
          )}
        </div>
        {clip && (
          <a
            href={clip.watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-[#90a1c4] hover:text-[#6ec4f2] inline-flex items-center gap-1 whitespace-nowrap"
          >
            Otwórz film <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>

      {mode === 'video' && clip ? (
        <VideoEmbedFacade
          clip={clip}
          fallbackBackdrop={BACKDROP_BY_SKILL[skillId]}
          heightClass="aspect-video"
        />
      ) : (
        <SkillAnimationCanvas skillId={skillId} height={height} showSpeedToggle />
      )}
    </div>
  );
};
