'use client';

import { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { FoodBloodSugarCorrelation } from '@/types';
import { getFoodEntries, getBloodSugarEntries } from '@/lib/storage';
import { calculateFoodBloodSugarCorrelation } from '@/lib/analytics';

export default function InsightsPage() {
  const [correlations, setCorrelations] = useState<FoodBloodSugarCorrelation[]>(
    []
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInsights();
  }, []);

  const loadInsights = () => {
    const foodEntries = getFoodEntries();
    const bloodSugarEntries = getBloodSugarEntries();

    const correlationData = calculateFoodBloodSugarCorrelation(
      foodEntries,
      bloodSugarEntries
    );

    setCorrelations(correlationData);
    setLoading(false);
  };

  const getImpactLevel = (spike: number): { level: string; color: string } => {
    if (spike >= 140) return { level: 'High Impact', color: 'text-red-600' };
    if (spike >= 120) return { level: 'Moderate Impact', color: 'text-yellow-600' };
    if (spike >= 100) return { level: 'Low Impact', color: 'text-green-600' };
    return { level: 'Minimal Impact', color: 'text-blue-600' };
  };

  const chartData = correlations.slice(0, 10).map((c) => ({
    food: c.foodItem.length > 15 ? c.foodItem.substring(0, 15) + '...' : c.foodItem,
    spike: c.averageBloodSugarSpike,
  }));

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-500">Loading insights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Insights</h1>
        <p className="text-gray-600">
          Discover how different foods affect your blood sugar levels
        </p>
      </div>

      {correlations.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Not Enough Data Yet
          </h2>
          <p className="text-gray-600 mb-4">
            Start logging your meals and blood sugar readings to see correlations
            between your food intake and glucose levels.
          </p>
          <p className="text-sm text-gray-500">
            Tip: Log your blood sugar within 2 hours after meals for best results.
          </p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Top Foods by Blood Sugar Impact
            </h2>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="food" angle={-45} textAnchor="end" height={100} />
                <YAxis label={{ value: 'Blood Sugar (mg/dL)', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="spike" fill="#ef4444" name="Avg Blood Sugar" />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-4 flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-600 rounded"></div>
                <span>High Impact (&gt;140)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                <span>Moderate (120-140)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded"></div>
                <span>Low (100-120)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded"></div>
                <span>Minimal (&lt;100)</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Detailed Food Analysis
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Food Item
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Avg Blood Sugar
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Impact Level
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Meal Type
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Occurrences
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {correlations.map((correlation, idx) => {
                    const { level, color } = getImpactLevel(
                      correlation.averageBloodSugarSpike
                    );
                    return (
                      <tr key={idx}>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                          {correlation.foodItem}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {correlation.averageBloodSugarSpike} mg/dL
                        </td>
                        <td className={`px-4 py-3 text-sm font-medium ${color}`}>
                          {level}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 capitalize">
                          {correlation.mealType}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {correlation.occurrences}x
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-8">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">
              Understanding Your Results
            </h3>
            <ul className="text-sm text-blue-800 space-y-2">
              <li>
                • <strong>High Impact Foods:</strong> Consider reducing portions or
                pairing with protein/fiber
              </li>
              <li>
                • <strong>Data Collection:</strong> Blood sugar readings within 2
                hours after meals are used for analysis
              </li>
              <li>
                • <strong>Individual Variation:</strong> Everyone responds
                differently to foods. Use this as a personal guide.
              </li>
              <li>
                • <strong>Context Matters:</strong> Meal timing, activity level, and
                combinations affect results
              </li>
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
