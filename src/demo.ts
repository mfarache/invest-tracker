import { analyzeInvestments } from "./data/InvestmentAnalyzer";
import { csvData } from "./data/data";

// Use the full dataset from data.ts
const fullTransactions = csvData;

// Analyze the investment data
const results = analyzeInvestments(fullTransactions);

// Display overall profit/loss
console.log("\n===== OVERALL PROFIT/LOSS =====");
console.log(`Total Invested: $${results.overallProfitLoss.totalInvested.toFixed(2)}`);
console.log(`Total Returns: $${results.overallProfitLoss.totalReturns.toFixed(2)}`);
console.log(`Net Profit/Loss: $${results.overallProfitLoss.netProfitLoss.toFixed(2)}`);
console.log(`Profit/Loss Percentage: ${results.overallProfitLoss.profitLossPercentage.toFixed(2)}%`);

// Display profit/loss by symbol
console.log("\n===== PROFIT/LOSS BY SYMBOL =====");
results.symbolResults.forEach(result => {
  console.log(`\n${result.symbol}:`);
  console.log(`  Total Invested: $${result.totalInvested.toFixed(2)}`);
  console.log(`  Total Returns: $${result.totalReturns.toFixed(2)}`);
  console.log(`  Net Profit/Loss: $${result.netProfitLoss.toFixed(2)}`);
  console.log(`  Profit/Loss Percentage: ${result.profitLossPercentage.toFixed(2)}%`);
});

// Display open positions
console.log("\n===== OPEN POSITIONS =====");
if (results.openPositions.length === 0) {
  console.log("No open positions found.");
} else {
  results.openPositions.forEach(position => {
    console.log(`\n${position.symbol}:`);
    console.log(`  Invested Amount: $${position.invested.toFixed(2)}`);
    console.log(`  Average Buy Price: $${position.averageBuyPrice.toFixed(2)}`);
    console.log(`  First Buy Date: ${position.firstBuyDate.toLocaleDateString()}`);
    console.log(`  Last Buy Date: ${position.lastBuyDate.toLocaleDateString()}`);
    console.log(`  Estimated Units: ${position.units.toFixed(2)}`);
  });
}
