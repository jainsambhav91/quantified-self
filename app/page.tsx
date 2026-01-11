'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  getBloodSugarEntries,
  getWeightEntries,
  getCholesterolEntries,
  getFoodEntries,
} from '@/lib/storage';
import { calculateStats } from '@/lib/analytics';

export default function Home() {
  const [stats, setStats] = useState<{
    bloodSugar: { latest: number; avg: number; trend: number };
    weight: { latest: number; trend: number };
    cholesterol: { latest: number };
    foodEntries: number;
  } | null>(null);

  useEffect(() => {
    const bloodSugarEntries = getBloodSugarEntries();
    const weightEntries = getWeightEntries();
    const cholesterolEntries = getCholesterolEntries();
    const foodEntries = getFoodEntries();

    const bsStats = calculateStats(bloodSugarEntries.map((e) => e.value));
    const weightStats = calculateStats(weightEntries.map((e) => e.value));
    const cholStats = calculateStats(
      cholesterolEntries.map((e) => e.totalCholesterol)
    );

    setStats({
      bloodSugar: {
        latest: bsStats.latest,
        avg: bsStats.avg,
        trend: bsStats.trend,
      },
      weight: {
        latest: weightStats.latest,
        trend: weightStats.trend,
      },
      cholesterol: {
        latest: cholStats.latest,
      },
      foodEntries: foodEntries.length,
    });
  }, []);

  const StatCard = ({
    title,
    value,
    unit,
    trend,
    href,
    icon,
  }: {
    title: string;
    value: number;
    unit: string;
    trend?: number;
    href: string;
    icon: string;
  }) => (
    <Link
      href={href}
      className="block bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-gray-600 text-sm font-medium">{title}</h3>
        <span className="text-2xl">{icon}</span>
      </div>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-3xl font-bold text-gray-900">
            {value > 0 ? value : '—'}
            <span className="text-lg text-gray-500 ml-1">{value > 0 && unit}</span>
          </p>
          {trend !== undefined && trend !== 0 && value > 0 && (
            <p
              className={`text-sm mt-1 ${
                trend > 0 ? 'text-red-600' : 'text-green-600'
              }`}
            >
              {trend > 0 ? '↑' : '↓'} {Math.abs(trend)} {unit}
            </p>
          )}
        </div>
      </div>
    </Link>
  );

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Health Dashboard
        </h1>
        <p className="text-gray-600">
          Track your health metrics and gain insights into your wellness
        </p>
      </div>

      {stats && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Blood Sugar"
              value={stats.bloodSugar.latest}
              unit="mg/dL"
              trend={stats.bloodSugar.trend}
              href="/blood-sugar"
              icon="🩸"
            />
            <StatCard
              title="Weight"
              value={stats.weight.latest}
              unit="kg"
              trend={stats.weight.trend}
              href="/weight"
              icon="⚖️"
            />
            <StatCard
              title="Total Cholesterol"
              value={stats.cholesterol.latest}
              unit="mg/dL"
              href="/cholesterol"
              icon="💉"
            />
            <StatCard
              title="Food Entries"
              value={stats.foodEntries}
              unit="meals"
              href="/food"
              icon="🍽️"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Quick Actions
              </h2>
              <div className="space-y-3">
                <Link
                  href="/blood-sugar"
                  className="block w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors text-center font-medium"
                >
                  Log Blood Sugar
                </Link>
                <Link
                  href="/food"
                  className="block w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors text-center font-medium"
                >
                  Log Meal
                </Link>
                <Link
                  href="/insights"
                  className="block w-full bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 transition-colors text-center font-medium"
                >
                  View Insights
                </Link>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                About Quantified Self
              </h2>
              <p className="text-gray-600 mb-4">
                This app helps you track your health metrics including blood sugar,
                food intake, weight, cholesterol, and other vitals. Monitor trends
                and discover correlations between your diet and health markers.
              </p>
              <p className="text-sm text-gray-500">
                All data is stored locally in your browser. Export your data anytime
                from the Settings page.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
