export interface ParsedTransaction {
  date: Date;
  symbol: string;
  type: string;
  amount: number;
}

export interface Position {
  symbol: string;
  invested: number; // How much we've invested in this position
  returns: number; // How much we've received back (including dividends)
  open: boolean; // Is the position still open?
  transactions: ParsedTransaction[]; // All transactions for this symbol
  averageBuyPrice: number; // Average price we paid per share
  averageSellPrice: number; // Average price we sold for per share
  remainingInvestment: number; // Current amount still invested after sells
  units: number; // Estimated number of units/shares held
  costBasis: number; // Average cost per unit
}

export interface AssetAllocation {
  symbol: string;
  invested: number;
  sells: number;
  remainingInvestment: number;
  percentage: number;
}

export interface MonthlyData {
  buys: number;
  sells: number;
  dividends: number;
  net: number;
}

export interface PortfolioSummary {
  totalInvested: number;
  totalReturns: number;
  totalRemainingInvestment: number;
  openPositionsCount: number;
}

export interface CashFlowByType {
  buy: number;
  sell: number;
  dividend: number;
}

export interface CapitalFlow {
  date: Date;
  type: string; // 'Deposit' | 'Withdrawal' | 'Buy' | 'Sell' | 'Dividend' | 'Interest'
  amount: number;
  balance: number; // Running balance after this transaction
  symbol: string;
  description: string;
}

export interface MonthlyCapital {
  month: string; // Format: "YYYY-MM"
  startingBalance: number;
  endingBalance: number;
  deposits: number;
  withdrawals: number;
  buys: number;
  sells: number;
  dividends: number;
  netChange: number;
  interests: number;
}

export interface CapitalData {
  currentBalance: number;
  initialCapital: number;
  totalDeposits: number;
  totalWithdrawals: number;
  totalInterests: number;
  netGrowth: number; // Percentage
  lastDeposit: CapitalFlow | null;
  lastWithdrawal: CapitalFlow | null;
  investedCapital: number;
  availableCapital: number;
}

export interface TransactionSizeMetrics {
  averageTransactionSize: number;
  minTransactionSize: number;
  maxTransactionSize: number;
  medianTransactionSize: number;
  standardDeviation: number;
  totalTransactionCount: number;
  transactionSizeDistribution: Array<{
    sizeRange: string;
    count: number;
    percentage: number;
  }>;
  sizeTrends: Array<{
    period: string;
    averageSize: number;
    transactionCount: number;
  }>;
  largestTransactions: Array<{
    date: Date;
    symbol: string;
    type: string;
    amount: number;
  }>;
  smallestTransactions: Array<{
    date: Date;
    symbol: string;
    type: string;
    amount: number;
  }>;
  sizeByType: Record<string, {
    averageSize: number;
    count: number;
    totalAmount: number;
  }>;
  consistencyScore: number; // 0-1, higher means more consistent
}

export interface TransactionSizeInsight {
  type: 'trend' | 'anomaly' | 'pattern' | 'warning';
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  data?: Record<string, unknown>;
}

export interface DashboardData {
  transactions: ParsedTransaction[];
  positions: Record<string, Position>;
  openPositions: Position[];
  closedPositions: Position[];
  monthlyData: Record<string, MonthlyData>;
  assetAllocation: AssetAllocation[];
  portfolioSummary: PortfolioSummary;
  cashFlowByType: CashFlowByType;
  capitalFlow: CapitalFlow[];
  monthlyCapital: Record<string, MonthlyCapital>;
  capitalData: CapitalData;
}

