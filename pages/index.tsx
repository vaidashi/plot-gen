"use client"

import PlotForm from './product';
//import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-12">
        {/* Navigation */}
        <nav className="flex justify-between items-center mb-12">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
            Movie Gen Pro
          </h1>
        </nav>

        {/* Hero Section */}
        <div className="text-center py-16">
          <h2 className="text-6xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-6">
            Generate Your
            <br />
            Movie Notes
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-12 max-w-2xl mx-auto">
            AI-powered assistant that generates detailed summaries from your plot notes
          </p>

          {/* Features Grid */}
          <div className="flex justify-center mb-12">
            <div className="max-w-sm">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl blur opacity-25 group-hover:opacity-40 transition duration-300"></div>
                <div className="relative bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 backdrop-blur-sm">
                  <div className="text-3xl mb-4">📋</div>
                  <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">Plot Generated Summaries</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    Generate comprehensive movie plot summaries from your notes
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Plot Form Component */}
          <PlotForm />
        </div>

      </div>
    </main>
  );
}