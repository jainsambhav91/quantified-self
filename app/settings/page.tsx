'use client';

import { useState } from 'react';
import { exportData, importData, clearAllData } from '@/lib/storage';

export default function SettingsPage() {
  const [importFile, setImportFile] = useState<string>('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quantified-self-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setMessage({ type: 'success', text: 'Data exported successfully!' });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleImport = () => {
    if (!importFile) {
      setMessage({ type: 'error', text: 'Please paste JSON data first' });
      return;
    }

    const success = importData(importFile);
    if (success) {
      setMessage({ type: 'success', text: 'Data imported successfully! Refresh the page to see changes.' });
      setImportFile('');
    } else {
      setMessage({ type: 'error', text: 'Failed to import data. Please check the JSON format.' });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImportFile(event.target?.result as string);
      };
      reader.readAsText(file);
    }
  };

  const handleClearData = () => {
    if (
      confirm(
        'Are you sure you want to delete ALL data? This action cannot be undone. Please export your data first if you want to keep a backup.'
      )
    ) {
      if (
        confirm(
          'This is your final warning. All your health data will be permanently deleted. Are you absolutely sure?'
        )
      ) {
        clearAllData();
        setMessage({ type: 'success', text: 'All data cleared. Refresh the page.' });
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Settings</h1>
        <p className="text-gray-600">Manage your data and preferences</p>
      </div>

      {message && (
        <div
          className={`mb-6 p-4 rounded-lg ${
            message.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Data Export
          </h2>
          <p className="text-gray-600 mb-4">
            Download all your health data as a JSON file. You can use this to create
            backups or transfer data between devices.
          </p>
          <button
            onClick={handleExport}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Export All Data
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Data Import
          </h2>
          <p className="text-gray-600 mb-4">
            Import health data from a previously exported JSON file. This will
            replace all current data.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload JSON file
              </label>
              <input
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Or paste JSON data
              </label>
              <textarea
                value={importFile}
                onChange={(e) => setImportFile(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                rows={8}
                placeholder='Paste your exported JSON data here...'
              />
            </div>

            <button
              onClick={handleImport}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              Import Data
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Data Storage
          </h2>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <p className="text-sm text-blue-800">
              <strong>Privacy Note:</strong> All your data is stored locally in your
              browser using localStorage. No data is sent to any server. Your health
              information stays completely private on your device.
            </p>
          </div>
          <p className="text-gray-600 mb-4">
            Data is automatically saved as you add entries. If you clear your browser
            data or use a different device, you'll need to import your data backup.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-2 border-red-200">
          <h2 className="text-xl font-semibold text-red-700 mb-4">
            Danger Zone
          </h2>
          <p className="text-gray-600 mb-4">
            This action cannot be undone. Please export your data before clearing if
            you want to keep a backup.
          </p>
          <button
            onClick={handleClearData}
            className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors font-medium"
          >
            Clear All Data
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">About</h2>
          <div className="text-gray-600 space-y-2">
            <p>
              <strong>Quantified Self</strong> - A personal health tracking
              application
            </p>
            <p className="text-sm">
              Track blood sugar, food intake, weight, cholesterol, blood pressure,
              and other vital signs. Discover correlations between your diet and
              health markers.
            </p>
            <p className="text-sm">
              Built with Next.js, TypeScript, Tailwind CSS, and Recharts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
