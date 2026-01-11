# Quantified Self - Health Tracking Dashboard

A comprehensive personal health tracking application built with Next.js, TypeScript, and Tailwind CSS. Track your health metrics, discover insights, and visualize trends over time.

## Features

### 📊 Core Tracking Capabilities

- **Blood Sugar Monitoring**: Track glucose levels with timing context (fasting, before/after meals, bedtime)
- **Food Logging**: Log meals with timestamps, categorized by meal type (breakfast, lunch, dinner, snacks)
- **Weight Tracking**: Monitor weight changes over time with trend analysis
- **Cholesterol Management**: Track complete lipid profiles (Total, HDL, LDL, Triglycerides)
- **Vital Signs**: Monitor blood pressure, heart rate, and other vital measurements

### 🔍 Analytics & Insights

- **Food-Blood Sugar Correlation**: Automatically analyzes which foods impact your blood sugar levels
- **Trend Visualization**: Interactive charts showing trends for all health metrics
- **Statistical Analysis**: View min, max, average, and trend direction for each metric
- **Health Status Indicators**: Color-coded indicators showing whether readings are in healthy ranges

### 💾 Data Management

- **Local Storage**: All data stored locally in your browser - complete privacy
- **Export/Import**: Backup and restore your data as JSON files
- **Data Portability**: Transfer data between devices easily

### 🎯 Future-Ready Architecture

The application is built with extensibility in mind:
- Modular data types support adding new metric categories
- Generic storage layer for any type of quantified self data
- Easy to add finance tracking, sleep tracking, or any other metrics
- TypeScript ensures type safety as you expand functionality

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
npm run build
npm start
```

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Date Utilities**: date-fns
- **Storage**: Browser localStorage

## Project Structure

```
quantified-self/
├── app/                      # Next.js app directory
│   ├── blood-sugar/         # Blood sugar tracking page
│   ├── cholesterol/         # Cholesterol tracking page
│   ├── food/                # Food logging page
│   ├── insights/            # Correlation analysis page
│   ├── settings/            # Data management page
│   ├── vitals/              # Vital signs page
│   ├── weight/              # Weight tracking page
│   ├── layout.tsx           # Root layout with navigation
│   └── page.tsx             # Dashboard homepage
├── components/              # React components
│   └── Navigation.tsx       # Sidebar navigation
├── lib/                     # Utility libraries
│   ├── analytics.ts         # Data analysis functions
│   └── storage.ts           # localStorage wrapper
└── types/                   # TypeScript type definitions
    └── index.ts             # All data model types
```

## Usage Tips

1. **Log blood sugar within 2 hours after meals** for accurate food correlation analysis
2. **Export your data regularly** as a backup (Settings page)
3. **Track consistently** to see meaningful trends
4. **Use the Insights page** to discover which foods affect your blood sugar most

## Privacy & Security

- All data stored locally in your browser
- No data sent to any servers
- No tracking or analytics
- Export/import for data portability
- Complete control over your health data

## Future Enhancements

The architecture supports easy addition of:
- Sleep tracking
- Exercise/activity logging
- Medication tracking
- Financial metrics (spending, savings)
- Mood tracking
- Custom metric categories

## Disclaimer

This application is for personal health tracking and informational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult with qualified healthcare providers regarding your health.
