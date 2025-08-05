import { ParsedTransaction, TransactionSizeMetrics, TransactionSizeInsight } from './types';

// Re-export types for convenience
export type { TransactionSizeMetrics, TransactionSizeInsight };

/**
 * Calculate median value from an array of numbers
 */
function calculateMedian(values: number[]): number {
  if (values.length === 0) return 0;
  
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  
  return sorted.length % 2 === 0 
    ? (sorted[mid - 1] + sorted[mid]) / 2 
    : sorted[mid];
}

/**
 * Calculate standard deviation from an array of numbers
 */
function calculateStandardDeviation(values: number[]): number {
  if (values.length === 0) return 0;
  
  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
  const variance = squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
  
  return Math.sqrt(variance);
}

/**
 * Calculate consistency score (0-1) based on coefficient of variation
 * Lower coefficient of variation = higher consistency
 */
function calculateConsistencyScore(values: number[]): number {
  if (values.length === 0) return 0;
  
  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const stdDev = calculateStandardDeviation(values);
  
  // Coefficient of variation
  const cv = mean === 0 ? 0 : stdDev / mean;
  
  // Convert to consistency score (inverse of CV, capped at 1)
  return Math.max(0, Math.min(1, 1 - cv));
}

/**
 * Create size ranges for transaction distribution
 */
function createSizeRanges(values: number[]): Array<{ sizeRange: string; min: number; max: number }> {
  if (values.length === 0) return [];
  
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min;
  
  // Create 5 ranges
  const rangeSize = range / 5;
  const ranges = [];
  
  for (let i = 0; i < 5; i++) {
    const rangeMin = min + i * rangeSize;
    const rangeMax = min + (i + 1) * rangeSize;
    
    ranges.push({
      sizeRange: formatCurrencyRange(rangeMin, rangeMax),
      min: rangeMin,
      max: rangeMax
    });
  }
  
  return ranges;
}

/**
 * Format currency range for display
 */
function formatCurrencyRange(min: number, max: number): string {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };
  
  return `${formatCurrency(min)} - ${formatCurrency(max)}`;
}

/**
 * Analyze transaction sizes and provide comprehensive metrics
 */
export function analyzeTransactionSizes(transactions: ParsedTransaction[]): TransactionSizeMetrics {
  if (transactions.length === 0) {
    return {
      averageTransactionSize: 0,
      minTransactionSize: 0,
      maxTransactionSize: 0,
      medianTransactionSize: 0,
      standardDeviation: 0,
      totalTransactionCount: 0,
      transactionSizeDistribution: [],
      sizeTrends: [],
      largestTransactions: [],
      smallestTransactions: [],
      sizeByType: {},
      consistencyScore: 0
    };
  }
  
  const amounts = transactions.map(t => Math.abs(t.amount));
  
  // Basic statistics
  const averageTransactionSize = amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length;
  const minTransactionSize = Math.min(...amounts);
  const maxTransactionSize = Math.max(...amounts);
  const medianTransactionSize = calculateMedian(amounts);
  const standardDeviation = calculateStandardDeviation(amounts);
  const totalTransactionCount = transactions.length;
  const consistencyScore = calculateConsistencyScore(amounts);
  
  // Transaction size distribution
  const sizeRanges = createSizeRanges(amounts);
  const transactionSizeDistribution = sizeRanges.map(range => {
    const count = amounts.filter(amount => amount >= range.min && amount < range.max).length;
    const percentage = (count / totalTransactionCount) * 100;
    
    return {
      sizeRange: range.sizeRange,
      count,
      percentage
    };
  });
  
  // Size trends by month
  const monthlyData: Record<string, { sum: number; count: number }> = {};
  
  transactions.forEach(transaction => {
    const month = transaction.date.toISOString().substring(0, 7); // YYYY-MM
    const amount = Math.abs(transaction.amount);
    
    if (!monthlyData[month]) {
      monthlyData[month] = { sum: 0, count: 0 };
    }
    
    monthlyData[month].sum += amount;
    monthlyData[month].count += 1;
  });
  
  const sizeTrends = Object.entries(monthlyData)
    .map(([period, data]) => ({
      period,
      averageSize: data.sum / data.count,
      transactionCount: data.count
    }))
    .sort((a, b) => a.period.localeCompare(b.period));
  
  // Largest and smallest transactions
  const sortedByAmount = [...transactions].sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
  
  const largestTransactions = sortedByAmount.slice(0, 10).map(t => ({
    date: t.date,
    symbol: t.symbol,
    type: t.type,
    amount: Math.abs(t.amount)
  }));
  
  const smallestTransactions = sortedByAmount.slice(-10).reverse().map(t => ({
    date: t.date,
    symbol: t.symbol,
    type: t.type,
    amount: Math.abs(t.amount)
  }));
  
  // Size by transaction type
  const sizeByType: Record<string, { averageSize: number; count: number; totalAmount: number }> = {};
  
  transactions.forEach(transaction => {
    const type = transaction.type;
    const amount = Math.abs(transaction.amount);
    
    if (!sizeByType[type]) {
      sizeByType[type] = { averageSize: 0, count: 0, totalAmount: 0 };
    }
    
    sizeByType[type].totalAmount += amount;
    sizeByType[type].count += 1;
  });
  
  // Calculate averages for each type
  Object.keys(sizeByType).forEach(type => {
    const data = sizeByType[type];
    data.averageSize = data.totalAmount / data.count;
  });
  
  return {
    averageTransactionSize,
    minTransactionSize,
    maxTransactionSize,
    medianTransactionSize,
    standardDeviation,
    totalTransactionCount,
    transactionSizeDistribution,
    sizeTrends,
    largestTransactions,
    smallestTransactions,
    sizeByType,
    consistencyScore
  };
}

/**
 * Generate insights based on transaction size analysis
 */
export function generateTransactionSizeInsights(
  transactions: ParsedTransaction[],
  metrics: TransactionSizeMetrics
): TransactionSizeInsight[] {
  const insights: TransactionSizeInsight[] = [];
  
  if (transactions.length === 0) return insights;
  
  // Consistency insight
  if (metrics.consistencyScore > 0.8) {
    insights.push({
      type: 'pattern',
      title: 'Highly Consistent Transaction Sizes',
      description: `Your transaction sizes show ${Math.round(metrics.consistencyScore * 100)}% consistency, indicating a disciplined investment approach.`,
      impact: 'medium'
    });
  } else if (metrics.consistencyScore < 0.3) {
    insights.push({
      type: 'warning',
      title: 'Variable Transaction Sizes',
      description: `Your transaction sizes vary significantly (${Math.round(metrics.consistencyScore * 100)}% consistency), which may indicate emotional or inconsistent investment behavior.`,
      impact: 'medium'
    });
  }
  
  // Large transaction insight
  const avgSize = metrics.averageTransactionSize;
  const maxSize = metrics.maxTransactionSize;
  
  if (maxSize > avgSize * 5) {
    const largeTransactions = transactions
      .filter(t => Math.abs(t.amount) > avgSize * 3)
      .length;
    
    insights.push({
      type: 'anomaly',
      title: 'Large Transaction Detection',
      description: `You have ${largeTransactions} transactions that are 3x+ larger than your average. Large transactions may increase risk exposure.`,
      impact: 'high'
    });
  }
  
  // Trend analysis
  if (metrics.sizeTrends.length >= 3) {
    const recentTrends = metrics.sizeTrends.slice(-3);
    const earlierTrends = metrics.sizeTrends.slice(-6, -3);
    
    if (recentTrends.length > 0 && earlierTrends.length > 0) {
      const recentAvg = recentTrends.reduce((sum, t) => sum + t.averageSize, 0) / recentTrends.length;
      const earlierAvg = earlierTrends.reduce((sum, t) => sum + t.averageSize, 0) / earlierTrends.length;
      
      if (recentAvg > earlierAvg * 1.5) {
        insights.push({
          type: 'trend',
          title: 'Increasing Transaction Sizes',
          description: 'Your average transaction size has increased significantly in recent months, suggesting growing confidence or capital.',
          impact: 'medium'
        });
      } else if (recentAvg < earlierAvg * 0.5) {
        insights.push({
          type: 'trend',
          title: 'Decreasing Transaction Sizes',
          description: 'Your average transaction size has decreased recently, possibly indicating more caution or dollar-cost averaging.',
          impact: 'medium'
        });
      }
    }
  }
  
  // Transaction type insights
  const buyData = metrics.sizeByType['Buy'];
  const sellData = metrics.sizeByType['Sell'];
  
  if (buyData && sellData) {
    const avgBuySize = buyData.averageSize;
    const avgSellSize = sellData.averageSize;
    
    if (avgSellSize > avgBuySize * 1.5) {
      insights.push({
        type: 'pattern',
        title: 'Large Profit-Taking Transactions',
        description: 'Your sell transactions are significantly larger than your buys, suggesting effective profit-taking strategies.',
        impact: 'low'
      });
    } else if (avgSellSize < avgBuySize * 0.5) {
      insights.push({
        type: 'warning',
        title: 'Small Profit-Taking Transactions',
        description: 'Your sell transactions are much smaller than your buys, which may indicate incomplete profit realization.',
        impact: 'medium'
      });
    }
  }
  
  // Transaction frequency insight
  if (metrics.totalTransactionCount < 20) {
    insights.push({
      type: 'warning',
      title: 'Low Transaction Frequency',
      description: `With only ${metrics.totalTransactionCount} transactions, your analysis may have limited statistical significance.`,
      impact: 'low'
    });
  }
  
  return insights;
}