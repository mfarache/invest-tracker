import React, { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper
} from '@mui/material';
import { ParsedTransaction } from '../data/types';

interface SymbolTransactionHistoryProps {
  transactions: ParsedTransaction[];
  symbols: string[];
  initialBalance?: number;
}

const SymbolTransactionHistory: React.FC<SymbolTransactionHistoryProps> = ({ 
  transactions, 
  symbols,
  initialBalance = 0 
}) => {
  const [selectedSymbol, setSelectedSymbol] = useState<string>(symbols.length > 0 ? symbols[0] : '');

  // Format currency values
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(value);
  };

  // Format date values
  const formatDate = (date: Date) => {
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
  };

  // Filter transactions for the selected symbol and sort by date
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter(t => t.symbol === selectedSymbol)
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [transactions, selectedSymbol]);

  // Calculate summary data and running balance for each transaction
  const { transactionsWithBalance, summary } = useMemo(() => {
    let runningBalance = initialBalance;
    let buyCount = 0;
    let sellCount = 0;
    let totalInvested = 0;
    let totalReturns = 0;
    
    const transactionsWithBalance = filteredTransactions.map(transaction => {
      // Update running balance based on transaction type
      if (transaction.type === 'Buy') {
        buyCount++;
        totalInvested += Math.abs(transaction.amount); // Buy amounts are negative
        runningBalance += transaction.amount;
      } else if (transaction.type === 'Sell') {
        sellCount++;
        totalReturns += transaction.amount; // Sell amounts are positive
        runningBalance += transaction.amount;
      } else if (transaction.type === 'Dividend') {
        totalReturns += transaction.amount; // Dividend amounts are positive
        runningBalance += transaction.amount;
      }
      
      return {
        ...transaction,
        balanceAfter: runningBalance
      };
    });

    const profitLoss = totalReturns - totalInvested;
    const profitLossPercentage = totalInvested > 0 ? (profitLoss / totalInvested) * 100 : 0;
    
    return {
      transactionsWithBalance,
      summary: {
        buyCount,
        sellCount,
        totalInvested,
        totalReturns,
        profitLoss,
        profitLossPercentage
      }
    };
  }, [filteredTransactions, initialBalance]);

  return (
    <Card elevation={3} sx={{ mb: 4 }}>
      <CardContent>
        <Typography variant="h5" component="div" gutterBottom>
          Transaction History
        </Typography>
        
        <Box sx={{ mb: 3 }}>
          <FormControl fullWidth size="small">
            <InputLabel id="symbol-select-label">Symbol</InputLabel>
            <Select
              labelId="symbol-select-label"
              id="symbol-select"
              value={selectedSymbol}
              label="Symbol"
              onChange={(e) => setSelectedSymbol(e.target.value)}
            >
              {symbols.map(symbol => (
                <MenuItem key={symbol} value={symbol}>{symbol}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
        
        <Box sx={{ mb: 3, p: 2, bgcolor: 'background.paper', borderRadius: 1, boxShadow: 1 }}>
          <Typography variant="h6" gutterBottom>Summary</Typography>
          
          {/* Profit/Loss - Most prominent */}
          <Box sx={{ 
            mb: 2, 
            p: 1.5, 
            borderRadius: 1, 
            bgcolor: summary.profitLoss >= 0 ? 'success.light' : 'error.light',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <Typography variant="subtitle1" fontWeight="bold" color={summary.profitLoss >= 0 ? 'success.dark' : 'error.dark'}>
              Profit
            </Typography>
            <Box>
              <Typography variant="h5" component="span" fontWeight="bold" color={summary.profitLoss >= 0 ? 'success.dark' : 'error.dark'}>
                {formatCurrency(summary.profitLoss)}
              </Typography>
            </Box>
            <Typography variant="subtitle1" fontWeight="bold" color={summary.profitLoss >= 0 ? 'success.dark' : 'error.dark'}>
              Return ratio
            </Typography>
            <Box>
              <Typography variant="h5" component="span" sx={{ ml: 1 }} color={summary.profitLoss >= 0 ? 'success.dark' : 'error.dark'}>
                ({summary.profitLossPercentage.toFixed(2)}%)
              </Typography>
            </Box>
          </Box>
          
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
            {/* Transaction Counts */}
            <Box>
              <Typography variant="body2" color="text.secondary">Buy Transactions:</Typography>
              <Typography variant="body1" fontWeight="medium">{summary.buyCount}</Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary">Sell Transactions:</Typography>
              <Typography variant="body1" fontWeight="medium">{summary.sellCount}</Typography>
            </Box>
            
            {/* Financial Summary */}
            <Box>
              <Typography variant="body2" color="text.secondary">Total Invested:</Typography>
              <Typography variant="body1" fontWeight="medium">{formatCurrency(summary.totalInvested)}</Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary">Total Returns:</Typography>
              <Typography variant="body1" fontWeight="medium">{formatCurrency(summary.totalReturns)}</Typography>
            </Box>
          </Box>
          
        </Box>
        
        <Divider sx={{ mb: 2 }} />
        
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Type</TableCell>
                <TableCell align="right">Amount</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transactionsWithBalance.map((transaction, index) => (
                <TableRow key={index} hover>
                  <TableCell>{formatDate(transaction.date)}</TableCell>
                  <TableCell>{transaction.type}</TableCell>
                  <TableCell 
                    align="right"
                    sx={{ 
                      color: transaction.amount >= 0 ? 'success.main' : 'error.main' 
                    }}
                  >
                    {formatCurrency(transaction.amount)}
                  </TableCell>
                </TableRow>
              ))}
              {transactionsWithBalance.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} align="center">
                    No transactions found for this symbol
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
};

export default SymbolTransactionHistory;
