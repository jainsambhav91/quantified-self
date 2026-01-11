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
import type { CholesterolEntry } from '@/types';
import {
  getCholesterolEntries,
  addCholesterolEntry,
  deleteCholesterolEntry,
} from '@/lib/storage';
import { getCholesterolRisk } from '@/lib/analytics';

export default function CholesterolPage() {
  const [entries, setEntries] = useState<CholesterolEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    totalCholesterol: '',
    hdl: '',
    ldl: '',
    triglycerides: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    notes: '',
  });

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = () => {
    const data = getCholesterolEntries();
    setEntries(data);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const timestamp = new Date(`${formData.date}T00:00:00`).getTime();
    const total = parseFloat(formData.totalCholesterol);
    const hdl = parseFloat(formData.hdl);
    const ldl = parseFloat(formData.ldl);

    const entry: CholesterolEntry = {
      id: `chol-${Date.now()}`,
      totalCholesterol: total,
      hdl,
      ldl,
      triglycerides: parseFloat(formData.triglycerides),
      ratio: Math.round((total / hdl) * 10) / 10,
      date: formData.date,
      timestamp,
      notes: formData.notes,
    };

    addCholesterolEntry(entry);
    loadEntries();
    setShowForm(false);
    setFormData({
      totalCholesterol: '',
      hdl: '',
      ldl: '',
      triglycerides: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      notes: '',
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      deleteCholesterolEntry(id);
      loadEntries();
    }
  };

  const chartData = entries
    .slice(0, 12)
    .reverse()
    .map((entry) => ({
      date: format(new Date(entry.date), 'MM/dd'),
      Total: entry.totalCholesterol,
      HDL: entry.hdl,
      LDL: entry.ldl,
      Triglycerides: entry.triglycerides,
    }));

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Cholesterol Tracking
          </h1>
          <p className="text-gray-600">
            Monitor your cholesterol levels and lipid profile
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors font-medium"
        >
          {showForm ? 'Cancel' : '+ Add Entry'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            New Cholesterol Panel
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total Cholesterol (mg/dL)
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={formData.totalCholesterol}
                  onChange={(e) =>
                    setFormData({ ...formData, totalCholesterol: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="e.g., 200"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  HDL (Good Cholesterol) mg/dL
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={formData.hdl}
                  onChange={(e) =>
                    setFormData({ ...formData, hdl: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="e.g., 50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  LDL (Bad Cholesterol) mg/dL
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={formData.ldl}
                  onChange={(e) =>
                    setFormData({ ...formData, ldl: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="e.g., 100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Triglycerides (mg/dL)
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={formData.triglycerides}
                  onChange={(e) =>
                    setFormData({ ...formData, triglycerides: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="e.g., 150"
                />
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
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
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                rows={3}
                placeholder="Any additional notes..."
              />
            </div>

            <button
              type="submit"
              className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              Save Entry
            </button>
          </form>
        </div>
      )}

      {entries.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Cholesterol Trends
          </h2>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="Total"
                stroke="#dc2626"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="HDL"
                stroke="#16a34a"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="LDL"
                stroke="#ea580c"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="Triglycerides"
                stroke="#9333ea"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-600 rounded"></div>
              <span>Total Cholesterol</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-600 rounded"></div>
              <span>HDL (Good)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-orange-600 rounded"></div>
              <span>LDL (Bad)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-600 rounded"></div>
              <span>Triglycerides</span>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Cholesterol History
        </h2>
        {entries.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No entries yet. Add your first cholesterol panel above.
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
                    Total
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    HDL
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    LDL
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Triglycerides
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Ratio
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Risk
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
                {entries.map((entry) => {
                  const risk = getCholesterolRisk(entry.ldl, entry.hdl);
                  const riskColors: Record<string, string> = {
                    optimal: 'text-green-600 bg-green-50',
                    'near-optimal': 'text-blue-600 bg-blue-50',
                    borderline: 'text-yellow-600 bg-yellow-50',
                    high: 'text-orange-600 bg-orange-50',
                    'very-high': 'text-red-600 bg-red-50',
                  };

                  return (
                    <tr key={entry.id}>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {format(new Date(entry.date), 'MMM dd, yyyy')}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {entry.totalCholesterol}
                      </td>
                      <td className="px-4 py-3 text-sm text-green-600 font-medium">
                        {entry.hdl}
                      </td>
                      <td className="px-4 py-3 text-sm text-orange-600 font-medium">
                        {entry.ldl}
                      </td>
                      <td className="px-4 py-3 text-sm text-purple-600 font-medium">
                        {entry.triglycerides}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {entry.ratio}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${riskColors[risk]}`}
                        >
                          {risk}
                        </span>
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

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-8">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">
          Understanding Your Cholesterol
        </h3>
        <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <p className="font-medium mb-2">Healthy Ranges:</p>
            <ul className="space-y-1">
              <li>• Total: &lt;200 mg/dL</li>
              <li>• HDL: &gt;40 mg/dL (men), &gt;50 mg/dL (women)</li>
              <li>• LDL: &lt;100 mg/dL</li>
              <li>• Triglycerides: &lt;150 mg/dL</li>
            </ul>
          </div>
          <div>
            <p className="font-medium mb-2">Risk Ratio (Total/HDL):</p>
            <ul className="space-y-1">
              <li>• Optimal: &lt;3.5</li>
              <li>• Near-Optimal: 3.5-4.5</li>
              <li>• Borderline: 4.5-5.5</li>
              <li>• High: &gt;5.5</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
