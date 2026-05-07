import { MaterialIcons } from '@expo/vector-icons';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Dimensions, PanResponder, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { useI18n } from '../../../src/i18n';
import { usePreferences } from '../../../src/services/preferences';
import { RADIUS, SPACING } from '../../../src/theme'; // Ajuste conforme seu path real
import { kgToLb, unitSuffixWeight } from '../../../src/utils/units';

// carregamento dinâmico de haptics para evitar erro de tipagem quando não instalado
let Haptics: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires, @typescript-eslint/no-require-imports
  Haptics = require('expo-haptics');
} catch {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  Haptics = null;
}

const SCREEN_WIDTH = Dimensions.get('window').width;

interface ChartProps {
  data: { date: string; volume: number }[];
  accentColor: string;
  colors: any;
  onPointSelected?: (point: any) => void;
}

// Helper para curvas suaves (Bezier)
const getControlPoint = (current: any, previous: any, next: any, reverse?: boolean) => {
  const p = previous || current;
  const n = next || current;
  const smoothing = 0.2;
  const o = line(p, n);
  const angle = o.angle + (reverse ? Math.PI : 0);
  const length = o.length * smoothing;
  const x = current.x + Math.cos(angle) * length;
  const y = current.y + Math.sin(angle) * length;
  return { x, y };
};

const line = (pointA: any, pointB: any) => {
  const lengthX = pointB.x - pointA.x;
  const lengthY = pointB.y - pointA.y;
  return {
    length: Math.sqrt(Math.pow(lengthX, 2) + Math.pow(lengthY, 2)),
    angle: Math.atan2(lengthY, lengthX),
  };
};

const makeBezierPath = (points: any[]) => {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  return points.reduce((acc, point, i, a) => {
    if (i === 0) return `M ${point.x} ${point.y}`;
    const cps = getControlPoint(a[i - 1], a[i - 2], point);
    const cpe = getControlPoint(point, a[i - 1], a[i + 1], true);
    return `${acc} C ${cps.x},${cps.y} ${cpe.x},${cpe.y} ${point.x},${point.y}`;
  }, '');
};

export const SessionChart = ({ data, accentColor, colors, onPointSelected }: ChartProps) => {
  const prefs = usePreferences();
  const { t } = useI18n();
  // CONFIGURAÇÃO DE LAYOUT
  const containerWidth = SCREEN_WIDTH - SPACING.lg * 2 - 32;
  const height = 180;
  const paddingBottom = 30;
  const paddingTop = 40; // Mais espaço no topo para o Tooltip não cortar
  const paddingHorizontal = 20; // O "SUSPIRO" NAS LATERAIS

  const graphHeight = height - paddingBottom - paddingTop;
  const graphWidth = containerWidth - paddingHorizontal * 2;

  // Estado para o "Scrubbing" (Arrastar)
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Cálculos de Pontos
  const { points, linePath, fillPath, maxVal } = useMemo(() => {
    if (!data.length) return { points: [], linePath: '', fillPath: '', maxVal: 0 };

    const max = Math.max(...data.map((d) => d.volume), 100);
    const maxWithMargin = max * 1.2; // 20% de margem no topo do valor

    const stepX = data.length > 1 ? graphWidth / (data.length - 1) : 0;

    const calcPoints = data.map((d, i) => {
      // Adicionamos paddingHorizontal no X para dar o respiro
      const x = paddingHorizontal + (data.length > 1 ? i * stepX : graphWidth / 2);
      const y = height - paddingBottom - (d.volume / maxWithMargin) * graphHeight;
      return { x, y, val: d.volume, date: d.date };
    });

    const path = makeBezierPath(calcPoints);
    const fill = `${path} L ${paddingHorizontal + graphWidth},${
      height - paddingBottom
    } L ${paddingHorizontal},${height - paddingBottom} Z`;

    return { points: calcPoints, linePath: path, fillPath: fill, maxVal: max };
  }, [data, height, graphWidth, graphHeight]);

  // --- LOGICA DE ARRASTAR (PAN RESPONDER) ---
  const handleTouchRef = useRef<(x: number, notify?: boolean) => void>(() => {});
  const lastIndexRef = useRef<number | null>(null);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: () => true,

      // Ativar o tooltip tanto no toque inicial quanto no arraste
      onPanResponderGrant: (evt) => handleTouchRef.current(evt.nativeEvent.locationX, true),
      onPanResponderMove: (evt) => handleTouchRef.current(evt.nativeEvent.locationX, true),

      onPanResponderRelease: () => {
        // ao soltar, notifica o pai com o ponto selecionado (se houver)
        const idx = lastIndexRef.current;
        if (idx !== null && points[idx]) onPointSelected?.(points[idx]);
        lastIndexRef.current = null;
        setActiveIndex(null);
      },
      onPanResponderTerminate: () => {
        lastIndexRef.current = null;
        setActiveIndex(null);
      },
    }),
  ).current;

  // o segundo parâmetro indica se devemos ativar o índice (mostrar tooltip/emitir seleção)
  const handleTouch = useCallback(
    (x: number, activate = false) => {
      // 1. Achar o ponto mais próximo do toque X
      let closestIndex = 0;
      let minDistance = Infinity;

      points.forEach((point, index) => {
        const distance = Math.abs(point.x - x);
        if (distance < minDistance) {
          minDistance = distance;
          closestIndex = index;
        }
      });

      // guarda último índice tocado; ativa tooltip só durante arraste
      lastIndexRef.current = closestIndex;
      if (activate) {
        setActiveIndex((prev) => {
          if (prev !== closestIndex) {
            if (prefs.haptics && Haptics && Haptics.selectionAsync)
              try {
                Haptics.selectionAsync();
              } catch {}
            return closestIndex;
          }
          return prev;
        });
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [points, prefs],
  );

  // mantém a referência atualizada da função handleTouch para o PanResponder
  React.useEffect(() => {
    handleTouchRef.current = handleTouch;
  }, [handleTouch]);

  if (!data.length) {
    return (
      <View style={[styles.emptyChart, { backgroundColor: colors.surface }]}>
        <MaterialIcons
          name="show-chart"
          size={32}
          color={colors.textSecondary}
          style={{ opacity: 0.5 }}
        />
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          {t('session.chart.empty')}
        </Text>
      </View>
    );
  }

  const activePoint = activeIndex !== null ? points[activeIndex] : null;
  const volumeDisplay = (valueKg: number) =>
    prefs.units === 'imperial' ? kgToLb(valueKg) : valueKg;
  const unit = unitSuffixWeight(prefs.units);

  return (
    <View style={{ height, marginTop: 10, position: 'relative' }}>
      {/* Container SVG */}
      <View {...panResponder.panHandlers} style={{ width: containerWidth, height }}>
        <Svg width={containerWidth} height={height}>
          <Defs>
            <LinearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={accentColor} stopOpacity="0.35" />
              <Stop offset="0.8" stopColor={accentColor} stopOpacity="0.05" />
              <Stop offset="1" stopColor={accentColor} stopOpacity="0" />
            </LinearGradient>
          </Defs>

          {/* LINHAS DE GRADE */}
          <Line
            x1={paddingHorizontal}
            y1={height - paddingBottom}
            x2={containerWidth - paddingHorizontal}
            y2={height - paddingBottom}
            stroke={colors.border}
            strokeWidth="1"
            opacity={0.5}
          />
          <Line
            x1={paddingHorizontal}
            y1={paddingTop}
            x2={containerWidth - paddingHorizontal}
            y2={paddingTop}
            stroke={colors.border}
            strokeWidth="1"
            strokeDasharray="4 4"
            opacity={0.2}
          />

          {/* GRÁFICO */}
          <Path d={fillPath} fill="url(#grad)" />
          {/* glow */}
          <Path
            d={linePath}
            stroke={accentColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            opacity={0.12}
          />
          <Path
            d={linePath}
            stroke={accentColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />

          {/* CURSOR VERTICAL (APARECE SÓ QUANDO TOCA) */}
          {activePoint && (
            <Line
              x1={activePoint.x}
              y1={paddingTop}
              x2={activePoint.x}
              y2={height - paddingBottom}
              stroke={colors.textSecondary}
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          )}

          {/* PONTOS (Sempre visíveis mas discretos) */}
          {points.map((p, i) => {
            // Esconde labels se tiver muitos pontos, mostra só pontas e meio
            const showLabel =
              points.length <= 7 ||
              i === 0 ||
              i === points.length - 1 ||
              i === Math.floor(points.length / 2);
            const isSelected = activeIndex === i;

            return (
              <React.Fragment key={`pt-${i}`}>
                {/* Texto do Eixo X */}
                {showLabel && (
                  <SvgText
                    x={p.x}
                    y={height - 5}
                    fontSize="10"
                    fill={colors.textSecondary}
                    textAnchor="middle"
                    fontFamily="Poppins_400Regular"
                    opacity={activeIndex !== null && !isSelected ? 0.3 : 1} // Fade out nos outros textos
                  >
                    {p.date.split('/')[0]}
                  </SvgText>
                )}

                {/* Círculo do Ponto */}
                <Circle
                  cx={p.x}
                  cy={p.y}
                  r={isSelected ? 6 : 3}
                  fill={isSelected ? colors.card : accentColor}
                  stroke={accentColor}
                  strokeWidth={2}
                />
                {/* Brilho externo no selecionado */}
                {isSelected && <Circle cx={p.x} cy={p.y} r={12} fill={accentColor} opacity={0.2} />}
              </React.Fragment>
            );
          })}
        </Svg>

        {/* TOOLTIP FLUTUANTE (Renderizado como View absoluta para facilitar layout) */}
        {activePoint && (
          <View
            style={[
              styles.tooltip,
              {
                width: 120,
                left: Math.min(Math.max(activePoint.x - 60, 0), containerWidth - 120), // Mantém dentro da tela
                top: Math.max(activePoint.y - 70, 4), // Mais acima do ponto
                backgroundColor: colors.surfaceHighlight || colors.surface + 'CC',
                borderColor: accentColor,
                opacity: 0.98,
                zIndex: 9999,
              },
            ]}
          >
            <Text style={[styles.tooltipDate, { color: colors.textSecondary, fontSize: 11 }]}>
              {activePoint.date}
            </Text>
            <Text style={[styles.tooltipValue, { color: colors.text, fontSize: 16 }]}>
              {(volumeDisplay(activePoint.val) / 1000).toFixed(2)}k {unit}
            </Text>
          </View>
        )}
      </View>

      {/* Label Máximo Estático */}
      <View style={[styles.maxBadge, { backgroundColor: colors.surface }]}>
        <Text style={{ fontSize: 9, color: accentColor, fontWeight: 'bold' }}>
          {t('session.chart.max', { value: (volumeDisplay(maxVal) / 1000).toFixed(1), unit })}
        </Text>
      </View>
    </View>
  );
};

export default SessionChart;

const styles = StyleSheet.create({
  emptyChart: {
    height: 120,
    borderRadius: RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    marginTop: SPACING.sm,
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
  },
  maxBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    zIndex: -1,
  },
  tooltip: {
    position: 'absolute',
    width: 100,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    zIndex: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  tooltipDate: { fontSize: 10, fontFamily: 'Poppins_400Regular', marginBottom: 2 },
  tooltipValue: { fontSize: 14, fontFamily: 'Poppins_600SemiBold' },
});
