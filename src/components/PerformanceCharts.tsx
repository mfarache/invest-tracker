import React from 'react';
import { Card, CardContent, Typography, Box, Divider } from '@mui/material';
import { 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { SymbolProfitLossResult, OpenPosition } from '../data/InvestmentAnalyzer';
import DailyBenefitsChart from './DailyBenefitsChart';

interface PerformanceChartsProps {
  symbolResults: SymbolProfitLossResult[];
  openPositions: OpenPosition[];
}

const PerformanceCharts: React.FC<PerformanceChartsProps> = ({ symbolResults, openPositions }) => {
  // Format currency values
  const formatCurrency = (value: number | string) => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(numValue);
  };

  // Prepare data for top performers chart
  const topPerformers = [...symbolResults]
    .filter(item => item.totalInvested > 500) // Only consider significant investments
    .sort((a, b) => b.profitLossPercentage - a.profitLossPercentage)
    .slice(0, 5)
    .map(item => ({
      name: item.symbol,
      value: item.profitLossPercentage
    }));

  // Prepare data for worst performers chart
  const worstPerformers = [...symbolResults]
    .filter(item => item.totalInvested > 500) // Only consider significant investments
    .sort((a, b) => a.profitLossPercentage - b.profitLossPercentage)
    .slice(0, 5)
    .map(item => ({
      name: item.symbol,
      value: item.profitLossPercentage
    }));

  // Prepare data for asset allocation pie chart
  const assetAllocation = openPositions
    .filter(position => position.invested > 0)
    .map(position => ({
      name: position.symbol,
      value: position.invested
    }))
    .sort((a, b) => b.value - a.value);

  // Colors for the pie chart
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#A4DE6C', '#D0ED57', '#FAACC5', '#F5A623'];

  // Safe formatter for number values
  const safeNumberFormatter = (value: unknown) => {
    if (typeof value === 'number') {
      return value.toFixed(2);
    }
    return '0';
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3, mb: 3 }}>
        <Box sx={{ flex: 1 }}>
          <Card elevation={3} sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" component="div" gutterBottom>
                Top Performers
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topPerformers}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      type="number" 
                      tickFormatter={(value) => `${safeNumberFormatter(value)}%`} 
                    />
                    <YAxis type="category" dataKey="name" width={80} />
                    <Tooltip 
                      formatter={(value) => {
                        return [`${safeNumberFormatter(value)}%`, 'Return'];
                      }} 
                    />
                    <Legend />
                    <Bar dataKey="value" name="Return %" fill="#00C49F" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Box>
        
        <Box sx={{ flex: 1 }}>
          <Card elevation={3} sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" component="div" gutterBottom>
                Worst Performers
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={worstPerformers}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      type="number" 
                      tickFormatter={(value) => `${safeNumberFormatter(value)}%`} 
                    />
                    <YAxis type="category" dataKey="name" width={80} />
                    <Tooltip 
                      formatter={(value) => {
                        return [`${safeNumberFormatter(value)}%`, 'Return'];
                      }}
                    />
                    <Legend />
                    <Bar dataKey="value" name="Return %" fill="#FF8042" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>
      
      <Box sx={{ mt: 3 }}>
        <Card elevation={3}>
          <CardContent>
            <Typography variant="h6" component="div" gutterBottom>
              Current Asset Allocation
            </Typography>
            <Divider sx={{ mb: 2 }} />
            
            <Box sx={{ height: 400 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={assetAllocation}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={({ name, percent }) => {
                      const percentValue = typeof percent === 'number' ? percent : 0;
                      return `${name}: ${(percentValue * 100).toFixed(1)}%`;
                    }}
                    outerRadius={150}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {assetAllocation.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => {
                    const numValue = typeof value === 'number' ? value : parseFloat(String(value));
                    return [formatCurrency(numValue), 'Invested'];
                  }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>
      </Box>
      
      <Box sx={{ mt: 3 }}>
        <DailyBenefitsChart />
      </Box>
    </Box>
  );
};

export default PerformanceCharts;
