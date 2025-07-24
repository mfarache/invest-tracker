import { ParsedTransaction } from "./types";
import { parseTransactions } from "./CsvParser";

/**
 * Investment Analyzer - A fresh implementation for analyzing investment transactions
 */

// Interface for profit/loss calculation results
export interface ProfitLossResult {
  totalInvested: number;
  totalReturns: number;
  netProfitLoss: number;
  profitLossPercentage: number;
}

// Interface for symbol-specific profit/loss results
export interface SymbolProfitLossResult extends ProfitLossResult {
  symbol: string;
  transactions: ParsedTransaction[];
}

// Interface for open position information
export interface OpenPosition {
  symbol: string;
  invested: number;
  averageBuyPrice: number;
  firstBuyDate: Date;
  lastBuyDate: Date;
  units: number; // Estimated number of units/shares
  buyTransactions: ParsedTransaction[];
}

/**
 * Calculates the total profit/loss across all investments
 * @param transactions List of parsed transactions
 * @returns Object containing profit/loss metrics
 */
export function calculateTotalProfitLoss(transactions: ParsedTransaction[]): ProfitLossResult {
  // Filter transactions by type
  const buyTransactions = transactions.filter(t => t.type === "Buy");
  const sellTransactions = transactions.filter(t => t.type === "Sell");
  const dividendTransactions = transactions.filter(t => t.type === "Dividend");
  
  // Calculate totals
  const totalInvested = buyTransactions.reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const totalSells = sellTransactions.reduce((sum, t) => sum + t.amount, 0);
  const totalDividends = dividendTransactions.reduce((sum, t) => sum + t.amount, 0);
  
  // Calculate returns (sells + dividends)
  const totalReturns = totalSells + totalDividends;
  
  // Calculate net profit/loss and percentage
  const netProfitLoss = totalReturns - totalInvested;
  const profitLossPercentage = totalInvested > 0 ? (netProfitLoss / totalInvested) * 100 : 0;
  
  return {
    totalInvested,
    totalReturns,
    netProfitLoss,
    profitLossPercentage
  };
}

/**
 * Calculates profit/loss for a specific investment symbol
 * @param transactions List of all parsed transactions
 * @param symbol The investment symbol to analyze
 * @returns Object containing symbol-specific profit/loss metrics
 */
export function calculateSymbolProfitLoss(
  transactions: ParsedTransaction[], 
  symbol: string
): SymbolProfitLossResult {
  // Filter transactions for the specific symbol
  const symbolTransactions = transactions.filter(t => t.symbol === symbol);
  
  // Filter by transaction type
  const buyTransactions = symbolTransactions.filter(t => t.type === "Buy");
  const sellTransactions = symbolTransactions.filter(t => t.type === "Sell");
  const dividendTransactions = symbolTransactions.filter(t => t.type === "Dividend");
  
  // Calculate totals
  const totalInvested = buyTransactions.reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const totalSells = sellTransactions.reduce((sum, t) => sum + t.amount, 0);
  const totalDividends = dividendTransactions.reduce((sum, t) => sum + t.amount, 0);
  
  // Calculate returns (sells + dividends)
  const totalReturns = totalSells + totalDividends;
  
  // Calculate net profit/loss and percentage
  const netProfitLoss = totalReturns - totalInvested;
  
  // Calculate profit/loss percentage
  let profitLossPercentage = 0;
  if (totalInvested > 0) {
    profitLossPercentage = (netProfitLoss / totalInvested) * 100;
  } else if (totalReturns > 0) {
    // If we have returns but no investment in our dataset,
    // this likely means the buys happened before our data range
    // In this case, we'll mark it as a 100% profit since we don't know the original investment
    profitLossPercentage = 100;
  }
  
  return {
    symbol,
    totalInvested,
    totalReturns,
    netProfitLoss,
    profitLossPercentage,
    transactions: symbolTransactions
  };
}

/**
 * Identifies positions where investments have been made but not fully sold
 * @param transactions List of all parsed transactions
 * @returns Array of open positions with relevant metrics
 */
export function getOpenPositions(transactions: ParsedTransaction[]): OpenPosition[] {
  // Get unique symbols from all transactions
  const symbols = Array.from(new Set(transactions.map(t => t.symbol)));
  const openPositions: OpenPosition[] = [];
  
  // Analyze each symbol to determine if position is open
  for (const symbol of symbols) {
    const symbolTransactions = transactions.filter(t => t.symbol === symbol);
    
    // Filter buy and sell transactions
    const buyTransactions = symbolTransactions.filter(t => t.type === "Buy");
    
    // Skip if no buy transactions
    if (buyTransactions.length === 0) continue;
    
    // Calculate total invested and total returns
    const totalBuyAmount = buyTransactions.reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    // Sort transactions by date to analyze the flow of buys and sells over time
    const sortedTransactions = [...symbolTransactions]
      .filter(t => t.type === "Buy" || t.type === "Sell")
      .sort((a, b) => a.date.getTime() - b.date.getTime());
    
    // Track running balance of shares/units
    let runningBalance = 0;
    let runningInvestment = 0;
    
    // Process transactions in chronological order
    for (const transaction of sortedTransactions) {
      if (transaction.type === "Buy") {
        // For buys, we add to our position
        const buyAmount = Math.abs(transaction.amount);
        // Simplified unit calculation - in real trading you'd use actual share prices
        // Assuming 1 unit costs the buy amount for simplicity
        const estimatedUnits = 1; // This is simplified
        runningBalance += estimatedUnits;
        runningInvestment += buyAmount;
      } else if (transaction.type === "Sell") {
        // For sells, we reduce our position
        // Simplified - in real trading you'd use actual share counts
        // Assuming we're selling 1 unit
        const estimatedUnitsSold = 1; // This is simplified
        runningBalance -= estimatedUnitsSold;
        
        // Reduce the running investment proportionally
        if (runningBalance > 0 && runningInvestment > 0) {
          const proportionSold = estimatedUnitsSold / (runningBalance + estimatedUnitsSold);
          runningInvestment -= runningInvestment * proportionSold;
        } else if (runningBalance <= 0) {
          // If we've sold everything, reset investment
          runningInvestment = 0;
        }
      }
    }
    
    // If we still have a positive balance, we have an open position
    if (runningBalance > 0) {
      // Sort buy transactions by date
      const sortedBuyTransactions = [...buyTransactions].sort(
        (a, b) => a.date.getTime() - b.date.getTime()
      );
      
      // Calculate first and last buy dates
      const firstBuyDate = sortedBuyTransactions[0].date;
      const lastBuyDate = sortedBuyTransactions[sortedBuyTransactions.length - 1].date;
      
      // Calculate average buy price
      const averageBuyPrice = totalBuyAmount / buyTransactions.length;
      
      openPositions.push({
        symbol,
        invested: runningInvestment, // Remaining investment after sells
        averageBuyPrice,
        firstBuyDate,
        lastBuyDate,
        units: runningBalance,
        buyTransactions
      });
    }
  }
  
  // Sort open positions by remaining investment (descending)
  return openPositions.sort((a, b) => b.invested - a.invested);
}

/**
 * Gets a list of all unique symbols in the transaction data
 * @param transactions List of all parsed transactions
 * @returns Array of unique symbol strings
 */
export function getAllSymbols(transactions: ParsedTransaction[]): string[] {
  return Array.from(new Set(transactions.map(t => t.symbol)));
}

/**
 * Main function to analyze investment data from CSV
 * @param csvData Raw CSV data string
 * @returns Object containing analysis results
 */
export function analyzeInvestments(csvData: string) {
  // Parse the CSV data
  const transactions = parseTransactions(csvData);
  
  // Get overall profit/loss
  const overallProfitLoss = calculateTotalProfitLoss(transactions);
  
  // Get all unique symbols
  const symbols = getAllSymbols(transactions);
  
  // Calculate profit/loss for each symbol
  const symbolResults = symbols.map(symbol => 
    calculateSymbolProfitLoss(transactions, symbol)
  );
  
  // Get open positions
  const openPositions = getOpenPositions(transactions);
  
  return {
    transactions,
    overallProfitLoss,
    symbolResults,
    openPositions,
    symbols
  };
}
