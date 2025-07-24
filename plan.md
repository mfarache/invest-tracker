# Investment Tracker Dashboard Plan

This document outlines the React components we'll build for the Investment Tracker Dashboard. Each component will visualize different aspects of the investment data to provide a comprehensive overview of the portfolio.

## Dashboard Structure

The dashboard will be built with a modular approach, with each component focusing on a specific aspect of the investment data. All components will be placed under `components/investtracker/`.

## Components

### 1. PortfolioSummaryCard

**Purpose**: Display key portfolio metrics at a glance.

**Data Source**: `dashboardData.portfolioSummary`

**Features**:
- Total invested amount
- Total returns
- Total remaining investment
- Number of open positions
- Overall portfolio performance percentage
- Visual indicators for positive/negative performance

**Filtering**: None (summary data)

---

### 2. AssetAllocationPieChart

**Purpose**: Visualize how investments are distributed across different assets.

**Data Source**: `dashboardData.assetAllocation`

**Features**:
- Interactive pie chart showing percentage allocation by symbol
- Hover details showing exact amounts
- Legend with symbol names
- Option to view by invested amount or remaining investment

**Filtering**:
- Filter by open/closed positions
- Minimum percentage threshold to combine small positions into "Other"

---

### 3. MonthlyPerformanceLineChart

**Purpose**: Track portfolio performance over time.

**Data Source**: `dashboardData.monthlyData`

**Features**:
- Line chart showing net performance by month
- Multiple series for buys, sells, and dividends
- Ability to toggle different series on/off
- Tooltips showing detailed values for each month

**Filtering**:
- Date range selection
- Transaction type selection (buys, sells, dividends)

---

### 4. TopPerformersBarChart

**Purpose**: Highlight the best performing investments.

**Data Source**: `dashboardData.positions` (closed positions)

**Features**:
- Horizontal bar chart showing top performers by profit/revenue percentage
- Color coding based on performance
- Display of absolute and percentage returns

**Filtering**:
- Number of positions to display (top 5, 10, etc.)
- Filter by time period
- Sort by absolute profit or percentage return

---

### 5. TransactionsTable

**Purpose**: Provide detailed view of individual transactions.

**Data Source**: `dashboardData.transactions`

**Features**:
- Sortable and filterable table of all transactions
- Columns for date, symbol, type, amount
- Pagination for large datasets
- Search functionality

**Filtering**:
- By symbol
- By transaction type
- By date range
- By amount range

---

### 6. CashFlowSankeyDiagram

**Purpose**: Visualize the flow of money through the portfolio.

**Data Source**: `dashboardData.cashFlowByType`

**Features**:
- Sankey diagram showing flows between transaction types
- Interactive nodes and links
- Color coding by transaction type

**Filtering**:
- Time period selection

---

### 7. PositionDetailsCard

**Purpose**: Show detailed information about individual positions.

**Data Source**: `dashboardData.positions`

**Features**:
- Expandable cards for each position
- Details on invested amount, returns, benefit, revenue percentage
- Transaction history for the selected position
- Status indicator (open/closed)

**Filtering**:
- Filter by open/closed status
- Sort by various metrics (invested amount, returns, etc.)

---

### 8. PortfolioTimelineChart

**Purpose**: Show the evolution of portfolio value over time.

**Data Source**: `dashboardData.transactions` (processed to calculate cumulative value)

**Features**:
- Area chart showing portfolio value over time
- Markers for significant transactions
- Ability to zoom in on specific time periods

**Filtering**:
- Date range selection
- Include/exclude specific symbols

---

### 9. TransactionTypePieChart

**Purpose**: Visualize the distribution of transaction types.

**Data Source**: `dashboardData.cashFlowByType`

**Features**:
- Pie chart showing proportion of different transaction types
- Separate charts for inflows and outflows
- Interactive legend

**Filtering**:
- Time period selection
- Include/exclude specific transaction types

---

### 10. InvestmentMetricsGauges

**Purpose**: Provide visual indicators of key investment metrics.

**Data Source**: Various parts of `dashboardData`

**Features**:
- Gauge charts for metrics like:
  - Portfolio diversification score
  - Return on investment
  - Risk level (based on volatility of returns)
  - Investment activity level
- Color-coded indicators (green for good, red for concerning)

**Filtering**: None (summary data)

---

## Dashboard Layout

The dashboard will use a responsive grid layout with:

- PortfolioSummaryCard at the top (full width)
- Two-column layout for charts and tables below
- Mobile-friendly design that stacks components vertically on smaller screens

## Next Steps

1. Set up the basic dashboard container component
2. Implement each component one by one, starting with the summary card
3. Create a data provider/context to pass the dashboard data to all components
4. Implement filtering capabilities for each component
5. Add responsive styling and theme support
6. Implement interactive features (tooltips, drill-downs, etc.)
7. Add animation and transitions for better UX
8. Optimize performance for large datasets

I need a new react component that tracks dayly benefits based on my investments. 
The transactions can be buy or sell 
We already have a csv file with the transactions. 
The first view shows a chart with the daily benefits where the X asis is the day and the Y axis is the benefit. The benefit is calculated only if there is a sell transaction  for that day and the buy transaction was in the same day or the the previous day. 
You need to ignore sell transactions in the same day if you see that the difference between buy and sell is greater than 20%

https://www.youtube.com/watch?v=faDZRDRkdiY

CR30001	N0305354C	YouHodler SA	      Permuta	Polkadot 	000000000070	15.758,87

HOLD 15758 EUR /   UNHOLD 15354 EUR
Casilla 305 Perdida: 404  

DOT 
  SAVING EARN 8.93 EUR
BTC
  SAVING EARN 1.87
  MINER EARN 30.01

Casilla 33: 8.93 1.87 = 10.8 
Casilla 304: 30,01

BTC
  MINER EARN 30.01
  SAVING EARN 1.87
  Casilla 33 

CR30002	B01929306	BINANCE SPAIN S.L.	Permuta	USDT	    000000000032	15.369,18
CR30003	B01929306	BINANCE SPAIN S.L.	Permuta	BTC	      000000000002	7.635,28
CR30004	B01929306	BINANCE SPAIN S.L.	Permuta	DOT	      000000000010	7.624,59

PERMUTAS - 1800 - 1089

