import React, { useState } from 'react';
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
  InputAdornment
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { OpenPosition } from '../data/InvestmentAnalyzer';

interface OpenPositionsProps {
  data: OpenPosition[];
}

type SortDirection = 'asc' | 'desc';
type SortField = 'symbol' | 'invested' | 'averageBuyPrice' | 'firstBuyDate' | 'units';

const OpenPositions: React.FC<OpenPositionsProps> = ({ data }) => {
  const [sortField, setSortField] = useState<SortField>('invested');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [searchTerm, setSearchTerm] = useState('');
  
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
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };
  
  // Handle sort request
  const handleSort = (field: SortField) => {
    const isAsc = sortField === field && sortDirection === 'asc';
    setSortDirection(isAsc ? 'desc' : 'asc');
    setSortField(field);
  };
  
  // Filter and sort data
  const filteredData = data
    .filter(item => item.symbol.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      // Handle different sort fields
      let comparison = 0;
      
      if (sortField === 'symbol') {
        comparison = a.symbol.localeCompare(b.symbol);
      } else if (sortField === 'firstBuyDate') {
        comparison = a.firstBuyDate.getTime() - b.firstBuyDate.getTime();
      } else {
        comparison = (a[sortField] < b[sortField]) ? -1 : 1;
      }
      
      return sortDirection === 'asc' ? comparison : -comparison;
    });

  return (
    <Card elevation={3} sx={{ mb: 4 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h5" component="div">
            Open Positions ({data.length})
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
        
        {filteredData.length > 0 ? (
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
                      active={sortField === 'invested'}
                      direction={sortField === 'invested' ? sortDirection : 'asc'}
                      onClick={() => handleSort('invested')}
                    >
                      Invested
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="right">
                    <TableSortLabel
                      active={sortField === 'averageBuyPrice'}
                      direction={sortField === 'averageBuyPrice' ? sortDirection : 'asc'}
                      onClick={() => handleSort('averageBuyPrice')}
                    >
                      Avg. Buy Price
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="right">
                    <TableSortLabel
                      active={sortField === 'firstBuyDate'}
                      direction={sortField === 'firstBuyDate' ? sortDirection : 'asc'}
                      onClick={() => handleSort('firstBuyDate')}
                    >
                      First Buy
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="right">
                    <TableSortLabel
                      active={sortField === 'units'}
                      direction={sortField === 'units' ? sortDirection : 'asc'}
                      onClick={() => handleSort('units')}
                    >
                      Units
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
                    <TableCell align="right">{formatCurrency(row.invested)}</TableCell>
                    <TableCell align="right">{formatCurrency(row.averageBuyPrice)}</TableCell>
                    <TableCell align="right">{formatDate(row.firstBuyDate)}</TableCell>
                    <TableCell align="right">{row.units.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body1" color="text.secondary">
              No open positions found
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default OpenPositions;
