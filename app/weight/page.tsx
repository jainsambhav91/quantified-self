'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { WeightEntry } from '@/types';
import { getWeightEntries, addWeightEntry, deleteWeightEntry } from '@/lib/storage';
import { prepareChartData, calculateStats } from '@/lib/analytics';

export default function WeightPage() {
  const [entries, setEntries] = useState<WeightEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    value: '',
    unit: 'kg' as 'kg' | 'lbs',
    date: format(new Date(), 'yyyy-MM-dd'),
    notes: '',
  });

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = () => {
    const data = getWeightEntries();
    setEntries(data);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const timestamp = new Date(`${formData.date}T00:00:00`).getTime();

    const entry: WeightEntry = {
      id: `weight-${Date.now()}`,
      value: parseFloat(formData.value),
      unit: formData.unit,
      date: formData.date,
      timestamp,
      notes: formData.notes,
    };

    addWeightEntry(entry);
    loadEntries();
    setShowForm(false);
    setFormData({
      value: '',
      unit: 'kg',
      date: format(new Date(), 'yyyy-MM-dd'),
      notes: '',
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      deleteWeightEntry(id);
      loadEntries();
    }
  };

  const stats = calculateStats(entries.map((e) => e.value));
  const chartData = prepareChartData(entries.slice(0, 60).reverse());

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Weight Tracking
          </h1>
          <p className="text-gray-600">Monitor your weight trends over time</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors font-medium"
        >
          {showForm ? 'Cancel' : '+ Add Entry'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            New Weight Entry
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Weight
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={formData.value}
                  onChange={(e) =>
                    setFormData({ ...formData, value: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="e.g., 70.5"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Unit
                </label>
                <select
                  value={formData.unit}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      unit: e.target.value as 'kg' | 'lbs',
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="kg">Kilograms (kg)</option>
                  <option value="lbs">Pounds (lbs)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes (optional)
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                rows={3}
                placeholder="Any additional notes..."
              />
            </div>

            <button
              type="submit"
              className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition-colors font-medium"
            >
              Save Entry
            </button>
          </form>
        </div>
      )}

      {entries.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-sm text-gray-600 mb-1">Current Weight</h3>
              <p className="text-3xl font-bold text-gray-900">
                {stats.latest}
                <span className="text-lg text-gray-500 ml-1">
                  {entries[0]?.unit}
                </span>
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-sm text-gray-600 mb-1">Average</h3>
              <p className="text-3xl font-bold text-gray-900">
                {stats.avg}
                <span className="text-lg text-gray-500 ml-1">
                  {entries[0]?.unit}
                </span>
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-sm text-gray-600 mb-1">Minimum</h3>
              <p className="text-3xl font-bold text-gray-900">
                {stats.min}
                <span className="text-lg text-gray-500 ml-1">
                  {entries[0]?.unit}
                </span>
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-sm text-gray-600 mb-1">Maximum</h3>
              <p className="text-3xl font-bold text-gray-900">
                {stats.max}
                <span className="text-lg text-gray-500 ml-1">
                  {entries[0]?.unit}
                </span>
              </p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Weight Trend
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#9333ea"
                  strokeWidth={2}
                  name={`Weight (${entries[0]?.unit})`}
                />
              </LineChart>
            </ResponsiveContainer>
            {stats.trend !== 0 && (
              <div className="mt-4">
                <p
                  className={`text-sm ${
                    stats.trend > 0 ? 'text-red-600' : 'text-green-600'
                  }`}
                >
                  Trend: {stats.trend > 0 ? '↑' : '↓'} {Math.abs(stats.trend)}{' '}
                  {entries[0]?.unit} (recent vs older entries)
                </p>
              </div>
            )}
          </div>
        </>
      )}

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Weight History
        </h2>
        {entries.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No entries yet. Add your first weight measurement above.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Weight
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Change
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Notes
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {entries.map((entry, index) => {
                  const previousEntry = entries[index + 1];
                  const change = previousEntry
                    ? entry.value - previousEntry.value
                    : 0;

                  return (
                    <tr key={entry.id}>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {format(new Date(entry.date), 'MMM dd, yyyy')}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {entry.value} {entry.unit}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {previousEntry && (
                          <span
                            className={
                              change > 0
                                ? 'text-red-600'
                                : change < 0
                                ? 'text-green-600'
                                : 'text-gray-600'
                            }
                          >
                            {change > 0 ? '+' : ''}
                            {change.toFixed(1)} {entry.unit}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {entry.notes || '—'}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <button
                          onClick={() => handleDelete(entry.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
