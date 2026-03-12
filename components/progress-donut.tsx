import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

const SIZE = 120;
const STROKE = 10;
const R = (SIZE - STROKE) / 2;
const CX = SIZE / 2;
const CY = SIZE / 2;
const CIRCUMFERENCE = 2 * Math.PI * R;

interface ProgressDonutProps {
  percent: number;
  size?: number;
  showLabel?: boolean;
}

export function ProgressDonut({ percent, size = SIZE, showLabel = true }: ProgressDonutProps) {
  const scheme = useColorScheme();
  const c = Colors[scheme];
  const clamped = Math.min(100, Math.max(0, percent));
  const strokeDashoffset = CIRCUMFERENCE - (clamped / 100) * CIRCUMFERENCE;

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox={`0 0 ${SIZE} ${SIZE}`} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={CX} cy={CY} r={R} stroke={c.progressBg} strokeWidth={STROKE} fill="none" />
        <Circle
          cx={CX}
          cy={CY}
          r={R}
          stroke={c.progress}
          strokeWidth={STROKE}
          fill="none"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </Svg>
      {showLabel && (
        <View style={[styles.labelWrap, { width: size, height: size }]} pointerEvents="none">
          <Text style={[styles.label, { color: c.text }]}>{Math.round(clamped)}%</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  labelWrap: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: 22,
    fontWeight: '700',
  },
});
