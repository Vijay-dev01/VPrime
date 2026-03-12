import { useMemo } from 'react';
import { BarChart } from 'react-native-gifted-charts';
import { StyleSheet, Text, View } from 'react-native';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export interface DayDatum {
  label: string;
  value: number;
  date?: string;
}

interface WeeklyChartProps {
  data: DayDatum[];
  title?: string;
  height?: number;
}

export function WeeklyChart({ data, title, height = 200 }: WeeklyChartProps) {
  const scheme = useColorScheme();
  const c = Colors[scheme];
  const chartData = useMemo(
    () =>
      data.map((d) => ({
        value: d.value,
        label: d.label,
        frontColor: c.progress,
      })),
    [data, c.progress]
  );

  if (data.length === 0) {
    return (
      <View style={[styles.wrap, { height }]}>
        {title && <Text style={[styles.title, { color: c.text }]}>{title}</Text>}
        <Text style={[styles.empty, { color: c.tabIconDefault }]}>No data</Text>
      </View>
    );
  }

  return (
    <View style={[styles.wrap, { height: height + 40 }]}>
      {title && <Text style={[styles.title, { color: c.text }]}>{title}</Text>}
      <BarChart
        data={chartData}
        barWidth={22}
        spacing={12}
        roundedTop
        roundedBottom
        hideRules
        xAxisColor={c.border}
        yAxisColor={c.border}
        yAxisTextStyle={{ color: c.tabIconDefault, fontSize: 10 }}
        xAxisLabelTextStyle={{ color: c.tabIconDefault, fontSize: 10 }}
        noOfSections={4}
        maxValue={Math.max(1, ...data.map((d) => d.value)) + 1}
        height={height}
        showValuesAsTopLabel
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginVertical: 8 },
  title: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  empty: { fontSize: 14, textAlign: 'center', paddingVertical: 16 },
});
