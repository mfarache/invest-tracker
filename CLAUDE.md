# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js investment tracking application that analyzes investment transactions from CSV data to provide portfolio performance insights. The app displays comprehensive investment analytics including profit/loss calculations, open positions, asset allocation, and performance charts.

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: TailwindCSS + Material-UI (MUI)
- **Charts**: Recharts for data visualization
- **Build Tools**: Next.js dev server, TypeScript compiler
- **Date Handling**: date-fns

## Architecture

### Data Flow
1. **Raw CSV Data** → `src/data/data.ts` contains hardcoded transaction data
2. **CSV Parser** → `src/data/CsvParser.ts` parses European-format CSV with comma decimals
3. **Investment Analyzer** → `src/data/InvestmentAnalyzer.ts` calculates profit/loss, open positions
4. **Dashboard** → `src/components/InvestmentDashboard.tsx` displays data in tabbed interface
5. **Visualizations** → Individual chart components for different metrics

### Key Components

- **InvestmentDashboard**: Main container with tab navigation
- **PortfolioSummary**: High-level metrics display
- **PerformanceCharts**: Symbol performance visualizations
- **OpenPositions**: Current holdings analysis
- **SymbolTransactionHistory**: Transaction timeline with balance tracking
- **PortfolioPerformanceChart**: Overall portfolio growth over time

### Data Types

Core interfaces in `src/data/types.ts`:
- `ParsedTransaction`: Individual buy/sell/dividend transactions
- `Position`: Investment position with calculated metrics
- `DashboardData`: Complete analysis results
- `CapitalFlow`: Cash flow tracking for balance calculations

## Development Commands

```bash
# Development server
npm run dev          # Start Next.js dev server on localhost:3000

# Build commands
npm run build        # Build for production
npm run start        # Start production server

# Code quality
npm run lint         # Run ESLint
npm run analyze      # Run investment data analysis (uses ts-node)

# Type checking
npx tsc --noEmit     # Run TypeScript compiler check
```

## Project Structure

```
src/
├── components/          # React components
│   ├── InvestmentDashboard.tsx    # Main dashboard container
│   ├── PortfolioSummary.tsx       # High-level metrics
│   ├── PerformanceCharts.tsx      # Symbol performance charts
│   ├── OpenPositions.tsx         # Current holdings
│   └── SymbolTransactionHistory.tsx # Transaction timeline
├── data/               # Data processing
│   ├── data.ts         # Raw CSV data
│   ├── CsvParser.ts    # CSV parsing logic
│   ├── InvestmentAnalyzer.ts # Core analysis engine
│   └── types.ts        # TypeScript interfaces
├── pages/              # Next.js pages
│   ├── index.tsx       # Home page
│   ├── investments.tsx # Investment dashboard page
│   └── _app.tsx        # App wrapper with theme
└── styles/
    └── globals.css     # Tailwind CSS imports
```

## Key Features

1. **Transaction Analysis**: Parses investment transactions from CSV format
2. **Profit/Loss Calculation**: Computes returns across all investments and per symbol
3. **Open Position Tracking**: Identifies current holdings and remaining investment
4. **Performance Visualization**: Charts showing investment performance over time
5. **Multi-tab Interface**: Organized view of different aspects of portfolio performance

## CSV Data Format

The application expects CSV data with these columns:
- Date (YYYY-MM-DD format)
- Symbol (stock/investment identifier)
- Type (Buy/Sell/Dividend/Interest)
- Amount (negative for buys, positive for sells/dividends)

European number format is supported (e.g., "1.234,56" becomes 1234.56)

## Configuration

- **Next.js Config**: `next.config.js` - Basic Next.js configuration
- **TypeScript**: `tsconfig.json` - Strict TypeScript configuration
- **Tailwind**: `tailwind.config.js` - TailwindCSS setup
- **Material-UI**: Theme configured in `src/pages/_app.tsx`

## Testing Notes

- No formal test suite configured
- Manual testing via `npm run dev` recommended
- Use `npm run analyze` to validate data processing logic
- Check browser console for any runtime errors

## Common Tasks

- **Add new transaction data**: Update `src/data/data.ts` CSV content
- **Modify analysis logic**: Edit `src/data/InvestmentAnalyzer.ts`
- **Add new chart**: Create component in `src/components/` and add to dashboard tabs
- **Style changes**: Use Tailwind classes or MUI theme customization