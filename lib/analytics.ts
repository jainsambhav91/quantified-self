import type {
  BloodSugarEntry,
  FoodEntry,
  FoodBloodSugarCorrelation,
  ChartDataPoint,
} from '@/types';
import { format, parseISO, differenceInHours } from 'date-fns';

// Calculate correlation between food and blood sugar spikes
export const calculateFoodBloodSugarCorrelation = (
  foodEntries: FoodEntry[],
  bloodSugarEntries: BloodSugarEntry[]
): FoodBloodSugarCorrelation[] => {
  const correlations: Map<string, { total: number; count: number; mealType: string }> =
    new Map();

  foodEntries.forEach((foodEntry) => {
    // Find blood sugar readings within 2 hours after the meal
    const mealTime = new Date(`${foodEntry.date}T${foodEntry.time}`);

    const relevantBloodSugar = bloodSugarEntries.filter((bs) => {
      const bsTime = new Date(bs.timestamp);
      const hoursDiff = differenceInHours(bsTime, mealTime);
      return hoursDiff >= 0 && hoursDiff <= 2;
    });

    if (relevantBloodSugar.length > 0) {
      // Calculate average spike for this meal
      const avgSpike =
        relevantBloodSugar.reduce((sum, bs) => sum + bs.value, 0) /
        relevantBloodSugar.length;

      // Track each food item separately
      foodEntry.foods.forEach((food) => {
        const existing = correlations.get(food);
        if (existing) {
          correlations.set(food, {
            total: existing.total + avgSpike,
            count: existing.count + 1,
            mealType: foodEntry.mealType,
          });
        } else {
          correlations.set(food, {
            total: avgSpike,
            count: 1,
            mealType: foodEntry.mealType,
          });
        }
      });
    }
  });

  // Convert to array and calculate averages
  const result: FoodBloodSugarCorrelation[] = Array.from(correlations.entries())
    .map(([food, data]) => ({
      foodItem: food,
      averageBloodSugarSpike: Math.round(data.total / data.count),
      occurrences: data.count,
      mealType: data.mealType as any,
    }))
    .sort((a, b) => b.averageBloodSugarSpike - a.averageBloodSugarSpike);

  return result;
};

// Prepare chart data from entries
export const prepareChartData = <T extends { date: string; value?: number }>(
  entries: T[],
  valueExtractor?: (entry: T) => number
): ChartDataPoint[] => {
  return entries.map((entry) => ({
    date: format(parseISO(entry.date), 'MM/dd'),
    value: valueExtractor ? valueExtractor(entry) : (entry.value ?? 0),
  }));
};

// Calculate statistics
export const calculateStats = (values: number[]) => {
  if (values.length === 0)
    return { min: 0, max: 0, avg: 0, latest: 0, trend: 0 };

  const min = Math.min(...values);
  const max = Math.max(...values);
  const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
  const latest = values[0]; // Assuming sorted newest first

  // Simple trend: compare first half average to second half average
  const midPoint = Math.floor(values.length / 2);
  const recentAvg =
    values.slice(0, midPoint).reduce((sum, val) => sum + val, 0) / midPoint || 0;
  const olderAvg =
    values.slice(midPoint).reduce((sum, val) => sum + val, 0) /
      (values.length - midPoint) || 0;
  const trend = recentAvg - olderAvg;

  return {
    min: Math.round(min * 100) / 100,
    max: Math.round(max * 100) / 100,
    avg: Math.round(avg * 100) / 100,
    latest: Math.round(latest * 100) / 100,
    trend: Math.round(trend * 100) / 100,
  };
};

// Get blood sugar range status
export const getBloodSugarStatus = (
  value: number
): 'low' | 'normal' | 'prediabetic' | 'high' => {
  if (value < 70) return 'low';
  if (value <= 100) return 'normal';
  if (value <= 125) return 'prediabetic';
  return 'high';
};

// Get BMI from weight and height
export const calculateBMI = (
  weightKg: number,
  heightCm: number
): number => {
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
};

// Get cholesterol risk level
export const getCholesterolRisk = (
  ldl: number,
  hdl: number
): 'optimal' | 'near-optimal' | 'borderline' | 'high' | 'very-high' => {
  const ratio = ldl / hdl;
  if (ratio < 3.5 && ldl < 100) return 'optimal';
  if (ratio < 4.5 && ldl < 130) return 'near-optimal';
  if (ratio < 5.5 || ldl < 160) return 'borderline';
  if (ldl < 190) return 'high';
  return 'very-high';
};
