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
import type { BloodPressureEntry } from '@/types';
import {
  getBloodPressureEntries,
  addBloodPressureEntry,
  deleteBloodPressureEntry,
} from '@/lib/storage';

export default function VitalsPage() {
  const [entries, setEntries] = useState<BloodPressureEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    systolic: '',
    diastolic: '',
    heartRate: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    time: format(new Date(), 'HH:mm'),
    notes: '',
  });

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = () => {
    const data = getBloodPressureEntries();
    setEntries(data);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const timestamp = new Date(`${formData.date}T${formData.time}`).getTime();

    const entry: BloodPressureEntry = {
      id: `bp-${Date.now()}`,
      systolic: parseInt(formData.systolic),
      diastolic: parseInt(formData.diastolic),
      heartRate: formData.heartRate ? parseInt(formData.heartRate) : undefined,
      date: formData.date,
      timestamp,
      notes: formData.notes,
    };

    addBloodPressureEntry(entry);
    loadEntries();
    setShowForm(false);
    setFormData({
      systolic: '',
      diastolic: '',
      heartRate: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      time: format(new Date(), 'HH:mm'),
      notes: '',
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      deleteBloodPressureEntry(id);
      loadEntries();
    }
  };

  const getBPStatus = (systolic: number, diastolic: number): {
    status: string;
    color: string;
  } => {
    if (systolic >= 180 || diastolic >= 120)
      return { status: 'Hypertensive Crisis', color: 'text-red-700 bg-red-100' };
    if (systolic >= 140 || diastolic >= 90)
      return { status: 'High', color: 'text-red-600 bg-red-50' };
    if (systolic >= 130 || diastolic >= 80)
      return { status: 'Elevated', color: 'text-yellow-600 bg-yellow-50' };
    if (systolic >= 120 && diastolic < 80)
      return { status: 'Elevated', color: 'text-yellow-600 bg-yellow-50' };
    return { status: 'Normal', color: 'text-green-600 bg-green-50' };
  };

  const chartData = entries
    .slice(0, 30)
    .reverse()
    .map((entry) => ({
      date: format(new Date(entry.timestamp), 'MM/dd'),
      Systolic: entry.systolic,
      Diastolic: entry.diastolic,
      'Heart Rate': entry.heartRate || null,
    }));

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Vital Signs
          </h1>
          <p className="text-gray-600">
            Track blood pressure, heart rate, and other vitals
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        >
          {showForm ? 'Cancel' : '+ Add Entry'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            New Vitals Entry
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Systolic (mmHg)
                </label>
                <input
                  type="number"
                  required
                  value={formData.systolic}
                  onChange={(e) =>
                    setFormData({ ...formData, systolic: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="e.g., 120"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Diastolic (mmHg)
                </label>
                <input
                  type="number"
                  required
                  value={formData.diastolic}
                  onChange={(e) =>
                    setFormData({ ...formData, diastolic: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="e.g., 80"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Heart Rate (bpm) - Optional
                </label>
                <input
                  type="number"
                  value={formData.heartRate}
                  onChange={(e) =>
                    setFormData({ ...formData, heartRate: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="e.g., 72"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time
                </label>
                <input
                  type="time"
                  required
                  value={formData.time}
                  onChange={(e) =>
                    setFormData({ ...formData, time: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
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
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                rows={3}
                placeholder="Any additional notes..."
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              Save Entry
            </button>
          </form>
        </div>
      )}

      {entries.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Blood Pressure & Heart Rate Trends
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
                dataKey="Systolic"
                stroke="#dc2626"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="Diastolic"
                stroke="#2563eb"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="Heart Rate"
                stroke="#16a34a"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Vitals History
        </h2>
        {entries.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No entries yet. Add your first vital signs reading above.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Date & Time
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Blood Pressure
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Heart Rate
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
                  const { status, color } = getBPStatus(
                    entry.systolic,
                    entry.diastolic
                  );

                  return (
                    <tr key={entry.id}>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {format(new Date(entry.timestamp), 'MMM dd, yyyy HH:mm')}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {entry.systolic}/{entry.diastolic} mmHg
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${color}`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {entry.heartRate ? `${entry.heartRate} bpm` : '—'}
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
          Understanding Blood Pressure
        </h3>
        <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <p className="font-medium mb-2">Blood Pressure Categories:</p>
            <ul className="space-y-1">
              <li>• Normal: &lt;120/80 mmHg</li>
              <li>• Elevated: 120-129/&lt;80 mmHg</li>
              <li>• High (Stage 1): 130-139/80-89 mmHg</li>
              <li>• High (Stage 2): ≥140/≥90 mmHg</li>
              <li>• Crisis: &gt;180/&gt;120 mmHg</li>
            </ul>
          </div>
          <div>
            <p className="font-medium mb-2">Heart Rate (Resting):</p>
            <ul className="space-y-1">
              <li>• Excellent: 50-60 bpm</li>
              <li>• Good: 60-70 bpm</li>
              <li>• Normal: 70-80 bpm</li>
              <li>• Above Average: 80-90 bpm</li>
              <li>• High: &gt;90 bpm</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
