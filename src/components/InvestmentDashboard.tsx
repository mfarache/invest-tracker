import React from 'react';
import { Container, Typography, Box, Tabs, Tab, Alert, CircularProgress } from '@mui/material';
import PortfolioSummary from './PortfolioSummary';
import SymbolPerformance from './SymbolPerformance';
import OpenPositions from './OpenPositions';
import PerformanceCharts from './PerformanceCharts';
import SymbolTransactionHistory from './SymbolTransactionHistory';
import PortfolioPerformanceChart from './PortfolioPerformanceChart';
import TransactionSizeAnalysis from './TransactionSizeAnalysis';
import CsvUpload from './CsvUpload';
import { analyzeInvestments } from '../data/InvestmentAnalyzer';
import { useCsvData } from '../hooks/useCsvData';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

const InvestmentDashboard: React.FC = () => {
  const [tabValue, setTabValue] = React.useState(0);
  const { transactions, isLoading, error, setCsvData} = useCsvData();
  
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleFileUpload = (data: string) => {
    setCsvData(data);
  };

  const handleError = (error: string) => {
    console.log('Error:', error);
  };

  // Convert transactions to CSV format for analysis
  const csvFormattedData = transactions.map(t => 
    `${t.date},${t.symbol},${t.type},${t.amount.toString().replace('.', ',')}`
  ).join('\n');

  const results = analyzeInvestments(csvFormattedData) ;

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 8 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Investment Dashboard
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Track your investment performance and portfolio allocation
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => {}} >
          {error}
        </Alert>
      )}

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
          <CircularProgress />
        </Box>
      )}

      <CsvUpload onFileUpload={handleFileUpload} onError={handleError} />

      {!results && !isLoading && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No investment data loaded
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Upload a CSV file with your investment transactions to get started
          </Typography>
        </Box>
      )}

      {results && (
        <>
          <Box sx={{ mb: 3 }}>
            <PortfolioSummary 
              data={results.overallProfitLoss} 
              symbolData={results.symbolResults} 
            />
          </Box>
          
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
            <Tabs value={tabValue} onChange={handleTabChange} aria-label="investment dashboard tabs">
              <Tab label="Performance Charts" {...a11yProps(0)} />
              <Tab label="Symbol Performance" {...a11yProps(1)} />
              <Tab label="Open Positions" {...a11yProps(2)} />
              <Tab label="Transaction History" {...a11yProps(3)} />
              <Tab label="Transaction Size Analysis" {...a11yProps(4)} />
              <Tab label="Portfolio Performance" {...a11yProps(5)} />
            </Tabs>
          </Box>
          
          <TabPanel value={tabValue} index={0}>
            <PerformanceCharts 
              symbolResults={results.symbolResults} 
              openPositions={results.openPositions} 
            />
          </TabPanel>
          
          <TabPanel value={tabValue} index={1}>
            <SymbolPerformance data={results.symbolResults} openPositions={results.openPositions} />
          </TabPanel>
          
          <TabPanel value={tabValue} index={2}>
            <OpenPositions data={results.openPositions} />
          </TabPanel>
          
                    <TabPanel value={tabValue} index={3}>
            <SymbolTransactionHistory 
              transactions={results.transactions} 
              symbols={results.symbols} 
              initialBalance={20000} 
            />
          </TabPanel>

          <TabPanel value={tabValue} index={4}>
            <TransactionSizeAnalysis transactions={results.transactions} />
          </TabPanel>

          <TabPanel value={tabValue} index={5}>
            <PortfolioPerformanceChart 
              transactions={results.transactions} 
              initialBalance={1}
            />
          </TabPanel>
        </>
      )}
      </Container>
)};

export default InvestmentDashboard;
