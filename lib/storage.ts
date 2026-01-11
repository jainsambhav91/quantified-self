import type {
  HealthData,
  BloodSugarEntry,
  FoodEntry,
  WeightEntry,
  CholesterolEntry,
  BloodPressureEntry,
  VitalsEntry,
  CustomMetricEntry,
} from '@/types';

const STORAGE_KEY = 'quantified-self-data';

// Initialize empty health data
const getEmptyHealthData = (): HealthData => ({
  bloodSugar: [],
  food: [],
  weight: [],
  cholesterol: [],
  bloodPressure: [],
  vitals: [],
  customMetrics: [],
});

// Get all health data from localStorage
export const getAllData = (): HealthData => {
  if (typeof window === 'undefined') return getEmptyHealthData();

  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return getEmptyHealthData();
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return getEmptyHealthData();
  }
};

// Save all health data to localStorage
const saveAllData = (data: HealthData): void => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

// Generic function to add entry to any collection
const addEntry = <T extends keyof HealthData>(
  collection: T,
  entry: HealthData[T][number]
): void => {
  const data = getAllData();
  (data[collection] as any[]).push(entry);
  // Sort by timestamp (newest first)
  (data[collection] as any[]).sort((a, b) => b.timestamp - a.timestamp);
  saveAllData(data);
};

// Generic function to update entry in any collection
const updateEntry = <T extends keyof HealthData>(
  collection: T,
  id: string,
  updates: Partial<HealthData[T][number]>
): void => {
  const data = getAllData();
  const index = (data[collection] as any[]).findIndex((entry) => entry.id === id);
  if (index !== -1) {
    (data[collection] as any[])[index] = {
      ...(data[collection] as any[])[index],
      ...updates,
    };
    saveAllData(data);
  }
};

// Generic function to delete entry from any collection
const deleteEntry = <T extends keyof HealthData>(
  collection: T,
  id: string
): void => {
  const data = getAllData();
  (data[collection] as any[]) = (data[collection] as any[]).filter(
    (entry) => entry.id !== id
  );
  saveAllData(data);
};

// Generic function to get entries from any collection
const getEntries = <T extends keyof HealthData>(
  collection: T
): HealthData[T] => {
  const data = getAllData();
  return data[collection];
};

// Blood Sugar operations
export const addBloodSugarEntry = (entry: BloodSugarEntry) =>
  addEntry('bloodSugar', entry);
export const updateBloodSugarEntry = (id: string, updates: Partial<BloodSugarEntry>) =>
  updateEntry('bloodSugar', id, updates);
export const deleteBloodSugarEntry = (id: string) =>
  deleteEntry('bloodSugar', id);
export const getBloodSugarEntries = () => getEntries('bloodSugar');

// Food operations
export const addFoodEntry = (entry: FoodEntry) => addEntry('food', entry);
export const updateFoodEntry = (id: string, updates: Partial<FoodEntry>) =>
  updateEntry('food', id, updates);
export const deleteFoodEntry = (id: string) => deleteEntry('food', id);
export const getFoodEntries = () => getEntries('food');

// Weight operations
export const addWeightEntry = (entry: WeightEntry) => addEntry('weight', entry);
export const updateWeightEntry = (id: string, updates: Partial<WeightEntry>) =>
  updateEntry('weight', id, updates);
export const deleteWeightEntry = (id: string) => deleteEntry('weight', id);
export const getWeightEntries = () => getEntries('weight');

// Cholesterol operations
export const addCholesterolEntry = (entry: CholesterolEntry) =>
  addEntry('cholesterol', entry);
export const updateCholesterolEntry = (id: string, updates: Partial<CholesterolEntry>) =>
  updateEntry('cholesterol', id, updates);
export const deleteCholesterolEntry = (id: string) =>
  deleteEntry('cholesterol', id);
export const getCholesterolEntries = () => getEntries('cholesterol');

// Blood Pressure operations
export const addBloodPressureEntry = (entry: BloodPressureEntry) =>
  addEntry('bloodPressure', entry);
export const updateBloodPressureEntry = (id: string, updates: Partial<BloodPressureEntry>) =>
  updateEntry('bloodPressure', id, updates);
export const deleteBloodPressureEntry = (id: string) =>
  deleteEntry('bloodPressure', id);
export const getBloodPressureEntries = () => getEntries('bloodPressure');

// Vitals operations
export const addVitalsEntry = (entry: VitalsEntry) => addEntry('vitals', entry);
export const updateVitalsEntry = (id: string, updates: Partial<VitalsEntry>) =>
  updateEntry('vitals', id, updates);
export const deleteVitalsEntry = (id: string) => deleteEntry('vitals', id);
export const getVitalsEntries = () => getEntries('vitals');

// Custom Metrics operations (for future extensibility)
export const addCustomMetricEntry = (entry: CustomMetricEntry) =>
  addEntry('customMetrics', entry);
export const updateCustomMetricEntry = (id: string, updates: Partial<CustomMetricEntry>) =>
  updateEntry('customMetrics', id, updates);
export const deleteCustomMetricEntry = (id: string) =>
  deleteEntry('customMetrics', id);
export const getCustomMetricEntries = () => getEntries('customMetrics');

// Export/Import functionality
export const exportData = (): string => {
  const data = getAllData();
  return JSON.stringify(data, null, 2);
};

export const importData = (jsonString: string): boolean => {
  try {
    const data = JSON.parse(jsonString) as HealthData;
    saveAllData(data);
    return true;
  } catch (error) {
    console.error('Error importing data:', error);
    return false;
  }
};

// Clear all data (use with caution)
export const clearAllData = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
};
