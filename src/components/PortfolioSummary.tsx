import React from 'react';
import { 
  Card, 
  CardContent, 
  Typography, 
  Box, 
  Divider,
  FormControlLabel,
  Checkbox,
  Tooltip
} from '@mui/material';
import { ProfitLossResult, SymbolProfitLossResult } from '../data/InvestmentAnalyzer';

interface PortfolioSummaryProps {
  data: ProfitLossResult;
  symbolData?: SymbolProfitLossResult[];
}

const PortfolioSummary: React.FC<PortfolioSummaryProps> = ({ data, symbolData = [] }) => {
  const [adjustOpenPositions, setAdjustOpenPositions] = React.useState(false);
  
  // Original data from props
  const { totalInvested, totalReturns, netProfitLoss: originalNetProfitLoss, profitLossPercentage: originalProfitLossPercentage } = data;
  
  // Calculate adjusted metrics for open positions
  const { netProfitLoss, profitLossPercentage } = React.useMemo(() => {
    if (!adjustOpenPositions || !symbolData.length) {
      return { netProfitLoss: originalNetProfitLoss, profitLossPercentage: originalProfitLossPercentage };
    }
    
    // For each symbol with negative profit/loss, adjust the returns to equal the investment
    // This effectively treats open positions with negative returns as break-even
    let adjustedTotalReturns = totalReturns;
    
    // For each symbol with negative profit/loss, add the difference to make it break even
    symbolData.forEach(symbol => {
      if (symbol.netProfitLoss < 0) {
        // Add the negative profit/loss to the returns to make it break even
        adjustedTotalReturns += Math.abs(symbol.netProfitLoss);
      }
    });
    
    // Recalculate net profit/loss and percentage with adjusted returns
    const adjustedNetProfitLoss = adjustedTotalReturns - totalInvested;
    const adjustedProfitLossPercentage = totalInvested > 0 ? (adjustedNetProfitLoss / totalInvested) * 100 : 0;
    
    return { netProfitLoss: adjustedNetProfitLoss, profitLossPercentage: adjustedProfitLossPercentage };
  }, [adjustOpenPositions, originalNetProfitLoss, originalProfitLossPercentage, totalInvested, symbolData, totalReturns]);
  
  // Determine if we're in profit or loss
  const isProfit = netProfitLoss >= 0;
  
  // Format currency values
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(value);
  };

  return (
    <Card elevation={3} sx={{ mb: 4 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="h5" component="div">
            Portfolio Summary
          </Typography>
          <Tooltip title="When checked, negative returns from open positions are treated as break-even">
            <FormControlLabel
              control={
                <Checkbox
                  checked={adjustOpenPositions}
                  onChange={(e) => setAdjustOpenPositions(e.target.checked)}
                  size="small"
                />
              }
              label="Adjust for open positions"
              sx={{ '& .MuiFormControlLabel-label': { fontSize: '0.875rem' } }}
            />
          </Tooltip>
        </Box>
        <Divider sx={{ mb: 2 }} />
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="body1" color="text.secondary">
            Total Invested:
          </Typography>
          <Typography variant="body1" fontWeight="medium">
            {formatCurrency(totalInvested)}
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="body1" color="text.secondary">
            Total Returns:
          </Typography>
          <Typography variant="body1" fontWeight="medium">
            {formatCurrency(totalReturns)}
          </Typography>
        </Box>
        
        <Divider sx={{ my: 2 }} />
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="body1" fontWeight="bold">
            Net Profit/Loss:
          </Typography>
          <Typography 
            variant="body1" 
            fontWeight="bold" 
            color={isProfit ? 'success.main' : 'error.main'}
          >
            {formatCurrency(netProfitLoss)}
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="body1" fontWeight="bold">
            Return Rate:
          </Typography>
          <Typography 
            variant="body1" 
            fontWeight="bold" 
            color={isProfit ? 'success.main' : 'error.main'}
          >
            {profitLossPercentage.toFixed(2)}%
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default PortfolioSummary;
