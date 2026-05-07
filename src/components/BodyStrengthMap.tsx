import React from 'react';
import Svg, { Defs, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

// Regiões musculares suportadas
export type BodyMuscleRegion =
  | 'traps'
  | 'shoulders'
  | 'chest'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'back'
  | 'lats'
  | 'glutes'
  | 'quads'
  | 'legs' // Alias para quads (compatibilidade)
  | 'hamstrings'
  | 'calves';

export type BodyRegionColorMap = Partial<Record<BodyMuscleRegion, string>>;

type Props = {
  width?: number;
  height?: number;
  regionColors: BodyRegionColorMap;
  variant?: 'male' | 'female';
  front?: boolean;
  baseColor?: string;
  outlineColor?: string;
  strokeColor?: string; // Alias para compatibilidade
};

// ─────────────────────────────────────────────────────────────────────────────
// PATHS SVG ANATÔMICOS - Silhueta Humana Realista (ViewBox 0 0 200 380)
// Inspirado em charts médicos, mantendo clareza visual
// ─────────────────────────────────────────────────────────────────────────────

const BODY_PATHS = {
  male: {
    front: {
      // Silhueta base do corpo (para clipping e contorno)
      outline: `
        M100,28 
        C120,28 130,38 130,52 C130,62 125,70 118,74
        L122,78 C138,82 150,88 158,96
        C172,108 178,124 178,142 L178,158
        C178,166 176,172 172,176 L168,220 L166,248
        C166,256 164,264 160,270 L158,320 L156,348 C156,358 152,366 146,370
        L138,374 L130,374 C126,374 122,370 120,364
        L116,340 L112,300 L108,270
        C104,264 102,256 102,248 L100,248
        L98,248 C98,256 96,264 92,270
        L88,300 L84,340 L80,364 C78,370 74,374 70,374
        L62,374 L54,370 C48,366 44,358 44,348 L42,320 L40,270
        C36,264 34,256 34,248 L32,220 L28,176
        C24,172 22,166 22,158 L22,142
        C22,124 28,108 42,96 C50,88 62,82 78,78 L82,74
        C75,70 70,62 70,52 C70,38 80,28 100,28 Z
      `,
      // Cabeça
      head: 'M100,28 C115,28 126,38 126,52 C126,66 115,76 100,76 C85,76 74,66 74,52 C74,38 85,28 100,28 Z',
      // Pescoço
      neck: 'M90,74 L110,74 L112,86 L88,86 Z',
      // Trapézios
      traps:
        'M88,82 L78,90 C74,94 72,98 74,104 L82,102 L100,98 L118,102 L126,104 C128,98 126,94 122,90 L112,82 L100,80 Z',
      // Ombros (Deltoides)
      shouldersL:
        'M74,96 C62,100 52,110 46,124 C44,130 44,138 46,144 L54,142 C58,132 66,120 78,112 L82,102 Z',
      shouldersR:
        'M126,96 C138,100 148,110 154,124 C156,130 156,138 154,144 L146,142 C142,132 134,120 122,112 L118,102 Z',
      // Peitoral
      chest:
        'M82,104 L100,100 L118,104 L124,108 C128,118 130,130 128,142 L116,148 L100,150 L84,148 L72,142 C70,130 72,118 76,108 Z',
      // Abdominais
      abs: 'M84,150 L100,152 L116,150 L118,170 L116,195 L112,220 L100,224 L88,220 L84,195 L82,170 Z',
      // Oblíquos (laterais do core)
      obliquesL:
        'M72,144 L84,150 L82,195 L78,220 C74,218 70,210 68,198 L66,168 C66,156 68,148 72,144 Z',
      obliquesR:
        'M128,144 L116,150 L118,195 L122,220 C126,218 130,210 132,198 L134,168 C134,156 132,148 128,144 Z',
      // Bíceps
      bicepsL:
        'M46,146 L54,144 L62,148 L66,170 L68,198 L66,220 L56,224 L48,218 C44,206 42,188 42,170 C42,158 44,150 46,146 Z',
      bicepsR:
        'M154,146 L146,144 L138,148 L134,170 L132,198 L134,220 L144,224 L152,218 C156,206 158,188 158,170 C158,158 156,150 154,146 Z',
      // Antebraços
      forearmsL: 'M48,222 L66,222 L68,248 L66,278 L62,290 L50,290 L44,278 L42,248 Z',
      forearmsR: 'M134,222 L152,222 L158,248 L156,278 L150,290 L138,290 L132,278 L134,248 Z',
      // Quadríceps
      quadsL: 'M78,224 L88,222 L100,226 L98,270 L94,310 L82,320 L70,310 L66,270 L70,240 Z',
      quadsR: 'M100,226 L112,222 L122,224 L130,240 L134,270 L130,310 L118,320 L106,310 L102,270 Z',
      // Panturrilhas
      calvesL: 'M70,322 L82,320 L92,324 L90,354 L86,372 L74,372 L68,354 L66,330 Z',
      calvesR: 'M108,324 L118,320 L130,322 L134,330 L132,354 L126,372 L114,372 L110,354 Z',
    },
    back: {
      outline: `
        M100,28 
        C120,28 130,38 130,52 C130,62 125,70 118,74
        L122,78 C138,82 150,88 158,96
        C172,108 178,124 178,142 L178,158
        C178,166 176,172 172,176 L168,220 L166,248
        C166,256 164,264 160,270 L158,320 L156,348 C156,358 152,366 146,370
        L138,374 L130,374 C126,374 122,370 120,364
        L116,340 L112,300 L108,270
        C104,264 102,256 102,248 L100,248
        L98,248 C98,256 96,264 92,270
        L88,300 L84,340 L80,364 C78,370 74,374 70,374
        L62,374 L54,370 C48,366 44,358 44,348 L42,320 L40,270
        C36,264 34,256 34,248 L32,220 L28,176
        C24,172 22,166 22,158 L22,142
        C22,124 28,108 42,96 C50,88 62,82 78,78 L82,74
        C75,70 70,62 70,52 C70,38 80,28 100,28 Z
      `,
      head: 'M100,28 C115,28 126,38 126,52 C126,66 115,76 100,76 C85,76 74,66 74,52 C74,38 85,28 100,28 Z',
      neck: 'M90,74 L110,74 L112,86 L88,86 Z',
      // Trapézios (visão traseira - maior)
      traps: 'M78,82 L100,78 L122,82 L128,96 L124,116 L100,120 L76,116 L72,96 Z',
      // Deltoides traseiros
      shouldersL: 'M72,98 C60,104 50,116 46,132 L48,144 L58,140 L70,124 L76,110 Z',
      shouldersR: 'M128,98 C140,104 150,116 154,132 L152,144 L142,140 L130,124 L124,110 Z',
      // Dorsais (Lats)
      latsL: 'M76,118 L88,122 L92,150 L88,190 L78,220 L66,210 L60,180 L58,150 L64,130 Z',
      latsR: 'M124,118 L112,122 L108,150 L112,190 L122,220 L134,210 L140,180 L142,150 L136,130 Z',
      // Costas (trapézio inferior + romboides)
      back: 'M88,120 L100,118 L112,120 L116,150 L112,186 L100,192 L88,186 L84,150 Z',
      // Tríceps
      tricepsL: 'M48,146 L58,142 L66,150 L68,180 L66,214 L56,220 L46,214 C42,198 42,172 46,152 Z',
      tricepsR:
        'M152,146 L142,142 L134,150 L132,180 L134,214 L144,220 L154,214 C158,198 158,172 154,152 Z',
      // Antebraços
      forearmsL: 'M46,218 L66,216 L68,244 L64,276 L52,284 L42,276 L40,244 Z',
      forearmsR: 'M134,216 L154,218 L160,244 L158,276 L148,284 L136,276 L132,244 Z',
      // Glúteos
      glutes: 'M78,222 L100,226 L122,222 L130,240 L128,268 L100,280 L72,268 L70,240 Z',
      // Posterior de coxa (Hamstrings)
      hamstringsL: 'M72,272 L88,280 L100,282 L96,320 L88,348 L74,340 L66,310 Z',
      hamstringsR: 'M100,282 L112,280 L128,272 L134,310 L126,340 L112,348 L104,320 Z',
      // Panturrilhas
      calvesL: 'M68,344 L88,350 L94,356 L90,372 L74,376 L66,366 Z',
      calvesR: 'M106,356 L112,350 L132,344 L134,366 L126,376 L110,372 Z',
    },
  },
  female: {
    front: {
      outline: `
        M100,28 
        C118,28 126,38 126,50 C126,60 122,68 116,72
        L118,76 C132,80 144,86 152,94
        C164,106 170,120 170,136 L170,152
        C170,160 168,166 164,170 L160,210 L158,238
        C158,250 160,264 164,276 L160,318 L156,346 C156,356 152,364 146,368
        L136,372 L128,372 C124,372 120,368 118,362
        L114,338 L110,298 L106,268
        C102,262 100,254 100,246 L100,246
        C100,254 98,262 94,268
        L90,298 L86,338 L82,362 C80,368 76,372 72,372
        L64,372 L54,368 C48,364 44,356 44,346 L40,318 L36,276
        C40,264 42,250 42,238 L40,210 L36,170
        C32,166 30,160 30,152 L30,136
        C30,120 36,106 48,94 C56,86 68,80 82,76 L84,72
        C78,68 74,60 74,50 C74,38 82,28 100,28 Z
      `,
      head: 'M100,28 C114,28 124,38 124,50 C124,64 114,74 100,74 C86,74 76,64 76,50 C76,38 86,28 100,28 Z',
      neck: 'M92,72 L108,72 L110,82 L90,82 Z',
      traps:
        'M90,80 L80,88 C76,92 74,96 76,102 L84,100 L100,96 L116,100 L124,102 C126,96 124,92 120,88 L110,80 L100,78 Z',
      shouldersL:
        'M76,98 C66,102 56,110 50,122 C48,128 48,134 50,140 L58,138 C62,128 68,118 80,110 L84,100 Z',
      shouldersR:
        'M124,98 C134,102 144,110 150,122 C152,128 152,134 150,140 L142,138 C138,128 132,118 120,110 L116,100 Z',
      // Peitoral feminino (mais suave)
      chest:
        'M84,102 L100,98 L116,102 L122,108 C126,118 128,130 126,142 L114,150 L100,152 L86,150 L74,142 C72,130 74,118 78,108 Z',
      abs: 'M86,152 L100,154 L114,152 L116,172 L114,198 L110,224 L100,228 L90,224 L86,198 L84,172 Z',
      obliquesL:
        'M74,144 L86,152 L84,198 L80,224 C76,222 72,214 70,202 L68,172 C68,160 70,150 74,144 Z',
      obliquesR:
        'M126,144 L114,152 L116,198 L120,224 C124,222 128,214 130,202 L132,172 C132,160 130,150 126,144 Z',
      bicepsL:
        'M50,142 L58,140 L66,144 L70,166 L72,194 L70,218 L60,222 L52,216 C48,204 46,186 46,168 C46,156 48,148 50,142 Z',
      bicepsR:
        'M150,142 L142,140 L134,144 L130,166 L128,194 L130,218 L140,222 L148,216 C152,204 154,186 154,168 C154,156 152,148 150,142 Z',
      forearmsL: 'M52,220 L70,220 L72,244 L70,274 L66,286 L54,286 L48,274 L46,244 Z',
      forearmsR: 'M130,220 L148,220 L154,244 L152,274 L146,286 L134,286 L128,274 L130,244 Z',
      // Quadríceps (cintura mais fina, quadris mais largos)
      quadsL: 'M80,228 L90,226 L100,230 L98,274 L94,312 L82,322 L68,312 L62,274 L68,244 Z',
      quadsR: 'M100,230 L110,226 L120,228 L132,244 L138,274 L132,312 L118,322 L106,312 L102,274 Z',
      calvesL: 'M68,324 L82,322 L92,326 L90,354 L86,370 L74,370 L68,354 L64,332 Z',
      calvesR: 'M108,326 L118,322 L132,324 L136,332 L134,354 L126,370 L114,370 L110,354 Z',
    },
    back: {
      outline: `
        M100,28 
        C118,28 126,38 126,50 C126,60 122,68 116,72
        L118,76 C132,80 144,86 152,94
        C164,106 170,120 170,136 L170,152
        C170,160 168,166 164,170 L160,210 L158,238
        C158,250 160,264 164,276 L160,318 L156,346 C156,356 152,364 146,368
        L136,372 L128,372 C124,372 120,368 118,362
        L114,338 L110,298 L106,268
        C102,262 100,254 100,246 L100,246
        C100,254 98,262 94,268
        L90,298 L86,338 L82,362 C80,368 76,372 72,372
        L64,372 L54,368 C48,364 44,356 44,346 L40,318 L36,276
        C40,264 42,250 42,238 L40,210 L36,170
        C32,166 30,160 30,152 L30,136
        C30,120 36,106 48,94 C56,86 68,80 82,76 L84,72
        C78,68 74,60 74,50 C74,38 82,28 100,28 Z
      `,
      head: 'M100,28 C114,28 124,38 124,50 C124,64 114,74 100,74 C86,74 76,64 76,50 C76,38 86,28 100,28 Z',
      neck: 'M92,72 L108,72 L110,82 L90,82 Z',
      traps: 'M80,80 L100,76 L120,80 L126,94 L122,114 L100,118 L78,114 L74,94 Z',
      shouldersL: 'M74,96 C62,102 52,114 48,130 L50,142 L60,138 L72,122 L78,108 Z',
      shouldersR: 'M126,96 C138,102 148,114 152,130 L150,142 L140,138 L128,122 L122,108 Z',
      latsL: 'M78,116 L90,120 L94,148 L90,188 L80,218 L68,208 L62,178 L60,148 L66,128 Z',
      latsR: 'M122,116 L110,120 L106,148 L110,188 L120,218 L132,208 L138,178 L140,148 L134,128 Z',
      back: 'M90,118 L100,116 L110,118 L114,148 L110,184 L100,190 L90,184 L86,148 Z',
      tricepsL: 'M50,144 L60,140 L68,148 L70,178 L68,212 L58,218 L48,212 C44,196 44,170 48,150 Z',
      tricepsR:
        'M150,144 L140,140 L132,148 L130,178 L132,212 L142,218 L152,212 C156,196 156,170 152,150 Z',
      forearmsL: 'M48,216 L68,214 L70,242 L66,274 L54,282 L44,274 L42,242 Z',
      forearmsR: 'M132,214 L152,216 L158,242 L156,274 L146,282 L134,274 L130,242 Z',
      // Glúteos femininos (mais pronunciados)
      glutes: 'M72,222 L100,230 L128,222 L138,244 L134,278 L100,294 L66,278 L62,244 Z',
      hamstringsL: 'M66,282 L88,292 L100,296 L96,332 L88,358 L72,350 L62,318 Z',
      hamstringsR: 'M100,296 L112,292 L134,282 L138,318 L128,350 L112,358 L104,332 Z',
      calvesL: 'M64,354 L88,360 L94,366 L90,376 L74,380 L64,370 Z',
      calvesR: 'M106,366 L112,360 L136,354 L136,370 L126,380 L110,376 Z',
    },
  },
};

// Mapeamento de alias para regiões (compatibilidade com código existente)
const REGION_ALIAS: Record<string, BodyMuscleRegion> = {
  legs: 'quads',
  thighs: 'quads',
};

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTE PRINCIPAL
// ─────────────────────────────────────────────────────────────────────────────

export function BodyStrengthMap({
  width = 280,
  height = 420,
  regionColors,
  variant = 'male',
  front = true,
  baseColor = '#1F2937',
  outlineColor,
  strokeColor,
}: Props) {
  const stroke = outlineColor ?? strokeColor ?? 'rgba(255,255,255,0.15)';
  const paths = BODY_PATHS[variant][front ? 'front' : 'back'];

  // Resolve cor de uma região (com suporte a alias)
  const c = (region: string): string => {
    const alias = REGION_ALIAS[region];
    const key = (alias ?? region) as BodyMuscleRegion;
    return regionColors[key] ?? baseColor;
  };

  // Determina se uma região está "ativa" (tem cor definida)
  const isActive = (region: string): boolean => {
    const alias = REGION_ALIAS[region];
    const key = (alias ?? region) as BodyMuscleRegion;
    return !!regionColors[key];
  };

  return (
    <Svg width={width} height={height} viewBox="0 0 200 380">
      <Defs>
        {/* Gradiente de brilho para efeito 3D sutil */}
        <LinearGradient id="muscleShine" x1="0" y1="0" x2="0.5" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.12} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </LinearGradient>

        {/* Gradiente radial para profundidade */}
        <RadialGradient id="bodyDepth" cx="0.5" cy="0.3" r="0.7">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.05} />
          <Stop offset="1" stopColor="#000000" stopOpacity={0.1} />
        </RadialGradient>
      </Defs>

      {/* ══════════════════════════════════════════════════════════════════════
          SILHUETA BASE (contorno do corpo)
          ══════════════════════════════════════════════════════════════════════ */}
      <Path
        d={paths.outline}
        fill={baseColor}
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinejoin="round"
        opacity={0.4}
      />

      {/* ══════════════════════════════════════════════════════════════════════
          CABEÇA E PESCOÇO
          ══════════════════════════════════════════════════════════════════════ */}
      <Path d={paths.head} fill={baseColor} stroke={stroke} strokeWidth={1} />
      <Path d={paths.neck} fill={baseColor} stroke={stroke} strokeWidth={0.5} opacity={0.8} />

      {/* ══════════════════════════════════════════════════════════════════════
          GRUPOS MUSCULARES (ordem de renderização: de trás para frente)
          ══════════════════════════════════════════════════════════════════════ */}

      {/* Trapézios */}
      <G opacity={isActive('traps') ? 1 : 0.6}>
        <Path d={paths.traps} fill={c('traps')} stroke={stroke} strokeWidth={1} />
        {isActive('traps') && <Path d={paths.traps} fill="url(#muscleShine)" />}
      </G>

      {/* Ombros (Deltoides) */}
      {'shouldersL' in paths && (
        <G opacity={isActive('shoulders') ? 1 : 0.6}>
          <Path
            d={(paths as any).shouldersL}
            fill={c('shoulders')}
            stroke={stroke}
            strokeWidth={1}
          />
          <Path
            d={(paths as any).shouldersR}
            fill={c('shoulders')}
            stroke={stroke}
            strokeWidth={1}
          />
          {isActive('shoulders') && (
            <>
              <Path d={(paths as any).shouldersL} fill="url(#muscleShine)" />
              <Path d={(paths as any).shouldersR} fill="url(#muscleShine)" />
            </>
          )}
        </G>
      )}

      {/* Dorsais (costas) */}
      {'latsL' in paths && (
        <G opacity={isActive('lats') ? 1 : 0.6}>
          <Path d={(paths as any).latsL} fill={c('lats')} stroke={stroke} strokeWidth={1} />
          <Path d={(paths as any).latsR} fill={c('lats')} stroke={stroke} strokeWidth={1} />
          {isActive('lats') && (
            <>
              <Path d={(paths as any).latsL} fill="url(#muscleShine)" />
              <Path d={(paths as any).latsR} fill="url(#muscleShine)" />
            </>
          )}
        </G>
      )}

      {/* Costas (trapézio inferior + romboides) */}
      {'back' in paths && (
        <G opacity={isActive('back') ? 1 : 0.6}>
          <Path d={(paths as any).back} fill={c('back')} stroke={stroke} strokeWidth={1} />
          {isActive('back') && <Path d={(paths as any).back} fill="url(#muscleShine)" />}
        </G>
      )}

      {/* Peitoral */}
      {'chest' in paths && (
        <G opacity={isActive('chest') ? 1 : 0.6}>
          <Path d={(paths as any).chest} fill={c('chest')} stroke={stroke} strokeWidth={1} />
          {isActive('chest') && <Path d={(paths as any).chest} fill="url(#muscleShine)" />}
        </G>
      )}

      {/* Abdominais */}
      {'abs' in paths && (
        <G opacity={isActive('abs') ? 1 : 0.6}>
          <Path d={(paths as any).abs} fill={c('abs')} stroke={stroke} strokeWidth={1} />
          {isActive('abs') && <Path d={(paths as any).abs} fill="url(#muscleShine)" />}
        </G>
      )}

      {/* Oblíquos */}
      {'obliquesL' in paths && (
        <G opacity={0.5}>
          <Path d={(paths as any).obliquesL} fill={c('abs')} stroke={stroke} strokeWidth={0.5} />
          <Path d={(paths as any).obliquesR} fill={c('abs')} stroke={stroke} strokeWidth={0.5} />
        </G>
      )}

      {/* Bíceps */}
      {'bicepsL' in paths && (
        <G opacity={isActive('biceps') ? 1 : 0.6}>
          <Path d={(paths as any).bicepsL} fill={c('biceps')} stroke={stroke} strokeWidth={1} />
          <Path d={(paths as any).bicepsR} fill={c('biceps')} stroke={stroke} strokeWidth={1} />
          {isActive('biceps') && (
            <>
              <Path d={(paths as any).bicepsL} fill="url(#muscleShine)" />
              <Path d={(paths as any).bicepsR} fill="url(#muscleShine)" />
            </>
          )}
        </G>
      )}

      {/* Tríceps */}
      {'tricepsL' in paths && (
        <G opacity={isActive('triceps') ? 1 : 0.6}>
          <Path d={(paths as any).tricepsL} fill={c('triceps')} stroke={stroke} strokeWidth={1} />
          <Path d={(paths as any).tricepsR} fill={c('triceps')} stroke={stroke} strokeWidth={1} />
          {isActive('triceps') && (
            <>
              <Path d={(paths as any).tricepsL} fill="url(#muscleShine)" />
              <Path d={(paths as any).tricepsR} fill="url(#muscleShine)" />
            </>
          )}
        </G>
      )}

      {/* Antebraços */}
      {'forearmsL' in paths && (
        <G opacity={isActive('forearms') ? 1 : 0.6}>
          <Path d={(paths as any).forearmsL} fill={c('forearms')} stroke={stroke} strokeWidth={1} />
          <Path d={(paths as any).forearmsR} fill={c('forearms')} stroke={stroke} strokeWidth={1} />
          {isActive('forearms') && (
            <>
              <Path d={(paths as any).forearmsL} fill="url(#muscleShine)" />
              <Path d={(paths as any).forearmsR} fill="url(#muscleShine)" />
            </>
          )}
        </G>
      )}

      {/* Glúteos (só na visão traseira) */}
      {'glutes' in paths && (
        <G opacity={isActive('glutes') ? 1 : 0.6}>
          <Path d={(paths as any).glutes} fill={c('glutes')} stroke={stroke} strokeWidth={1} />
          {isActive('glutes') && <Path d={(paths as any).glutes} fill="url(#muscleShine)" />}
        </G>
      )}

      {/* Quadríceps */}
      {'quadsL' in paths && (
        <G opacity={isActive('quads') || isActive('legs') ? 1 : 0.6}>
          <Path d={(paths as any).quadsL} fill={c('quads')} stroke={stroke} strokeWidth={1} />
          <Path d={(paths as any).quadsR} fill={c('quads')} stroke={stroke} strokeWidth={1} />
          {(isActive('quads') || isActive('legs')) && (
            <>
              <Path d={(paths as any).quadsL} fill="url(#muscleShine)" />
              <Path d={(paths as any).quadsR} fill="url(#muscleShine)" />
            </>
          )}
        </G>
      )}

      {/* Posterior de coxa (Hamstrings) */}
      {'hamstringsL' in paths && (
        <G opacity={isActive('hamstrings') ? 1 : 0.6}>
          <Path
            d={(paths as any).hamstringsL}
            fill={c('hamstrings')}
            stroke={stroke}
            strokeWidth={1}
          />
          <Path
            d={(paths as any).hamstringsR}
            fill={c('hamstrings')}
            stroke={stroke}
            strokeWidth={1}
          />
          {isActive('hamstrings') && (
            <>
              <Path d={(paths as any).hamstringsL} fill="url(#muscleShine)" />
              <Path d={(paths as any).hamstringsR} fill="url(#muscleShine)" />
            </>
          )}
        </G>
      )}

      {/* Panturrilhas */}
      {'calvesL' in paths && (
        <G opacity={isActive('calves') ? 1 : 0.6}>
          <Path d={(paths as any).calvesL} fill={c('calves')} stroke={stroke} strokeWidth={1} />
          <Path d={(paths as any).calvesR} fill={c('calves')} stroke={stroke} strokeWidth={1} />
          {isActive('calves') && (
            <>
              <Path d={(paths as any).calvesL} fill="url(#muscleShine)" />
              <Path d={(paths as any).calvesR} fill="url(#muscleShine)" />
            </>
          )}
        </G>
      )}
    </Svg>
  );
}

// Alias para compatibilidade com código antigo
export { BodyStrengthMap as HumanBodyMap };
