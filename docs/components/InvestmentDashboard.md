# InvestmentDashboard Component Documentation

## Overview
The `InvestmentDashboard` is the main container component that orchestrates the entire investment tracking application. It provides a tabbed interface for navigating between different views of portfolio analytics.

## Props
```typescript
interface InvestmentDashboardProps {
  transactions: ParsedTransaction[];
}
```

## Architecture

### Component Structure
```
InvestmentDashboard
├── CsvUpload (File upload interface)
├── Tab Navigation (Material-UI Tabs)
│   ├── Portfolio Summary
│   ├── Performance Charts
│   ├── Open Positions
│   └── Transaction History
└── Responsive Grid Layout
```

## Tab Components

### 1. Portfolio Summary
**Component**: `PortfolioSummary`
**Purpose**: High-level metrics overview
**Key Metrics**:
- Total profit/loss across all investments
- Current open positions value
- Overall portfolio performance

### 2. Performance Charts
**Component**: `PerformanceCharts`
**Features**:
- Top performers bar chart
- Worst performers bar chart
- Asset allocation pie chart
- Daily benefits tracking

### 3. Open Positions
**Component**: `OpenPositions`
**Purpose**: Current holdings analysis
**Displays**:
- Active investments with profit/loss
- Real-time position values
- Performance percentages

### 4. Transaction History
**Component**: `SymbolTransactionHistory`
**Features**:
- Symbol-specific transaction filtering
- Running balance calculations
- Profit/loss summaries per symbol

## Responsive Design

### Breakpoint Behavior
- **Mobile** (<768px): Single column layout, tab navigation with icons
- **Tablet** (768px-1024px): Two-column grid for charts
- **Desktop** (>1024px): Multi-column layouts with optimal spacing

### Grid System
```typescript
// Responsive grid configuration
<Grid container spacing={3}>
  <Grid item xs={12} md={6} lg={4}>
    // Component adapts to screen size
  </Grid>
</Grid>
```

## State Management

### Local State
- **Active Tab**: Controlled by Material-UI Tabs
- **Data Loading**: Managed by parent components
- **Error States**: Propagated from CSV parsing

### Props Flow
```
App
├── useCsvData (hook)
│   ├── csvData (string)
│   ├── transactions (ParsedTransaction[])
│   ├── isLoading (boolean)
│   └── error (string | null)
└── InvestmentDashboard
    └── Receives processed transactions
```

## Styling

### Theme Integration
- **Material-UI Theme**: Custom theme configuration
- **TailwindCSS**: Utility classes for spacing and layout
- **Responsive Spacing**: Dynamic padding/margin based on screen size

### Color Scheme
- **Primary**: Blue (#1976d2)
- **Secondary**: Green (#4caf50) for profits
- **Error**: Red (#f44336) for losses
- **Neutral**: Gray (#9e9e9e) for neutral elements

## Usage Example

### Basic Implementation
```typescript
import InvestmentDashboard from '@/components/InvestmentDashboard';
import { useCsvData } from '@/hooks/useCsvData';

function App() {
  const { transactions, isLoading, error } = useCsvData();

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="min-h-screen bg-gray-50">
      <InvestmentDashboard transactions={transactions} />
    </div>
  );
}
```

### Advanced Usage
```typescript
// With custom styling
<ThemeProvider theme={customTheme}>
  <CssBaseline />
  <InvestmentDashboard 
    transactions={transactions}
    className="custom-dashboard"
  />
</ThemeProvider>
```

## Performance Optimizations

### Memoization
- **Transaction Processing**: Memoized analysis results
- **Chart Data**: Cached chart configurations
- **Component Re-renders**: Optimized with React.memo where appropriate

### Lazy Loading
- **Chart Components**: Could be implemented for large datasets
- **Heavy Calculations**: Deferred to web workers for large transaction volumes

## Accessibility

### ARIA Labels
- **Tab Navigation**: Proper ARIA attributes for screen readers
- **Chart Descriptions**: Alt text for visual elements
- **Interactive Elements**: Keyboard navigation support

### Color Contrast
- **WCAG 2.1 AA**: All color combinations meet accessibility standards
- **High Contrast Mode**: Support for Windows high contrast settings

## Testing

### Unit Tests
- **Component Rendering**: Verify all tabs render correctly
- **Props Validation**: Ensure proper prop type handling
- **Responsive Behavior**: Test breakpoint transitions

### Integration Tests
- **Tab Navigation**: Verify tab switching functionality
- **Data Flow**: Test data propagation through components
- **Error Handling**: Verify graceful error states

## Extension Points

### Adding New Tabs
```typescript
// Example: Adding a new tab
const newTab = {
  label: 'Tax Report',
  component: <TaxReport transactions={transactions} />
};
```

### Custom Components
- **Chart Types**: Easy to add new Recharts visualizations
- **Metrics**: Simple to extend with additional calculations
- **Filters**: Add new filtering options for transactions

## Error Handling

### Graceful Degradation
- **Empty Data**: Shows appropriate empty states
- **Invalid Data**: Displays user-friendly error messages
- **Network Issues**: Handles offline scenarios with localStorage

### Error Boundaries
- **Component Level**: Could wrap chart components with error boundaries
- **App Level**: Global error handler for unexpected issues

## Future Enhancements

### Potential Features
- **Real-time Updates**: WebSocket integration for live data
- **Export Functionality**: PDF reports and CSV exports
- **Advanced Filtering**: Date ranges, symbol search
- **Comparison Mode**: Compare multiple portfolios

### Technical Improvements
- **Code Splitting**: Lazy load heavy chart libraries
- **Caching Strategy**: Implement intelligent data caching
- **Performance Monitoring**: Add analytics and performance tracking