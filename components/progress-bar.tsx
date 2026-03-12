import { StyleSheet, View } from 'react-native';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

interface ProgressBarProps {
  percent: number;
  height?: number;
  color?: string;
  backgroundColor?: string;
}

export function ProgressBar({
  percent,
  height = 10,
  color,
  backgroundColor,
}: ProgressBarProps) {
  const scheme = useColorScheme();
  const c = Colors[scheme];
  const fill = color ?? c.progress;
  const bg = backgroundColor ?? c.progressBg;
  const clamped = Math.min(100, Math.max(0, percent));

  return (
    <View style={[styles.track, { height, backgroundColor: bg }]}>
      <View style={[styles.fill, { width: `${clamped}%`, height, backgroundColor: fill }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: 999,
    overflow: 'hidden',
    width: '100%',
  },
  fill: {
    borderRadius: 999,
  },
});
