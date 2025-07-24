# Investment Tracker User Guide

## Getting Started

### Quick Start
1. **Launch the Application**: Open [http://localhost:3000](http://localhost:3000) after running `npm run dev`
2. **Upload Data**: Click "Upload CSV" and select your investment transaction file
3. **View Analytics**: Navigate through tabs to see your portfolio performance

### Application Overview
The Investment Tracker is a Next.js application that analyzes your investment transactions to provide:
- 📊 Portfolio performance metrics
- 📈 Visual charts and analytics  
- 📋 Transaction history
- 💰 Profit/loss calculations
- 🎯 Open positions tracking

## Step-by-Step Usage

### 1. Data Preparation

#### Required CSV Format
Your CSV file must have these columns:
- **Date**: YYYY-MM-DD format (e.g., 2024-01-15)
- **Symbol**: Stock ticker (e.g., AAPL, GOOGL)
- **Type**: Buy, Sell, Dividend, or Interest
- **Amount**: Positive for income, negative for purchases

#### Sample CSV Content
```csv
Date,Symbol,Type,Amount
2024-01-15,AAPL,Buy,-1000.00
2024-02-01,AAPL,Dividend,25.00
2024-03-15,AAPL,Sell,1200.00
2024-01-20,GOOGL,Buy,-2500.00
2024-02-20,GOOGL,Sell,2800.00
```

#### Creating Your CSV
**Option 1: From Broker**
- Fidelity: Export → Download CSV → Map columns
- Charles Schwab: Export → Download → Usually matches format
- Robinhood: Account → Statements → Export

**Option 2: Manual Creation**
- Use Excel/Google Sheets with the exact column headers
- Save as CSV (UTF-8 encoding)
- Ensure proper date format and amount signs

### 2. Uploading Data

#### Upload Process
1. **Click "Upload CSV"** button on the dashboard
2. **Select Your File** - Choose your prepared CSV file
3. **Automatic Processing** - The app will parse and analyze your data
4. **Review Results** - Check for any parsing errors

#### Troubleshooting Upload Issues

| Issue | Solution |
|-------|----------|
| "No valid transactions" | Ensure CSV has Date, Symbol, Type, Amount columns |
| "Invalid date format" | Convert dates to YYYY-MM-DD format |
| "Failed to parse amount" | Remove currency symbols, check decimal separators |

### 3. Understanding Your Dashboard

#### Navigation Overview
The dashboard has 4 main tabs:

##### 📊 Portfolio Summary
- **Total Profit/Loss**: Overall performance across all investments
- **Current Value**: Total value of open positions
- **Performance Metrics**: Key statistics and trends

##### 📈 Performance Charts
- **Top Performers**: Best-performing investments by percentage return
- **Worst Performers**: Underperforming investments to monitor
- **Asset Allocation**: Pie chart showing portfolio distribution
- **Daily Benefits**: Timeline of daily portfolio changes

##### 💼 Open Positions
- **Current Holdings**: Investments you still own
- **Profit/Loss per Position**: Realized and unrealized gains
- **Investment Amount**: Total invested in each position

##### 📋 Transaction History
- **Symbol Filter**: View transactions for specific investments
- **Running Balance**: Account balance after each transaction
- **Profit/Loss Summary**: Per-symbol performance analysis

### 4. Reading Your Analytics

#### Understanding Profit/Loss Calculations
- **Total Profit/Loss**: Sum of all returns minus all investments
- **Per Symbol**: Individual investment performance
- **Return Ratio**: (Profit ÷ Investment) × 100

#### Chart Interpretation
- **Bar Charts**: Compare performance across investments
- **Pie Chart**: Visualize portfolio allocation
- **Line Chart**: Track portfolio value over time

### 5. Managing Your Data

#### Data Persistence
- **Automatic Saving**: Data is saved to browser localStorage
- **Session Continuity**: Close and reopen browser to continue where you left off
- **Clear Data**: Use "Clear Data" button to start fresh

#### Updating Data
1. **Prepare New CSV**: Add new transactions to your existing format
2. **Upload Again**: The app will merge with existing data
3. **Review Changes**: Check updated analytics

#### Exporting Results
While the app doesn't directly export, you can:
- **Screenshots**: Take screenshots of charts and summaries
- **Manual Reports**: Use data to create your own reports

## Advanced Features

### Custom Date Ranges
- **Daily View**: Track daily portfolio changes
- **Weekly View**: Weekly performance summaries
- **Monthly View**: Monthly trends and patterns

### Performance Tracking
- **Real-time Updates**: Data updates immediately after CSV upload
- **Historical Analysis**: View performance across different time periods
- **Comparison Ready**: Data structured for year-over-year comparisons

## Common Use Cases

### Monthly Portfolio Review
1. **Export monthly transactions** from your broker
2. **Upload to app** for instant analysis
3. **Review performance charts** to identify trends
4. **Check open positions** for rebalancing decisions

### Tax Preparation
1. **Gather annual transaction data** from all brokers
2. **Upload consolidated CSV** to app
3. **Review profit/loss summaries** for tax reporting
4. **Export transaction history** for your records

### Investment Analysis
1. **Upload historical data** (multiple years)
2. **Analyze long-term trends** with performance charts
3. **Identify best/worst performers** for strategy adjustment
4. **Track asset allocation** changes over time

## Troubleshooting

### Common Issues

#### Data Not Loading
- **Check CSV format** against requirements
- **Verify file encoding** (UTF-8 recommended)
- **Try sample data** to test functionality

#### Incorrect Calculations
- **Check transaction signs** (Buy = negative, Sell/Dividends = positive)
- **Verify dates** are in correct format
- **Review symbol consistency** (use same ticker symbols)

#### Performance Issues
- **Large datasets**: Consider splitting into smaller files
- **Browser cache**: Clear cache if experiencing issues
- **File size**: CSV files under 10MB work best

### Getting Help

#### Debug Steps
1. **Check browser console** for error messages
2. **Test with sample data** to isolate issues
3. **Verify CSV format** using validation tools

#### Support Resources
- **Documentation**: Check `/docs` folder for technical details
- **CSV Format Guide**: See `docs/data/CSV-Format.md`
- **API Documentation**: See `docs/api/` for technical details

## Best Practices

### Data Management
- **Regular Updates**: Upload new transactions monthly
- **Backup Originals**: Keep original broker CSV files
- **Consistent Naming**: Use standard ticker symbols
- **Date Accuracy**: Ensure transaction dates are correct

### Analysis Tips
- **Start Small**: Test with a few transactions first
- **Regular Reviews**: Analyze performance monthly or quarterly
- **Diversify Tracking**: Include all investment types (stocks, bonds, ETFs)
- **Long-term View**: Focus on trends rather than daily fluctuations

## Security & Privacy

### Data Security
- **Local Processing**: All data processing happens in your browser
- **No Server Storage**: Data is never sent to external servers
- **Browser Storage**: Uses localStorage for persistence
- **Clear Data**: Use "Clear Data" to remove all stored information

### Privacy
- **No Analytics**: No tracking or analytics collection
- **Local Only**: Your investment data stays on your device
- **No Cloud Sync**: Data is not synchronized across devices

## Next Steps

### Getting Started
1. **Prepare your CSV** using the format guide
2. **Launch the application** at http://localhost:3000
3. **Upload your data** and explore the analytics
4. **Review documentation** for advanced features

### Customization
- **Styling**: Modify Tailwind classes for custom appearance
- **Charts**: Add new chart types in the components
- **Calculations**: Extend InvestmentAnalyzer for custom metrics
- **Export**: Implement additional export functionality

### Regular Workflow
1. **Monthly**: Export new transactions from broker
2. **Upload**: Add new data to existing dataset
3. **Analyze**: Review performance and trends
4. **Plan**: Use insights for investment decisions