# InvestmentAnalyzer API Documentation

## Overview
The `InvestmentAnalyzer` module provides core business logic for analyzing investment transactions. It calculates profit/loss, identifies open positions, and generates portfolio analytics.

## Types

### SymbolProfitLossResult
```typescript
interface SymbolProfitLossResult {
  symbol: string;
  totalInvested: number;
  totalReturns: number;
  profitLoss: number;
  profitLossPercentage: number;
}
```

### OpenPosition
```typescript
interface OpenPosition {
  symbol: string;
  invested: number;
  returns: number;
  profitLoss: number;
  profitLossPercentage: number;
}
```

## Core Functions

### `calculateTotalProfitLoss(transactions: ParsedTransaction[]): number`

**Purpose**: Calculates the total profit/loss across all investments.

**Parameters**:
- `transactions`: Array of parsed investment transactions

**Returns**: Total profit/loss as a number

**Example**:
```typescript
const transactions = [
  { date: new Date('2024-01-01'), symbol: 'AAPL', type: 'Buy', amount: -1000 },
  { date: new Date('2024-02-01'), symbol: 'AAPL', type: 'Sell', amount: 1200 }
];
const total = calculateTotalProfitLoss(transactions);
// Returns: 200 (profit)
```

### `calculateSymbolProfitLoss(transactions: ParsedTransaction[]): SymbolProfitLossResult[]`

**Purpose**: Calculates profit/loss for each individual symbol.

**Parameters**:
- `transactions`: Array of parsed investment transactions

**Returns**: Array of `SymbolProfitLossResult` objects

**Example**:
```typescript
const results = calculateSymbolProfitLoss(transactions);
// Returns: [
//   {
//     symbol: 'AAPL',
//     totalInvested: 3000,
//     totalReturns: 3500,
//     profitLoss: 500,
//     profitLossPercentage: 16.67
//   }
// ]
```

### `getOpenPositions(transactions: ParsedTransaction[]): OpenPosition[]`

**Purpose**: Identifies current open positions (investments still held).

**Parameters**:
- `transactions`: Array of parsed investment transactions

**Returns**: Array of `OpenPosition` objects representing current holdings

**Algorithm**:
1. Groups transactions by symbol
2. Calculates net investment (sum of buy amounts - sum of sell amounts)
3. Identifies symbols with positive net investment as open positions
4. Calculates profit/loss based on realized returns (dividends + sales)

**Example**:
```typescript
const openPositions = getOpenPositions(transactions);
// Returns: [
//   {
//     symbol: 'GOOGL',
//     invested: 2500,
//     returns: 150,
//     profitLoss: 150,
//     profitLossPercentage: 6.0
//   }
// ]
```

## Usage Patterns

### Basic Analysis Flow
```typescript
import { calculateSymbolProfitLoss, getOpenPositions } from './InvestmentAnalyzer';

// Parse CSV data first
const transactions = parseTransactions(csvData);

// Get symbol-level analysis
const symbolResults = calculateSymbolProfitLoss(transactions);

// Get current holdings
const openPositions = getOpenPositions(transactions);

// Calculate overall performance
const totalProfitLoss = calculateTotalProfitLoss(transactions);
```

### Integration with UI Components
```typescript
// In your React component
const { transactions } = useCsvData();
const symbolResults = useMemo(() => calculateSymbolProfitLoss(transactions), [transactions]);
const openPositions = useMemo(() => getOpenPositions(transactions), [transactions]);
```

## Data Assumptions

### Transaction Types
- **Buy**: Negative amount (money going out)
- **Sell**: Positive amount (money coming in)
- **Dividend**: Positive amount (income from investment)
- **Interest**: Positive amount (income from investment)

### Unit Calculation
⚠️ **Important**: The analyzer uses a simplified unit calculation, assuming 1 unit per transaction. For precise share/unit tracking, additional data (quantity) would be required.

## Error Handling

### Edge Cases Handled
- Empty transaction arrays return empty results
- Invalid transaction types are ignored
- Zero division protection for profit/loss percentage calculations

### Validation
- All functions gracefully handle empty input
- Percentage calculations include bounds checking
- TypeScript interfaces ensure data integrity

## Performance Considerations

### Time Complexity
- `calculateTotalProfitLoss`: O(n) where n = number of transactions
- `calculateSymbolProfitLoss`: O(n) where n = number of transactions
- `getOpenPositions`: O(n) where n = number of transactions

### Memory Usage
- Linear memory usage proportional to input size
- No recursive operations or deep object copying
- Efficient array operations with `reduce` and `filter`

## Testing Examples

### Test Data Structure
```typescript
const testTransactions: ParsedTransaction[] = [
  { date: new Date('2024-01-01'), symbol: 'AAPL', type: 'Buy', amount: -1000 },
  { date: new Date('2024-01-15'), symbol: 'AAPL', type: 'Buy', amount: -1500 },
  { date: new Date('2024-02-01'), symbol: 'AAPL', type: 'Dividend', amount: 50 },
  { date: new Date('2024-03-01'), symbol: 'AAPL', type: 'Sell', amount: 2800 }
];
```

### Expected Results
- `calculateTotalProfitLoss`: 350 (profit)
- `calculateSymbolProfitLoss`: AAPL shows 350 profit, 14% return
- `getOpenPositions`: Empty array (all positions closed)

## Future Enhancements

### Potential Improvements
- Add support for share/unit quantities
- Include time-weighted returns calculation
- Add benchmark comparison features
- Support for multiple currencies
- Include tax calculation utilities