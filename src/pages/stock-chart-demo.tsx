import React from 'react';
import Head from 'next/head';
import Layout from '../components/Layout';
import StockChart from '../components/StockChart';

const StockChartDemo: React.FC = () => {
  return (
    <>
      <Head>
        <title>Investment Tracker - Stock Chart Demo</title>
        <meta name="description" content="Interactive stock chart component with candlestick patterns and volume indicators" />
      </Head>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Stock Chart Demo
          </h1>
          <p className="text-gray-600">
            Interactive stock chart component similar to DevExpress demo with candlestick patterns, volume indicators, and time range selection.
          </p>
        </div>

        {/* Main Stock Chart */}
        <div className="mb-8">
          <StockChart 
            symbol="AAPL" 
            height={600}
          />
        </div>

        {/* Multiple Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <StockChart 
            symbol="GOOGL" 
            height={400}
          />
          <StockChart 
            symbol="MSFT" 
            height={400}
          />
        </div>

        {/* Features Description */}
        <div className="mt-12 bg-gray-50 p-6 rounded-lg">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h3 className="font-semibold text-gray-700 mb-2">📊 Candlestick Charts</h3>
              <p className="text-sm text-gray-600">
                OHLC (Open, High, Low, Close) candlestick visualization with color-coded positive/negative movements.
              </p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h3 className="font-semibold text-gray-700 mb-2">📈 Volume Indicators</h3>
              <p className="text-sm text-gray-600">
                Volume chart below the main price chart with color-coded bars matching price movements.
              </p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h3 className="font-semibold text-gray-700 mb-2">⏱️ Time Range Selection</h3>
              <p className="text-sm text-gray-600">
                Interactive buttons for 1D, 5D, 1M, 3M, 6M, 1Y, and ALL time ranges.
              </p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h3 className="font-semibold text-gray-700 mb-2">🎯 Interactive Tooltips</h3>
              <p className="text-sm text-gray-600">
                Detailed hover tooltips showing OHLC data, price changes, and volume information.
              </p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h3 className="font-semibold text-gray-700 mb-2">📱 Responsive Design</h3>
              <p className="text-sm text-gray-600">
                Fully responsive charts that adapt to different screen sizes and orientations.
              </p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h3 className="font-semibold text-gray-700 mb-2">🎨 Modern Styling</h3>
              <p className="text-sm text-gray-600">
                Clean, modern design with Tailwind CSS styling matching your existing dashboard.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default StockChartDemo;
