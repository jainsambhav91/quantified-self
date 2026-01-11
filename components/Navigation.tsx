'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: 'Dashboard', icon: '📊' },
  { href: '/blood-sugar', label: 'Blood Sugar', icon: '🩸' },
  { href: '/food', label: 'Food Log', icon: '🍽️' },
  { href: '/weight', label: 'Weight', icon: '⚖️' },
  { href: '/cholesterol', label: 'Cholesterol', icon: '💉' },
  { href: '/vitals', label: 'Vitals', icon: '❤️' },
  { href: '/insights', label: 'Insights', icon: '💡' },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="bg-white border-r border-gray-200 w-64 min-h-screen p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Quantified Self</h1>
        <p className="text-sm text-gray-500 mt-1">Health Tracker</p>
      </div>

      <ul className="space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-medium'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto pt-8 border-t border-gray-200">
        <Link
          href="/settings"
          className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
        >
          <span className="text-xl">⚙️</span>
          <span>Settings</span>
        </Link>
      </div>
    </nav>
  );
}
