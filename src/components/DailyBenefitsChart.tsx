import React, { useState, useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  Legend, ResponsiveContainer, TooltipProps 
} from 'recharts';
import { 
  FormControl, InputLabel, Select, MenuItem, 
  Box, Typography, Paper, SelectChangeEvent 
} from '@mui/material';
import { parseTransactions } from '../data/CsvParser';
import { ParsedTransaction } from '../data/types';
import { csvData } from '../data/data';

interface DailyBenefit {
  date: string;
  benefit: number;
  symbol: string;
}

const DailyBenefitsChart: React.FC = () => {
  const [selectedSymbol, setSelectedSymbol] = useState<string>('all');

  // Parse all transactions
  const transactions = useMemo(() => {
    return parseTransactions(csvData);
  }, []);

  // Get unique symbols for the filter dropdown
  const symbols = useMemo(() => {
    const uniqueSymbols = new Set<string>();
    transactions.forEach(transaction => {
      if (transaction.symbol !== 'Interest' && 
          transaction.symbol !== 'Mauricio Farache Minguez') {
        uniqueSymbols.add(transaction.symbol);
      }
    });
    return Array.from(uniqueSymbols).sort();
  }, [transactions]);

  // Calculate daily benefits
  const dailyBenefits = useMemo(() => {
    // Group transactions by date and symbol
    const transactionsByDateAndSymbol: Record<string, Record<string, ParsedTransaction[]>> = {};
    
    transactions.forEach(transaction => {
      const dateStr = transaction.date.toISOString().split('T')[0];
      
      if (!transactionsByDateAndSymbol[dateStr]) {
        transactionsByDateAndSymbol[dateStr] = {};
      }
      
      if (!transactionsByDateAndSymbol[dateStr][transaction.symbol]) {
        transactionsByDateAndSymbol[dateStr][transaction.symbol] = [];
      }
      
      transactionsByDateAndSymbol[dateStr][transaction.symbol].push(transaction);
    });

    // Calculate benefits for each day and symbol
    const benefits: DailyBenefit[] = [];

    // Process each date
    Object.entries(transactionsByDateAndSymbol).forEach(([dateStr, symbolTransactions]) => {
      // Process each symbol for this date
      Object.entries(symbolTransactions).forEach(([symbol, transactions]) => {
        // Skip non-investment transactions
        if (symbol === 'Interest' || symbol === 'Mauricio Farache Minguez') {
          return;
        }
        
        // Filter buy and sell transactions for this symbol and date
        const buyTransactions = transactions.filter(t => t.type === 'Buy');
        const sellTransactions = transactions.filter(t => t.type === 'Sell');
        
        // Skip if no sell transactions for this day
        if (sellTransactions.length === 0) {
          return;
        }
        
        // Get previous day's date for checking buy transactions
        const currentDate = new Date(dateStr);
        const prevDate = new Date(currentDate);
        prevDate.setDate(prevDate.getDate() - 1);
        const prevDateStr = prevDate.toISOString().split('T')[0];
        
        // Get buy transactions from previous day
        const prevDayBuys = prevDateStr in transactionsByDateAndSymbol && 
                           symbol in transactionsByDateAndSymbol[prevDateStr] ?
                           transactionsByDateAndSymbol[prevDateStr][symbol].filter(t => t.type === 'Buy') : [];
        
        // Combine current day buys and previous day buys
        const relevantBuys = [...buyTransactions, ...prevDayBuys];
        
        // Skip if no relevant buy transactions
        if (relevantBuys.length === 0) {
          return;
        }
        
        // Calculate total buy and sell amounts
        const totalBuyAmount = relevantBuys.reduce((sum, t) => sum + Math.abs(t.amount), 0);
        const totalSellAmount = sellTransactions.reduce((sum, t) => sum + t.amount, 0);
        
        // Calculate benefit
        const benefit = totalSellAmount - totalBuyAmount;
        
        // Check if the difference between buy and sell is greater than 20%
        // If so, ignore sell transactions on the same day
        const percentageDifference = (benefit / totalBuyAmount) * 100;
        
        // Only consider transactions where the benefit is reasonable (not more than 20%)
        // or the buy was from the previous day
        if (percentageDifference <= 20 || prevDayBuys.length > 0) {
          benefits.push({
            date: dateStr,
            benefit,
            symbol
          });
        }
      });
    });

    // Sort by date
    return benefits.sort((a, b) => a.date.localeCompare(b.date));
  }, [transactions]);

  // Filter benefits by selected symbol
  const filteredBenefits = useMemo(() => {
    if (selectedSymbol === 'all') {
      // Group by date and sum benefits for all symbols
      const benefitsByDate: Record<string, number> = {};
      
      dailyBenefits.forEach(item => {
        if (!benefitsByDate[item.date]) {
          benefitsByDate[item.date] = 0;
        }
        benefitsByDate[item.date] += item.benefit;
      });
      
      return Object.entries(benefitsByDate).map(([date, benefit]) => ({
        date,
        benefit,
        symbol: 'All'
      }));
    } else {
      return dailyBenefits.filter(item => item.symbol === selectedSymbol);
    }
  }, [dailyBenefits, selectedSymbol]);

  // Handle symbol filter change
  const handleSymbolChange = (event: SelectChangeEvent<string>) => {
    setSelectedSymbol(event.target.value);
  };

  // Custom tooltip component
  const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
    if (active && payload && payload.length) {
      return (
        <Paper sx={{ p: 2, boxShadow: 2 }}>
          <Typography variant="body2">Date: {label}</Typography>
          <Typography variant="body2" color="primary">
            Benefit: {payload[0].value?.toFixed(2)}
          </Typography>
          {selectedSymbol === 'all' ? null : (
            <Typography variant="body2">Symbol: {selectedSymbol}</Typography>
          )}
        </Paper>
      );
    }
    return null;
  };

  return (
    <Paper sx={{ p: 3, mb: 4 }}>
      <Typography variant="h5" gutterBottom>
        Daily Investment Benefits
      </Typography>
      
      <Box sx={{ mb: 3 }}>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel id="symbol-select-label">Symbol</InputLabel>
          <Select
            labelId="symbol-select-label"
            id="symbol-select"
            value={selectedSymbol}
            label="Symbol"
            onChange={handleSymbolChange}
          >
            <MenuItem value="all">All Symbols</MenuItem>
            {symbols.map(symbol => (
              <MenuItem key={symbol} value={symbol}>{symbol}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>
      
      <Box sx={{ height: 400, width: '100%' }}>
        <ResponsiveContainer>
          <LineChart
            data={filteredBenefits}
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
                value: 'Benefit', 
                angle: -90, 
                position: 'insideLeft' 
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line
              type="monotone"
              dataKey="benefit"
              stroke="#8884d8"
              activeDot={{ r: 8 }}
              name="Benefit"
            />
          </LineChart>
        </ResponsiveContainer>
      </Box>
      
      {filteredBenefits.length === 0 && (
        <Typography variant="body1" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
          No benefit data available for the selected criteria.
        </Typography>
      )}
    </Paper>
  );
};

export default DailyBenefitsChart;
