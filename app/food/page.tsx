'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import type { FoodEntry, MealType } from '@/types';
import { getFoodEntries, addFoodEntry, deleteFoodEntry } from '@/lib/storage';

const mealTypeEmojis: Record<MealType, string> = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
  snack: '🍎',
};

export default function FoodPage() {
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    mealType: 'breakfast' as MealType,
    time: format(new Date(), 'HH:mm'),
    date: format(new Date(), 'yyyy-MM-dd'),
    foodItems: '',
    description: '',
    notes: '',
  });

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = () => {
    const data = getFoodEntries();
    setEntries(data);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const timestamp = new Date(`${formData.date}T${formData.time}`).getTime();

    const entry: FoodEntry = {
      id: `food-${Date.now()}`,
      mealType: formData.mealType,
      time: formData.time,
      date: formData.date,
      timestamp,
      foods: formData.foodItems.split(',').map((f) => f.trim()).filter(Boolean),
      description: formData.description,
      notes: formData.notes,
    };

    addFoodEntry(entry);
    loadEntries();
    setShowForm(false);
    setFormData({
      mealType: 'breakfast',
      time: format(new Date(), 'HH:mm'),
      date: format(new Date(), 'yyyy-MM-dd'),
      foodItems: '',
      description: '',
      notes: '',
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      deleteFoodEntry(id);
      loadEntries();
    }
  };

  const groupEntriesByDate = () => {
    const grouped: Record<string, FoodEntry[]> = {};
    entries.forEach((entry) => {
      if (!grouped[entry.date]) {
        grouped[entry.date] = [];
      }
      grouped[entry.date].push(entry);
    });
    return grouped;
  };

  const groupedEntries = groupEntriesByDate();
  const dates = Object.keys(groupedEntries).sort().reverse();

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Food Log</h1>
          <p className="text-gray-600">
            Track your meals and discover food-blood sugar correlations
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
        >
          {showForm ? 'Cancel' : '+ Log Meal'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Log a Meal
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meal Type
                </label>
                <select
                  value={formData.mealType}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      mealType: e.target.value as MealType,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="breakfast">🌅 Breakfast</option>
                  <option value="lunch">☀️ Lunch</option>
                  <option value="dinner">🌙 Dinner</option>
                  <option value="snack">🍎 Snack</option>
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Food Items (comma-separated)
              </label>
              <input
                type="text"
                required
                value={formData.foodItems}
                onChange={(e) =>
                  setFormData({ ...formData, foodItems: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="e.g., Oatmeal, Banana, Almonds"
              />
              <p className="text-sm text-gray-500 mt-1">
                Separate multiple items with commas
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                required
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                rows={3}
                placeholder="Describe your meal..."
              />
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
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                rows={2}
                placeholder="Any additional notes..."
              />
            </div>

            <button
              type="submit"
              className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              Save Meal
            </button>
          </form>
        </div>
      )}

      <div className="space-y-6">
        {entries.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-500">
              No food entries yet. Start logging your meals to track your diet.
            </p>
          </div>
        ) : (
          dates.map((date) => (
            <div key={date} className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {format(new Date(date), 'EEEE, MMMM dd, yyyy')}
              </h3>
              <div className="space-y-4">
                {groupedEntries[date]
                  .sort((a, b) => a.timestamp - b.timestamp)
                  .map((entry) => (
                    <div
                      key={entry.id}
                      className="border-l-4 border-green-500 pl-4 py-2"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xl">
                              {mealTypeEmojis[entry.mealType]}
                            </span>
                            <span className="font-semibold text-gray-900 capitalize">
                              {entry.mealType}
                            </span>
                            <span className="text-sm text-gray-500">
                              at {entry.time}
                            </span>
                          </div>
                          <p className="text-gray-700 mb-2">
                            {entry.description}
                          </p>
                          <div className="flex flex-wrap gap-2 mb-2">
                            {entry.foods.map((food, idx) => (
                              <span
                                key={idx}
                                className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full"
                              >
                                {food}
                              </span>
                            ))}
                          </div>
                          {entry.notes && (
                            <p className="text-sm text-gray-500 italic">
                              Note: {entry.notes}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => handleDelete(entry.id)}
                          className="text-red-600 hover:text-red-800 text-sm ml-4"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
