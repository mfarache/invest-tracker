import React from 'react';
import { 
  Card, 
  CardContent, 
  Typography, 
  Box, 
  Alert, 
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter
} from 'recharts';
import { ParsedTransaction } from '../data/types';
import { analyzeTransactionSizes, generateTransactionSizeInsights, TransactionSizeInsight } from '../data/TransactionSizeAnalyzer';

interface TransactionSizeAnalysisProps {
  transactions: ParsedTransaction[];
}

const TransactionSizeAnalysis: React.FC<TransactionSizeAnalysisProps> = ({ transactions }) => {
  // Format currency values
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  // Format percentage values
  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  // Get color based on insight type
  const getInsightColor = (type: TransactionSizeInsight['type']) => {
    switch (type) {
      case 'warning': return 'warning';
      case 'trend': return 'info';
      case 'pattern': return 'success';
      case 'anomaly': return 'error';
      default: return 'info';
    }
  };

  // Get risk level color
  const getRiskColor = (consistencyScore: number) => {
    if (consistencyScore >= 0.8) return 'success';
    if (consistencyScore >= 0.5) return 'warning';
    return 'error';
  };

  // Calculate transaction size metrics and insights
  const metrics = analyzeTransactionSizes(transactions);
  const insights = generateTransactionSizeInsights(transactions, metrics);

  // Prepare data for charts
  const distributionData = metrics.transactionSizeDistribution.map(item => ({
    range: item.sizeRange,
    count: item.count,
    percentage: item.percentage
  }));

  const trendData = metrics.sizeTrends.map(item => ({
    period: new Date(item.period + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    averageSize: item.averageSize,
    transactionCount: item.transactionCount
  }));

  const typeSizeData = Object.entries(metrics.sizeByType).map(([type, data]) => ({
    type,
    averageSize: data.averageSize,
    count: data.count,
    totalAmount: data.totalAmount
  }));

  
  if (transactions.length === 0) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Transaction Size Analysis
          </Typography>
          <Typography color="text.secondary">
            No transaction data available for analysis.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Box>
      {/* Summary Statistics */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3, mb: 3 }}>
        <Box sx={{ flex: 1 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Average Transaction Size
              </Typography>
              <Typography variant="h4" component="div">
                {formatCurrency(metrics.averageTransactionSize)}
              </Typography>
            </CardContent>
          </Card>
        </Box>

        <Box sx={{ flex: 1 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Transaction Consistency
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="h4" component="div">
                  {formatPercentage(metrics.consistencyScore * 100)}
                </Typography>
                <Chip 
                  label={getRiskColor(metrics.consistencyScore)}
                  color={getRiskColor(metrics.consistencyScore)}
                  size="small"
                />
              </Box>
            </CardContent>
          </Card>
        </Box>

        <Box sx={{ flex: 1 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Size Range
              </Typography>
              <Typography variant="body1">
                {formatCurrency(metrics.minTransactionSize)} - {formatCurrency(metrics.maxTransactionSize)}
              </Typography>
            </CardContent>
          </Card>
        </Box>

        <Box sx={{ flex: 1 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Total Transactions
              </Typography>
              <Typography variant="h4" component="div">
                {metrics.totalTransactionCount}
              </Typography>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Insights */}
      {insights.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Key Insights
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {insights.map((insight, index) => (
                <Alert 
                  key={index}
                  severity={getInsightColor(insight.type)}
                  sx={{ alignItems: 'flex-start' }}
                >
                  <Typography variant="subtitle2" component="div">
                    {insight.title}
                  </Typography>
                  <Typography variant="body2">
                    {insight.description}
                  </Typography>
                </Alert>
              ))}
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Charts */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Top Row Charts */}
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
          {/* Transaction Size Distribution */}
          <Box sx={{ flex: 1 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Transaction Size Distribution
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={distributionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="range" 
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      fontSize={12}
                    />
                    <YAxis />
                    <Tooltip 
                      formatter={(value, name) => [
                        name === 'count' ? `${value} transactions` : formatPercentage(Number(value)),
                        name === 'count' ? 'Transactions' : 'Percentage'
                      ]}
                    />
                    <Bar dataKey="count" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Box>

          {/* Size Trends Over Time */}
          <Box sx={{ flex: 1 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Average Transaction Size Trend
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" />
                    <YAxis tickFormatter={(value) => `$${Math.round(value/1000)}k`} />
                    <Tooltip 
                      formatter={(value, name) => [
                        name === 'averageSize' ? formatCurrency(Number(value)) : value,
                        name === 'averageSize' ? 'Average Size' : 'Transaction Count'
                      ]}
                      labelFormatter={(label) => `Period: ${label}`}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="averageSize" 
                      stroke="#8884d8" 
                      strokeWidth={2}
                      name="Average Size"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* Middle Row Charts */}
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
          {/* Transaction Types */}
          <Box sx={{ flex: 1 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Average Size by Transaction Type
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={typeSizeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="type" />
                    <YAxis tickFormatter={(value) => `$${Math.round(value/1000)}k`} />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Bar dataKey="averageSize" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Box>

          {/* Size Scatter Plot */}
          <Box sx={{ flex: 1 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Transaction Size vs Frequency
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <ScatterChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="transactionCount" 
                      name="Transaction Count"
                      type="number"
                    />
                    <YAxis 
                      dataKey="averageSize" 
                      name="Average Size"
                      tickFormatter={(value) => `$${Math.round(value/1000)}k`}
                    />
                    <Tooltip 
                      cursor={{ strokeDasharray: '3 3' }}
                      formatter={(value, name) => [
                        name === 'averageSize' ? formatCurrency(Number(value)) : value,
                        name === 'averageSize' ? 'Average Size' : 'Transaction Count'
                      ]}
                    />
                    <Scatter dataKey="averageSize" fill="#8884d8" />
                  </ScatterChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* Bottom Row Tables */}
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
          {/* Largest Transactions */}
          <Box sx={{ flex: 1 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Largest Transactions
                </Typography>
                <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow>
                        <TableCell>Date</TableCell>
                        <TableCell>Symbol</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell align="right">Amount</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {metrics.largestTransactions.slice(0, 5).map((transaction, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            {transaction.date.toLocaleDateString()}
                          </TableCell>
                          <TableCell>{transaction.symbol}</TableCell>
                          <TableCell>{transaction.type}</TableCell>
                          <TableCell align="right">
                            {formatCurrency(transaction.amount)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Box>

          {/* Smallest Transactions */}
          <Box sx={{ flex: 1 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Smallest Transactions
                </Typography>
                <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow>
                        <TableCell>Date</TableCell>
                        <TableCell>Symbol</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell align="right">Amount</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {metrics.smallestTransactions.slice(0, 5).map((transaction, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            {transaction.date.toLocaleDateString()}
                          </TableCell>
                          <TableCell>{transaction.symbol}</TableCell>
                          <TableCell>{transaction.type}</TableCell>
                          <TableCell align="right">
                            {formatCurrency(transaction.amount)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default TransactionSizeAnalysis;