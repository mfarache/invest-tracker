'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell
} from 'recharts';

// Sample stock data structure
interface StockDataPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  timestamp: number;
}

interface StockChartProps {
  data?: StockDataPoint[];
  symbol?: string;
  height?: number;
}

// Sample data for demonstration (similar to DevExpress demo)
const generateSampleData = (seed: number = 42): StockDataPoint[] => {
  const data: StockDataPoint[] = [];
  let basePrice = 100;
  
  // Use a seeded random function for consistent results
  const seededRandom = (seed: number) => {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  };
  
  // Fixed start date to avoid hydration issues
  const startDate = new Date('2024-02-01');
  
  for (let i = 0; i < 180; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    
    // Generate realistic OHLC data with seeded randomness
    const volatility = 0.02;
    const trend = Math.sin(i / 20) * 0.001;
    const randomChange = (seededRandom(seed + i) - 0.5) * volatility;
    
    basePrice = basePrice * (1 + trend + randomChange);
    
    const open = basePrice;
    const close = open * (1 + (seededRandom(seed + i + 1000) - 0.5) * 0.03);
    const high = Math.max(open, close) * (1 + seededRandom(seed + i + 2000) * 0.02);
    const low = Math.min(open, close) * (1 - seededRandom(seed + i + 3000) * 0.02);
    const volume = Math.floor(seededRandom(seed + i + 4000) * 1000000) + 500000;
    
    data.push({
      date: date.toISOString().split('T')[0],
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume,
      timestamp: date.getTime()
    });
  }
  
  return data;
};

// Custom candlestick component
const Candlestick = (props: any) => {
  const { payload, x, y, width, height } = props;
  
  if (!payload) return null;
  
  const { open, high, low, close } = payload;
  const isPositive = close >= open;
  const color = isPositive ? '#4ade80' : '#ef4444';
  const bodyHeight = Math.abs(close - open) * height / (payload.high - payload.low);
  const bodyY = y + (Math.max(close, open) - payload.high) * height / (payload.high - payload.low);
  
  return (
    <g>
      {/* High-Low line */}
      <line
        x1={x + width / 2}
        y1={y}
        x2={x + width / 2}
        y2={y + height}
        stroke={color}
        strokeWidth={1}
      />
      {/* Open-Close body */}
      <rect
        x={x + width * 0.2}
        y={bodyY}
        width={width * 0.6}
        height={Math.max(bodyHeight, 1)}
        fill={isPositive ? color : color}
        fillOpacity={isPositive ? 0.8 : 1}
        stroke={color}
        strokeWidth={1}
      />
    </g>
  );
};

// Custom tooltip
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const isPositive = data.close >= data.open;
    const change = data.close - data.open;
    const changePercent = ((change / data.open) * 100).toFixed(2);
    
    return (
      <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
        <p className="font-semibold text-gray-800 mb-2">{label}</p>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <span className="text-gray-600">Open:</span>
            <span className="ml-2 font-medium">${data.open.toFixed(2)}</span>
          </div>
          <div>
            <span className="text-gray-600">High:</span>
            <span className="ml-2 font-medium">${data.high.toFixed(2)}</span>
          </div>
          <div>
            <span className="text-gray-600">Low:</span>
            <span className="ml-2 font-medium">${data.low.toFixed(2)}</span>
          </div>
          <div>
            <span className="text-gray-600">Close:</span>
            <span className="ml-2 font-medium">${data.close.toFixed(2)}</span>
          </div>
        </div>
        <div className="mt-2 pt-2 border-t border-gray-100">
          <div className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? '+' : ''}{change.toFixed(2)} ({changePercent}%)
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Volume: {data.volume.toLocaleString()}
          </div>
        </div>
      </div>
    );
  }
  return null;
};

// Time range selector
const TimeRangeSelector = ({ onRangeChange, activeRange }: {
  onRangeChange: (range: string) => void;
  activeRange: string;
}) => {
  const ranges = [
    { label: '1D', value: '1D' },
    { label: '5D', value: '5D' },
    { label: '1M', value: '1M' },
    { label: '3M', value: '3M' },
    { label: '6M', value: '6M' },
    { label: '1Y', value: '1Y' },
    { label: 'ALL', value: 'ALL' }
  ];

  return (
    <div className="flex space-x-1 mb-4">
      {ranges.map((range) => (
        <button
          key={range.value}
          onClick={() => onRangeChange(range.value)}
          className={`px-3 py-1 text-sm rounded transition-colors ${
            activeRange === range.value
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {range.label}
        </button>
      ))}
    </div>
  );
};

const StockChart: React.FC<StockChartProps> = ({ 
  data, 
  symbol = 'SAMPLE', 
  height = 600 
}) => {
  const [activeRange, setActiveRange] = useState('3M');
  const [isClient, setIsClient] = useState(false);
  
  // Ensure component only renders on client to avoid hydration issues
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const stockData = data || generateSampleData();
  
  // Filter data based on selected range
  const filteredData = useMemo(() => {
    if (activeRange === 'ALL') {
      return stockData;
    }
    
    const now = new Date();
    let daysToSubtract = 0;
    
    switch (activeRange) {
      case '1D':
        daysToSubtract = 1;
        break;
      case '5D':
        daysToSubtract = 5;
        break;
      case '1M':
        daysToSubtract = 30;
        break;
      case '3M':
        daysToSubtract = 90;
        break;
      case '6M':
        daysToSubtract = 180;
        break;
      case '1Y':
        daysToSubtract = 365;
        break;
      default:
        return stockData;
    }
    
    // Get the most recent data points
    return stockData.slice(-daysToSubtract);
  }, [stockData, activeRange]);
  
  // Calculate price range for better scaling
  const priceRange = useMemo(() => {
    if (filteredData.length === 0) return { min: 0, max: 100 };
    
    const highs = filteredData.map(d => d.high);
    const lows = filteredData.map(d => d.low);
    const min = Math.min(...lows);
    const max = Math.max(...highs);
    const padding = (max - min) * 0.1;
    
    return {
      min: Math.max(0, min - padding),
      max: max + padding
    };
  }, [filteredData]);
  
  // Calculate current price and change
  const currentData = filteredData[filteredData.length - 1];
  const previousData = filteredData[filteredData.length - 2];
  const currentPrice = currentData?.close || 0;
  const priceChange = currentData && previousData ? currentData.close - previousData.close : 0;
  const priceChangePercent = previousData ? (priceChange / previousData.close) * 100 : 0;
  const isPositive = priceChange >= 0;

  // Don't render until client-side
  if (!isClient) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-lg" style={{ height }}>
        <div className="flex items-center justify-center h-full">
          <div className="text-gray-500">Loading chart...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">{symbol}</h2>
          <div className="flex items-center space-x-4 mt-2">
            <span className="text-3xl font-bold text-gray-900">
              ${currentPrice.toFixed(2)}
            </span>
            <div className={`flex items-center space-x-1 ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
              <span className="text-lg font-semibold">
                {isPositive ? '+' : ''}{priceChange.toFixed(2)}
              </span>
              <span className="text-sm">
                ({priceChangePercent.toFixed(2)}%)
              </span>
            </div>
          </div>
        </div>
        <TimeRangeSelector 
          onRangeChange={setActiveRange} 
          activeRange={activeRange} 
        />
      </div>

      {/* Main Chart */}
      <div style={{ height: height * 0.7 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={filteredData}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => {
                const date = new Date(value);
                return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
              }}
            />
            <YAxis 
              domain={[priceRange.min, priceRange.max]}
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => `$${value.toFixed(0)}`}
            />
            <Tooltip content={<CustomTooltip />} />
            
            {/* Candlestick bars */}
            <Bar 
              dataKey="high" 
              fill="transparent"
              shape={<Candlestick />}
            />
            
            {/* Moving average line */}
            <Line
              type="monotone"
              dataKey="close"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
              connectNulls
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Volume Chart */}
      <div style={{ height: height * 0.25 }} className="mt-4">
        <h3 className="text-sm font-semibold text-gray-600 mb-2">Volume</h3>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={filteredData}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 10 }}
              tickFormatter={(value) => {
                const date = new Date(value);
                return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
              }}
            />
            <YAxis 
              tick={{ fontSize: 10 }}
              tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
            />
            <Tooltip 
              formatter={(value: number) => [`${value.toLocaleString()}`, 'Volume']}
              labelFormatter={(label) => `Date: ${label}`}
            />
            <Bar dataKey="volume">
              {filteredData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.close >= entry.open ? '#4ade80' : '#ef4444'} 
                />
              ))}
            </Bar>
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default StockChart;
