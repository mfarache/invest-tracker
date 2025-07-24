import { analyzeInvestments } from "./data/InvestmentAnalyzer";
import { csvData } from "./data/data";
import * as readline from 'readline';

// Create readline interface for CLI interaction
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Format currency values
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(value);
};

// Format percentage values
const formatPercentage = (value: number): string => {
  return `${value.toFixed(2)}%`;
};

// Main analysis results
const results = analyzeInvestments(csvData);

// Display menu and handle user input
function showMenu() {
  console.clear();
  console.log("\n===== INVESTMENT TRACKER =====");
  console.log("1. Show Overall Profit/Loss");
  console.log("2. Show Profit/Loss for a Specific Symbol");
  console.log("3. Show All Open Positions");
  console.log("4. Show Best Performing Investments");
  console.log("5. Show Worst Performing Investments");
  console.log("6. Exit");
  
  rl.question("\nEnter your choice (1-6): ", (choice) => {
    switch (choice) {
      case '1':
        showOverallProfitLoss();
        break;
      case '2':
        askForSymbol();
        break;
      case '3':
        showOpenPositions();
        break;
      case '4':
        showBestPerformers();
        break;
      case '5':
        showWorstPerformers();
        break;
      case '6':
        console.log("\nThank you for using Investment Tracker!");
        rl.close();
        return;
      default:
        console.log("\nInvalid choice. Please try again.");
        waitForKeypress();
    }
  });
}

// Show overall profit/loss
function showOverallProfitLoss() {
  console.clear();
  console.log("\n===== OVERALL PROFIT/LOSS =====");
  console.log(`Total Invested: ${formatCurrency(results.overallProfitLoss.totalInvested)}`);
  console.log(`Total Returns: ${formatCurrency(results.overallProfitLoss.totalReturns)}`);
  console.log(`Net Profit/Loss: ${formatCurrency(results.overallProfitLoss.netProfitLoss)}`);
  console.log(`Profit/Loss Percentage: ${formatPercentage(results.overallProfitLoss.profitLossPercentage)}`);
  
  waitForKeypress();
}

// Ask for symbol to analyze
function askForSymbol() {
  console.clear();
  const symbols = results.symbolResults.map(r => r.symbol).sort();
  
  console.log("\n===== AVAILABLE SYMBOLS =====");
  symbols.forEach((symbol, index) => {
    console.log(`${index + 1}. ${symbol}`);
  });
  
  rl.question("\nEnter symbol name or number: ", (input) => {
    let symbol: string;
    
    if (/^\d+$/.test(input)) {
      // If input is a number, get the symbol by index
      const index = parseInt(input) - 1;
      if (index >= 0 && index < symbols.length) {
        symbol = symbols[index];
      } else {
        console.log("\nInvalid number. Please try again.");
        waitForKeypress(() => askForSymbol());
        return;
      }
    } else {
      // If input is text, use it directly as symbol
      symbol = input.trim();
      if (!symbols.includes(symbol)) {
        console.log("\nSymbol not found. Please try again.");
        waitForKeypress(() => askForSymbol());
        return;
      }
    }
    
    showSymbolProfitLoss(symbol);
  });
}

// Show profit/loss for a specific symbol
function showSymbolProfitLoss(symbol: string) {
  console.clear();
  
  const symbolResult = results.symbolResults.find(r => r.symbol === symbol);
  
  if (!symbolResult) {
    console.log(`\nSymbol ${symbol} not found.`);
    waitForKeypress();
    return;
  }
  
  console.log(`\n===== PROFIT/LOSS FOR ${symbol.toUpperCase()} =====`);
  console.log(`Total Invested: ${formatCurrency(symbolResult.totalInvested)}`);
  console.log(`Total Returns: ${formatCurrency(symbolResult.totalReturns)}`);
  console.log(`Net Profit/Loss: ${formatCurrency(symbolResult.netProfitLoss)}`);
  console.log(`Profit/Loss Percentage: ${formatPercentage(symbolResult.profitLossPercentage)}`);
  
  // Check if position is open
  const openPosition = results.openPositions.find(p => p.symbol === symbol);
  if (openPosition) {
    console.log(`\nThis position is currently OPEN`);
    console.log(`Remaining Investment: ${formatCurrency(openPosition.invested)}`);
    console.log(`Average Buy Price: ${formatCurrency(openPosition.averageBuyPrice)}`);
    console.log(`First Buy Date: ${openPosition.firstBuyDate.toLocaleDateString()}`);
    console.log(`Last Buy Date: ${openPosition.lastBuyDate.toLocaleDateString()}`);
    console.log(`Estimated Units: ${openPosition.units.toFixed(2)}`);
  } else {
    console.log(`\nThis position is currently CLOSED`);
  }
  
  // Show transaction history
  console.log("\n===== TRANSACTION HISTORY =====");
  const transactions = symbolResult.transactions
    .sort((a, b) => b.date.getTime() - a.date.getTime()); // Sort by date (newest first)
  
  transactions.forEach(t => {
    const dateStr = t.date.toLocaleDateString();
    const amountStr = formatCurrency(t.type === "Buy" ? -Math.abs(t.amount) : t.amount);
    console.log(`${dateStr} | ${t.type.padEnd(8)} | ${amountStr}`);
  });
  
  waitForKeypress();
}

// Show all open positions
function showOpenPositions() {
  console.clear();
  console.log("\n===== OPEN POSITIONS =====");
  
  if (results.openPositions.length === 0) {
    console.log("No open positions found.");
  } else {
    results.openPositions.forEach(position => {
      console.log(`\n${position.symbol}:`);
      console.log(`  Invested Amount: ${formatCurrency(position.invested)}`);
      console.log(`  Average Buy Price: ${formatCurrency(position.averageBuyPrice)}`);
      console.log(`  First Buy Date: ${position.firstBuyDate.toLocaleDateString()}`);
      console.log(`  Last Buy Date: ${position.lastBuyDate.toLocaleDateString()}`);
      console.log(`  Estimated Units: ${position.units.toFixed(2)}`);
    });
  }
  
  waitForKeypress();
}

// Show best performing investments
function showBestPerformers() {
  console.clear();
  console.log("\n===== BEST PERFORMING INVESTMENTS =====");
  
  // Filter out symbols with no investment or minimal investment
  const significantInvestments = results.symbolResults
    .filter(r => r.totalInvested > 500) // Only consider investments over $500
    .sort((a, b) => b.profitLossPercentage - a.profitLossPercentage) // Sort by performance
    .slice(0, 10); // Top 10
  
  significantInvestments.forEach((result, index) => {
    console.log(`${index + 1}. ${result.symbol.padEnd(20)} | ${formatPercentage(result.profitLossPercentage)} | ${formatCurrency(result.netProfitLoss)}`);
  });
  
  waitForKeypress();
}

// Show worst performing investments
function showWorstPerformers() {
  console.clear();
  console.log("\n===== WORST PERFORMING INVESTMENTS =====");
  
  // Filter out symbols with no investment or minimal investment
  const significantInvestments = results.symbolResults
    .filter(r => r.totalInvested > 500) // Only consider investments over $500
    .sort((a, b) => a.profitLossPercentage - b.profitLossPercentage) // Sort by performance
    .slice(0, 10); // Bottom 10
  
  significantInvestments.forEach((result, index) => {
    console.log(`${index + 1}. ${result.symbol.padEnd(20)} | ${formatPercentage(result.profitLossPercentage)} | ${formatCurrency(result.netProfitLoss)}`);
  });
  
  waitForKeypress();
}

// Wait for keypress before returning to menu
function waitForKeypress(callback?: () => void) {
  console.log("\nPress Enter to continue...");
  rl.question("", () => {
    if (callback) {
      callback();
    } else {
      showMenu();
    }
  });
}

// Start the application
showMenu();
