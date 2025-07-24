import React, { useState, useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  Legend, ResponsiveContainer, TooltipProps 
} from 'recharts';
import { 
  FormControl, InputLabel, Select, MenuItem, 
  Box, Typography, Paper, SelectChangeEvent 
} from '@mui/material';
import { ParsedTransaction } from '../data/types';
import { format, startOfWeek, startOfMonth } from 'date-fns';

interface PortfolioPerformanceChartProps {
  transactions: ParsedTransaction[];
  initialBalance?: number;
}


const PortfolioPerformanceChart: React.FC<PortfolioPerformanceChartProps> = ({ 
  transactions, 
  initialBalance = 30000 
}) => {
  const [timeSeries, setTimeSeries] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const performanceData = useMemo(() => {
    const sortedTransactions = [...transactions].sort((a, b) => a.date.getTime() - b.date.getTime());
    let runningBalance = initialBalance;
    const data: { date: Date; value: number }[] = [];
    sortedTransactions.forEach(transaction => {
      runningBalance += transaction.amount;
      data.push({ date: transaction.date, value: runningBalance });
    });

    if (data.length === 0) return [];

    const groupedData: Record<string, number> = {};
    data.forEach(item => {
      let key = '';
      if (timeSeries === 'daily') {
        key = format(item.date, 'yyyy-MM-dd');
      } else if (timeSeries === 'weekly') {
        key = format(startOfWeek(item.date), 'yyyy-MM-dd');
      } else if (timeSeries === 'monthly') {
        key = format(startOfMonth(item.date), 'yyyy-MM-dd');
      }
      groupedData[key] = item.value; // Keep the last value for the period
    });

    return Object.entries(groupedData).map(([date, value]) => ({
      date,
      value
    })).sort((a, b) => a.date.localeCompare(b.date));

  }, [transactions, initialBalance, timeSeries]);

  const handleTimeSeriesChange = (event: SelectChangeEvent<'daily' | 'weekly' | 'monthly'>) => {
    setTimeSeries(event.target.value as 'daily' | 'weekly' | 'monthly');
  };

  const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
    if (active && payload && payload.length) {
      return (
        <Paper sx={{ p: 2, boxShadow: 2 }}>
          <Typography variant="body2">Date: {label}</Typography>
          <Typography variant="body2" color="primary">
            Portfolio Value: {payload[0].value?.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
          </Typography>
        </Paper>
      );
    }
    return null;
  };

  return (
    <Paper sx={{ p: 3, mb: 4 }}>
      <Typography variant="h5" gutterBottom>
        Portfolio Performance Over Time
      </Typography>
      
      <Box sx={{ mb: 3 }}>
        <FormControl sx={{ minWidth: 120 }}>
          <InputLabel id="timeseries-select-label">Time Series</InputLabel>
          <Select
            labelId="timeseries-select-label"
            id="timeseries-select"
            value={timeSeries}
            label="Time Series"
            onChange={handleTimeSeriesChange}
          >
            <MenuItem value="daily">Daily</MenuItem>
            <MenuItem value="weekly">Weekly</MenuItem>
            <MenuItem value="monthly">Monthly</MenuItem>
          </Select>
        </FormControl>
      </Box>
      
      <Box sx={{ height: 400, width: '100%' }}>
        <ResponsiveContainer>
          <LineChart
            data={performanceData}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={70}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              label={{ 
                value: 'Portfolio Value (USD)', 
                angle: -90, 
                position: 'insideLeft' 
              }}
              domain={['auto', 'auto']}
              tickFormatter={(value) => new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(value)}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#82ca9d"
              activeDot={{ r: 8 }}
              name="Portfolio Value"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </Box>
      
      {performanceData.length === 0 && (
        <Typography variant="body1" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
          No transaction data available.
        </Typography>
      )}
    </Paper>
  );
};

export default PortfolioPerformanceChart;
