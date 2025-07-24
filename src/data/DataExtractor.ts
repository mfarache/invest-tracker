import { parseTransactions } from "./CsvParser";
import { csvData } from "./data";
import { DashboardData, Position, CapitalFlow, MonthlyCapital, ParsedTransaction } from "./types";

// Define the structure of a transaction
const result: ParsedTransaction[] = parseTransactions(csvData);
// Clean and transform data
const transactions = (
  result as {
    amount: string | number;
    date: string | number | Date;
    symbol: string;
    type: string;
  }[]
).map((row) => {
  let amount = row.amount;

  if (typeof amount === "string") {
    const parts = amount.split(",");
    if (parts.length > 1) {
      const integerPart = parts.slice(0, -1).join("");
      const decimalPart = parts[parts.length - 1];
      amount = parseFloat(`${integerPart}.${decimalPart}`);
    } else {
      amount = parseFloat(amount.replace(",", "."));
    }
  }

  return {
    ...row,
    amount: amount,
    date: new Date(row.date),
  };
});

console.log("Total transactions:", transactions.length);

// Get a list of all unique symbols for stocks (Buy/Sell transactions)
const stockSymbols = Array.from(
  new Set(
    transactions
      .filter((t) => t.type === "Buy" || t.type === "Sell")
      .map((t) => t.symbol)
  )
);

console.log("Unique stock symbols:", stockSymbols);

function calculatePositions(
  transactions: ParsedTransaction[]
): Record<string, Position> {
  const positions: Record<string, Position> = {};

  // Filter to relevant transactions and sort by date
  const relevantTransactions = transactions
    .filter(
      (t) => t.type === "Buy" || t.type === "Sell" || t.type === "Dividend" )
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Process each transaction
  for (const transaction of relevantTransactions) {
    const { symbol, type, amount } = transaction;

    // Initialize position if it doesn't exist
    if (!positions[symbol]) {
      positions[symbol] = {
        symbol,
        invested: 0,
        returns: 0,
        open: false,
        transactions: [],
        averageBuyPrice: 0,
        averageSellPrice: 0,
        remainingInvestment: 0,
        units: 0,
        costBasis: 0,
      };
    }

    // Add transaction to position history
    positions[symbol].transactions.push(transaction);

    // Update position based on transaction type
    if (type === "Buy" ) {
      const buyAmount = Math.abs(amount);
      positions[symbol].invested += buyAmount;
      
      // For simplicity, we'll use 1 unit = 1 currency unit for the first buy
      // For subsequent buys, we'll adjust based on the current cost basis
      let newUnits = 0;
      if (positions[symbol].costBasis === 0) {
        // First buy - set cost basis to the buy amount
        newUnits = buyAmount;
        positions[symbol].costBasis = 1; // 1 unit = 1 currency unit initially
      } else {
        // Calculate how many units this buy amount represents at current cost basis
        newUnits = buyAmount / positions[symbol].costBasis;
      }
      
      // Update units and remaining investment
      positions[symbol].units += newUnits;
      positions[symbol].remainingInvestment += buyAmount;
      positions[symbol].open = true;
      
    } else if (type === "Sell") {
      positions[symbol].returns += amount;
      
      // Calculate how many units were sold based on the sell amount and average sell price
      // If no average sell price yet, use cost basis
      const sellPrice = positions[symbol].averageSellPrice || positions[symbol].costBasis;
      
      
      positions[symbol].remainingInvestment -= amount;
      
      // If no units remain, the position is closed
      positions[symbol].open = positions[symbol].units > 0;
      
      // Update average sell price
      const totalSells = positions[symbol].transactions.filter(
        (t) => t.type === "Sell"
      ).length;
      positions[symbol].averageSellPrice =
        positions[symbol].returns / totalSells;

    } else if (type === "Dividend") {
      positions[symbol].returns += amount;
    }

    // Update average buy price and cost basis if we have buys
    const totalBuys = positions[symbol].transactions.filter(
      (t) => t.type === "Buy" ).length;
    if (totalBuys > 0) {
      positions[symbol].averageBuyPrice = positions[symbol].invested / totalBuys;
      
      // Recalculate cost basis if we have units
      if (positions[symbol].units > 0) {
        positions[symbol].costBasis = positions[symbol].remainingInvestment / positions[symbol].units;
      }
    }
  }

  // Final pass to check if positions should be closed based on buy/sell patterns
  Object.values(positions).forEach(position => {
    const buyTransactions = position.transactions.filter(t => t.type === "Buy");
    const sellTransactions = position.transactions.filter(t => t.type === "Sell");
    
    // Calculate total buy and sell amounts
    const totalBuyAmount = buyTransactions.reduce((sum, t) => sum + Math.abs(t.amount), 0);
    const totalSellAmount = sellTransactions.reduce((sum, t) => sum + t.amount, 0);
    
    // If total sell amount >= total buy amount, position is likely closed
    if (sellTransactions.length > 0 && totalSellAmount >= totalBuyAmount) {
      position.open = false;
      position.remainingInvestment = 0;
      position.units = 0;
      console.log(`Closing position ${position.symbol} based on sell >= buy amount: Buys=$${totalBuyAmount.toFixed(2)}, Sells=$${totalSellAmount.toFixed(2)}`);
    }
  });
  
  return positions;
}

// Calculate positions
const positions = calculatePositions(transactions);
console.log("Sample positions:", Object.values(positions).slice(0, 3));

// Get open and closed positions
const openPositions = Object.values(positions).filter((p) => p.open);
const closedPositions = Object.values(positions).filter((p) => !p.open);

console.log("Number of open positions:", openPositions.length);
console.log("Number of closed positions:", closedPositions.length);

// Calculate portfolio performance
const totalInvested = transactions
  .filter((t) => t.type === "Buy")
  .reduce((sum, t) => sum + Math.abs(t.amount), 0);

const totalReturns = transactions
  .filter((t) => t.type === "Sell" || t.type === "Dividend")
  .reduce((sum, t) => sum + t.amount, 0);

console.log("Portfolio Summary:");
console.log("Total Invested:", totalInvested);
console.log("Total Returns:", totalReturns);
console.log("Total Still invested:", totalInvested - totalReturns);

// Calculate total remaining investment (open positions)
const totalRemainingInvestment = Object.values(positions).reduce(
  (sum, p) => sum + p.remainingInvestment,
  0
);
console.log("Total Remaining Investment:", totalRemainingInvestment);
console.log("Number of Open Positions:", openPositions.length);

// Log detailed position information for all positions
console.log("\nDetailed Position Summary (All Symbols):");
Object.values(positions).forEach(p => {
  // For closed positions, calculate benefit and revenue
  // For open positions, set benefit and revenue to 0
  let benefit = 0;
  let revenuePercentage = 0;
  
  if (!p.open) {
    // Only calculate benefit and revenue for closed positions
    benefit = p.returns - p.invested;
    revenuePercentage = p.invested > 0 ? (benefit / p.invested) * 100 : 0;
  }
  
  console.log(`${p.symbol}:
  Invested: ${p.invested.toFixed(2)}
  Returns: ${p.returns.toFixed(2)}
  Benefit: ${benefit.toFixed(2)}
  Revenue: ${revenuePercentage.toFixed(2)}%
  Remaining Investment: ${p.remainingInvestment.toFixed(2)}
  Open: ${p.open}
`);
});

// Calculate monthly performance for chart data
function getMonthKey(dateStr: string) {
  const [year, month] = dateStr.split("-");
  return `${year}-${month}`;
}

const monthlyData: Record<
  string,
  {
    buys: number;
    sells: number;
    dividends: number;
    net: number;
  }
> = {};

transactions.forEach((t) => {
  const monthKey = getMonthKey(t.date.toISOString().substring(0, 10)); // "YYYY-MM-DD"

  if (!monthlyData[monthKey]) {
    monthlyData[monthKey] = {
      buys: 0,
      sells: 0,
      dividends: 0,
      net: 0,
    };
  }

  if (t.type === "Buy") {
    monthlyData[monthKey].buys += Math.abs(t.amount);
    monthlyData[monthKey].net -= Math.abs(t.amount);
  } else if (t.type === "Sell") {
    monthlyData[monthKey].sells += t.amount;
    monthlyData[monthKey].net += t.amount;
  } else if (t.type === "Dividend") {
    monthlyData[monthKey].dividends += t.amount;
    monthlyData[monthKey].net += t.amount;
  }
});

console.log("Monthly data:", monthlyData);


// Get most active symbols
const mostActiveSymbols = Object.values(positions)
  .sort((a, b) => b.transactions.length - a.transactions.length)
  .slice(0, 5);

console.log(
  "Most active symbols:",
  mostActiveSymbols.map((p) => ({
    symbol: p.symbol,
    transactionCount: p.transactions.length,
  }))
);

// Calculate asset allocation for open positions
const assetAllocation = openPositions.map((p) => {
  // Calculate total sells for this symbol
  const totalSells = p.transactions
    .filter(t => t.type === "Sell")
    .reduce((sum, t) => sum + t.amount, 0);
    
  return {
    symbol: p.symbol,
    invested: p.invested,
    sells: totalSells,
    remainingInvestment: p.remainingInvestment,
    percentage:
      (p.invested / openPositions.reduce((sum, op) => sum + op.invested, 0)) *
      100,
  };
});

console.log("Asset allocation:", assetAllocation);

// Calculate cash flow by transaction type
const cashFlowByType = {
  buy: transactions
    .filter((t) => t.type === "Buy")
    .reduce((sum, t) => sum + t.amount, 0),
  sell: transactions
    .filter((t) => t.type === "Sell")
    .reduce((sum, t) => sum + t.amount, 0),
  dividend: transactions
    .filter((t) => t.type === "Dividend")
    .reduce((sum, t) => sum + t.amount, 0),
};

console.log("Cash flow by type:", cashFlowByType);

// Calculate capital flow
// Sort transactions by date for chronological processing
const sortedTransactions = [...transactions].sort((a, b) => 
  new Date(a.date).getTime() - new Date(b.date).getTime()
);

// Initialize capital flow tracking
let balance = 0;
const capitalFlow: CapitalFlow[] = [];

// Process each transaction to calculate running balance
sortedTransactions.forEach(transaction => {
  let balanceChange = 0;
  let description = "";
  
  // Determine how this transaction affects the capital balance
  switch(transaction.type) {
    case "Interest":
      balanceChange = transaction.amount;
      description = `Deposit of ${transaction.amount.toFixed(2)}`;
      break;
    case "Deposit":
      balanceChange = transaction.amount;
      description = `Deposit of ${transaction.amount.toFixed(2)}`;
      break;
    case "Withdrawal":
      balanceChange = transaction.amount;
      description = `Withdrawal of ${Math.abs(transaction.amount).toFixed(2)}`;
      break;
    case "Buy":
      balanceChange = transaction.amount; // Buy is negative, reduces capital
      description = `Purchase of ${transaction.symbol}`;
      break;
    case "Sell":
      balanceChange = transaction.amount; // Sell is positive, increases capital
      description = `Sale of ${transaction.symbol}`;
      break;
    case "Dividend":
      balanceChange = transaction.amount; // Dividend is positive, increases capital
      description = `Dividend from ${transaction.symbol}`;
      break;
  }
  
  // Update running balance
  balance += balanceChange;
  
  // Record this capital flow event
  capitalFlow.push({
    date: new Date(transaction.date),
    type: transaction.type,
    amount: transaction.amount,
    balance,
    symbol: transaction.symbol,
    description
  });
});

console.log("Capital flow calculated with", capitalFlow.length, "entries");

// Calculate monthly capital aggregation
const monthlyCapital: Record<string, MonthlyCapital> = {};

// Initialize with all months in the dataset
const allMonths = new Set<string>();
capitalFlow.forEach(flow => {
  const monthKey = getMonthKey(flow.date.toISOString().substring(0, 10));
  allMonths.add(monthKey);
});

// Sort months chronologically
const sortedMonths = Array.from(allMonths).sort();

// Process each month
sortedMonths.forEach((month, index) => {
  // Get transactions for this month
  const monthTransactions = capitalFlow.filter(flow => {
    const flowMonth = getMonthKey(flow.date.toISOString().substring(0, 10));
    return flowMonth === month;
  });
  
  // Calculate starting balance (either 0 or ending balance of previous month)
  const startingBalance = index === 0 ? 0 : monthlyCapital[sortedMonths[index - 1]].endingBalance;
  
  // Calculate transaction totals by type
  const deposits = monthTransactions
    .filter(flow => flow.type === "Deposit")
    .reduce((sum, flow) => sum + flow.amount, 0);
    
  const withdrawals = monthTransactions
    .filter(flow => flow.type === "Withdrawal")
    .reduce((sum, flow) => sum + flow.amount, 0);
    
  const buys = monthTransactions
    .filter(flow => flow.type === "Buy")
    .reduce((sum, flow) => sum + flow.amount, 0);

  const interests = monthTransactions
    .filter(flow => flow.type === "Interest")
    .reduce((sum, flow) => sum + flow.amount, 0);  
    
  const sells = monthTransactions
    .filter(flow => flow.type === "Sell")
    .reduce((sum, flow) => sum + flow.amount, 0);
    
  const dividends = monthTransactions
    .filter(flow => flow.type === "Dividend")
    .reduce((sum, flow) => sum + flow.amount, 0);
    
 
  // Calculate net change for the month
  const netChange = deposits + withdrawals + buys + sells + dividends + interests;
  
  // Calculate ending balance
  const endingBalance = startingBalance + netChange;
  
  // Store monthly capital data
  monthlyCapital[month] = {
    month,
    startingBalance,
    endingBalance,
    deposits,
    withdrawals,
    buys,
    sells,
    dividends,
    interests,
    netChange
  };
});

console.log("Monthly capital calculated for", Object.keys(monthlyCapital).length, "months");

// Calculate capital data summary
const currentBalance = capitalFlow.length > 0 ? capitalFlow[capitalFlow.length - 1].balance : 0;

// Find deposits and withdrawals
const depositTransactions = capitalFlow.filter(flow => flow.type === "Deposit");
const interestsTransactions = capitalFlow.filter(flow => flow.type === "Interest");
const withdrawalTransactions = capitalFlow.filter(flow => flow.type === "Withdrawal");

// Calculate totals
const totalDeposits = depositTransactions.reduce((sum, flow) => sum + flow.amount, 0);
const totalWithdrawals = withdrawalTransactions.reduce((sum, flow) => sum + Math.abs(flow.amount), 0);
const totalInterests = interestsTransactions.reduce((sum, flow) => sum + Math.abs(flow.amount), 0);

// Find last deposit and withdrawal
const lastDeposit = depositTransactions.length > 0 ? 
  depositTransactions.sort((a, b) => b.date.getTime() - a.date.getTime())[0] : null;
  
const lastWithdrawal = withdrawalTransactions.length > 0 ? 
  withdrawalTransactions.sort((a, b) => b.date.getTime() - a.date.getTime())[0] : null;

// Calculate initial capital (first deposit or 0)
const initialCapital = depositTransactions.length > 0 ? 
  depositTransactions.sort((a, b) => a.date.getTime() - b.date.getTime())[0].amount : 0;

// Calculate net growth percentage
const netGrowth = initialCapital > 0 ? ((currentBalance - initialCapital) / initialCapital) * 100 : 0;

// Calculate invested and available capital
const investedCapital = totalRemainingInvestment;
const availableCapital = currentBalance - investedCapital;

// Create capital data summary
const capitalData = {
  currentBalance,
  initialCapital,
  totalDeposits,
  totalWithdrawals,
  totalInterests,
  netGrowth,
  lastDeposit,
  lastWithdrawal,
  investedCapital,
  availableCapital
};

console.log("Capital data summary calculated");

// Prepare data for the dashboard
export const dashboardData: DashboardData = {
  transactions,
  positions,
  openPositions,
  closedPositions,
  monthlyData,
  assetAllocation,
  portfolioSummary: {
    totalInvested,
    totalReturns,
    totalRemainingInvestment,
    openPositionsCount: openPositions.length
  },
  cashFlowByType,
  capitalFlow,
  monthlyCapital,
  capitalData
};

console.log("Dashboard data is ready.");

