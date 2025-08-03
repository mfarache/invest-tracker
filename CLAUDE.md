# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js investment tracking application that analyzes investment transactions from CSV data to provide comprehensive portfolio performance insights. The application features both a web dashboard and CLI-based analysis tool, supporting CSV upload functionality with localStorage persistence for data analysis.

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: TailwindCSS + Material-UI (MUI) v7
- **Charts**: Recharts for data visualization
- **Build Tools**: Next.js dev server, TypeScript compiler
- **Date Handling**: date-fns
- **File Upload**: react-dropzone for CSV file uploads
- **State Management**: React hooks with localStorage persistence

## Architecture

### Data Flow
1. **CSV Upload/Import** → `src/components/CsvUpload.tsx` handles file uploads with localStorage persistence
2. **CSV Parser** → `src/data/CsvParser.ts` parses European-format CSV with comma decimals
3. **Data Hooks** → `src/hooks/useCsvData.ts` manages CSV data state and parsing
4. **Investment Analyzer** → `src/data/InvestmentAnalyzer.ts` calculates profit/loss, open positions, and capital flows
5. **Dashboard** → `src/components/InvestmentDashboard.tsx` displays data in tabbed interface
6. **CLI Tool** → `src/analyze.ts` provides command-line analysis interface
7. **Visualizations** → Individual chart components for different metrics

### Key Components

- **InvestmentDashboard**: Main container with tab navigation and CSV upload
- **CsvUpload**: File upload component with drag-and-drop and localStorage persistence
- **PortfolioSummary**: High-level metrics display with capital flow analysis
- **SymbolPerformance**: Individual symbol performance metrics
- **OpenPositions**: Current holdings analysis with remaining investment calculations
- **PerformanceCharts**: Symbol performance visualizations with multiple chart types
- **SymbolTransactionHistory**: Transaction timeline with balance tracking
- **PortfolioPerformanceChart**: Overall portfolio growth over time
- **DailyBenefitsChart**: Daily benefits and performance visualization
- **Layout**: Main application layout wrapper

### Data Types

Core interfaces in `src/data/types.ts`:
- `ParsedTransaction`: Individual buy/sell/dividend/interest transactions
- `Position`: Investment position with calculated metrics and unit tracking
- `DashboardData`: Complete analysis results with capital flow data
- `CapitalFlow`: Detailed cash flow tracking for balance calculations
- `MonthlyCapital`: Monthly capital tracking with deposits/withdrawals
- `CapitalData`: Comprehensive capital analysis and metrics
- `AssetAllocation`: Portfolio allocation by symbol and percentage
- `MonthlyData`: Monthly transaction summaries by type

## Development Commands

```bash
# Development server
npm run dev          # Start Next.js dev server on localhost:3000

# Build commands
npm run build        # Build for production
npm run start        # Start production server

# Code quality
npm run lint         # Run ESLint

# CLI analysis tool
npx ts-node --esm ./src/analyze.ts  # Run interactive CLI analysis tool

# Type checking
npx tsc --noEmit     # Run TypeScript compiler check
```

## Project Structure

```
src/
├── components/          # React components
│   ├── InvestmentDashboard.tsx    # Main dashboard with CSV upload
│   ├── CsvUpload.tsx             # File upload with localStorage
│   ├── PortfolioSummary.tsx       # High-level metrics
│   ├── SymbolPerformance.tsx      # Individual symbol metrics
│   ├── OpenPositions.tsx         # Current holdings
│   ├── PerformanceCharts.tsx      # Symbol performance charts
│   ├── SymbolTransactionHistory.tsx # Transaction timeline
│   ├── PortfolioPerformanceChart.tsx # Portfolio growth chart
│   ├── DailyBenefitsChart.tsx     # Daily benefits visualization
│   └── Layout.tsx                 # Application layout wrapper
├── data/               # Data processing
│   ├── data.ts         # Default CSV data (optional)
│   ├── CsvData.csv     # Sample CSV data file
│   ├── CsvParser.ts    # CSV parsing logic (European format)
│   ├── InvestmentAnalyzer.ts # Core analysis engine
│   ├── DataExtractor.ts # Data extraction utilities
│   ├── DateUtils.ts    # Date manipulation utilities
│   ├── StockSymbols.ts # Stock symbol management
│   └── types.ts        # TypeScript interfaces
├── hooks/              # Custom React hooks
│   └── useCsvData.ts   # CSV data state management with localStorage
├── pages/              # Next.js pages
│   ├── index.tsx       # Home page
│   ├── investments.tsx # Investment dashboard page
│   └── _app.tsx        # App wrapper with theme
├── analyze.ts          # CLI-based investment analysis tool
└── styles/
    └── globals.css     # Tailwind CSS imports
```

## Key Features

1. **Transaction Analysis**: Parses investment transactions from CSV format with European number support
2. **Profit/Loss Calculation**: Computes returns across all investments and per symbol
3. **Open Position Tracking**: Identifies current holdings, remaining investment, and unit calculations
4. **Capital Flow Analysis**: Tracks deposits, withdrawals, dividends, and portfolio balance over time
5. **Performance Visualization**: Interactive charts showing investment performance with multiple views
6. **CSV Upload**: Drag-and-drop file upload with localStorage persistence
7. **Multi-tab Interface**: Organized view of different aspects of portfolio performance
8. **CLI Tool**: Interactive command-line interface for data analysis

## CSV Data Format

The application expects CSV data with these columns:
- Date (YYYY-MM-DD format)
- Symbol (stock/investment identifier)
- Type (Buy/Sell/Dividend/Interest)
- Amount (negative for buys, positive for sells/dividends)

European number format is supported (e.g., "1.234,56" becomes 1234.56). The CSV parser automatically handles comma decimal separators and thousand separators.

## Configuration

- **Next.js Config**: `next.config.js` - Basic Next.js configuration
- **TypeScript**: `tsconfig.json` - Strict TypeScript configuration with ES module support
- **Tailwind**: `tailwind.config.js` - TailwindCSS setup with purge configuration
- **Material-UI**: Theme configured in `src/pages/_app.tsx` with v7 components

## Data Persistence

- **localStorage**: CSV data is automatically saved to browser localStorage
- **State Management**: Uses React hooks with automatic parsing and error handling
- **File Management**: Supports drag-and-drop file uploads with file name tracking

## Testing Notes

- No formal test suite configured
- Manual testing via `npm run dev` recommended
- Use CLI tool `npx ts-node --esm ./src/analyze.ts` for data validation
- Check browser console for any runtime errors
- CSV upload functionality can be tested with sample CSV files

## Common Tasks

- **Add new transaction data**: Upload new CSV via web interface or modify `src/data/data.ts`
- **Modify analysis logic**: Edit `src/data/InvestmentAnalyzer.ts`
- **Add new chart**: Create component in `src/components/` and add to dashboard tabs
- **Style changes**: Use Tailwind classes or MUI theme customization
- **Data validation**: Use the CLI tool for comprehensive data analysis and validation