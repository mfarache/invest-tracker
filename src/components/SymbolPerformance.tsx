import React, { useState, useMemo } from 'react';
import { 
  Card, 
  CardContent, 
  Typography, 
  Box, 
  Divider, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper, 
  TableSortLabel,
  TextField,
  InputAdornment,
  Checkbox,
  FormControlLabel
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { SymbolProfitLossResult, OpenPosition } from '../data/InvestmentAnalyzer';

interface SymbolPerformanceProps {
  data: SymbolProfitLossResult[];
  openPositions: OpenPosition[];
}

type SortDirection = 'asc' | 'desc';
type SortField = 'symbol' | 'totalInvested' | 'totalReturns' | 'netProfitLoss' | 'profitLossPercentage';

const SymbolPerformance: React.FC<SymbolPerformanceProps> = ({ data, openPositions }) => {
  const [sortField, setSortField] = useState<SortField>('profitLossPercentage');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [searchTerm, setSearchTerm] = useState('');
  const [includeOpenLosses, setIncludeOpenLosses] = useState(false);
  const [lossThreshold, setLossThreshold] = useState(400);
  
  // Format currency values
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(value);
  };
  
  // Handle sort request
  const handleSort = (field: SortField) => {
    const isAsc = sortField === field && sortDirection === 'asc';
    setSortDirection(isAsc ? 'desc' : 'asc');
    setSortField(field);
  };
  
  // Filter and sort data
  const filteredData = data
    // Filter out "Interest" as it's not a valid investment symbol
    .filter(item => item.symbol !== "Interest")
    .filter(item => item.symbol.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      // Handle different sort fields
      let comparison = 0;
      
      if (sortField === 'symbol') {
        comparison = a.symbol.localeCompare(b.symbol);
      } else {
        comparison = (a[sortField] < b[sortField]) ? -1 : 1;
      }
      
      return sortDirection === 'asc' ? comparison : -comparison;
    });

  const summary = useMemo(() => {
    const openSymbols = new Set(openPositions.map(p => p.symbol));

    const closedPositions = data.filter(item => !openSymbols.has(item.symbol));
    const closedBenefit = closedPositions.reduce((sum, item) => sum + item.netProfitLoss, 0);

    let simulatedBenefit = closedBenefit;
    if (includeOpenLosses) {
      const openPositionsData = data.filter(item => openSymbols.has(item.symbol));
      const openBenefit = openPositionsData.reduce((sum, item) => {
        if (item.netProfitLoss >= 0) {
          return sum + item.netProfitLoss;
        }
        if (item.netProfitLoss < 0 && Math.abs(item.netProfitLoss) <= lossThreshold) {
          return sum + item.netProfitLoss;
        }
        return sum;
      }, 0);
      simulatedBenefit += openBenefit;
    }

    return {
      closedBenefit,
      simulatedBenefit
    };
  }, [data, openPositions, includeOpenLosses, lossThreshold]);

  return (
    <Card elevation={3} sx={{ mb: 4 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h5" component="div">
            Symbol Performance
          </Typography>
          
          <TextField
            size="small"
            placeholder="Search symbols..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ width: '250px' }}
          />
        </Box>
        
        <Divider sx={{ mb: 2 }} />
        
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>
                  <TableSortLabel
                    active={sortField === 'symbol'}
                    direction={sortField === 'symbol' ? sortDirection : 'asc'}
                    onClick={() => handleSort('symbol')}
                  >
                    Symbol
                  </TableSortLabel>
                </TableCell>
                <TableCell align="right">
                  <TableSortLabel
                    active={sortField === 'totalInvested'}
                    direction={sortField === 'totalInvested' ? sortDirection : 'asc'}
                    onClick={() => handleSort('totalInvested')}
                  >
                    Invested
                  </TableSortLabel>
                </TableCell>
                <TableCell align="right">
                  <TableSortLabel
                    active={sortField === 'totalReturns'}
                    direction={sortField === 'totalReturns' ? sortDirection : 'asc'}
                    onClick={() => handleSort('totalReturns')}
                  >
                    Returns
                  </TableSortLabel>
                </TableCell>
                <TableCell align="right">
                  <TableSortLabel
                    active={sortField === 'netProfitLoss'}
                    direction={sortField === 'netProfitLoss' ? sortDirection : 'asc'}
                    onClick={() => handleSort('netProfitLoss')}
                  >
                    Profit/Loss
                  </TableSortLabel>
                </TableCell>
                <TableCell align="right">
                  <TableSortLabel
                    active={sortField === 'profitLossPercentage'}
                    direction={sortField === 'profitLossPercentage' ? sortDirection : 'asc'}
                    onClick={() => handleSort('profitLossPercentage')}
                  >
                    Return %
                  </TableSortLabel>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredData.map((row) => (
                <TableRow key={row.symbol} hover>
                  <TableCell component="th" scope="row">
                    {row.symbol}
                  </TableCell>
                  <TableCell align="right">{formatCurrency(row.totalInvested)}</TableCell>
                  <TableCell align="right">{formatCurrency(row.totalReturns)}</TableCell>
                  <TableCell 
                    align="right"
                    sx={{ color: row.netProfitLoss >= 0 ? 'success.main' : 'error.main' }}
                  >
                    {formatCurrency(row.netProfitLoss)}
                  </TableCell>
                  <TableCell 
                    align="right"
                    sx={{ color: row.profitLossPercentage >= 0 ? 'success.main' : 'error.main' }}
                  >
                    {row.profitLossPercentage.toFixed(2)}%
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Box sx={{ mt: 3, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
          <Typography variant="h6" gutterBottom>
            Portfolio Summary
          </Typography>
          <Typography variant="body1">
            Total Realized Profit/Loss (Closed Positions): 
            <Typography component="span" sx={{ fontWeight: 'bold', color: summary.closedBenefit >= 0 ? 'success.main' : 'error.main' }}>
              {formatCurrency(summary.closedBenefit)}
            </Typography>
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
            <FormControlLabel
              control={<Checkbox checked={includeOpenLosses} onChange={(e) => setIncludeOpenLosses(e.target.checked)} />}
              label="Simulate 'Sell Everything' Scenario"
            />
            {includeOpenLosses && (
              <TextField
                label="Loss Threshold"
                type="number"
                size="small"
                value={lossThreshold}
                onChange={(e) => setLossThreshold(Number(e.target.value))}
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                }}
                sx={{ ml: 2, width: '150px' }}
              />
            )}
          </Box>

          {includeOpenLosses && (
            <Typography variant="body1" sx={{ mt: 1 }}>
              Simulated Total Profit/Loss: 
              <Typography component="span" sx={{ fontWeight: 'bold', color: summary.simulatedBenefit >= 0 ? 'success.main' : 'error.main' }}>
                {formatCurrency(summary.simulatedBenefit)}
              </Typography>
              <Typography variant="caption" display="block" color="text.secondary">
                {`(Includes realized gains/losses plus unrealized gains and losses below $${lossThreshold})`}
              </Typography>
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default SymbolPerformance;
