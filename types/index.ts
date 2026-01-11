// Base type for all metric entries
export interface BaseEntry {
  id: string;
  date: string; // ISO date string
  timestamp: number;
  notes?: string;
}

// Blood Sugar Entry
export interface BloodSugarEntry extends BaseEntry {
  value: number; // mg/dL
  timing: 'fasting' | 'before-meal' | 'after-meal' | 'bedtime' | 'other';
}

// Meal types
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

// Food Entry
export interface FoodEntry extends BaseEntry {
  mealType: MealType;
  time: string; // HH:mm format
  foods: string[]; // Array of food items
  description: string;
}

// Weight Entry
export interface WeightEntry extends BaseEntry {
  value: number; // in kg or lbs
  unit: 'kg' | 'lbs';
}

// Cholesterol Entry
export interface CholesterolEntry extends BaseEntry {
  totalCholesterol: number; // mg/dL
  hdl: number; // mg/dL (good cholesterol)
  ldl: number; // mg/dL (bad cholesterol)
  triglycerides: number; // mg/dL
  ratio?: number; // Total/HDL ratio (calculated)
}

// Blood Pressure Entry
export interface BloodPressureEntry extends BaseEntry {
  systolic: number; // mmHg
  diastolic: number; // mmHg
  heartRate?: number; // bpm
}

// General Vitals Entry
export interface VitalsEntry extends BaseEntry {
  temperature?: number; // Fahrenheit or Celsius
  temperatureUnit?: 'F' | 'C';
  oxygenSaturation?: number; // percentage
  respiratoryRate?: number; // breaths per minute
  [key: string]: any; // Allow for future extensibility
}

// Generic metric entry for future extensibility
export interface CustomMetricEntry extends BaseEntry {
  metricType: string;
  value: number | string | Record<string, any>;
  unit?: string;
}

// All data collections
export interface HealthData {
  bloodSugar: BloodSugarEntry[];
  food: FoodEntry[];
  weight: WeightEntry[];
  cholesterol: CholesterolEntry[];
  bloodPressure: BloodPressureEntry[];
  vitals: VitalsEntry[];
  customMetrics: CustomMetricEntry[]; // For future extensibility
}

// Chart data point
export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
}

// Correlation analysis
export interface FoodBloodSugarCorrelation {
  foodItem: string;
  averageBloodSugarSpike: number;
  occurrences: number;
  mealType: MealType;
}
