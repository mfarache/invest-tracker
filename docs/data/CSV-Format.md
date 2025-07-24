# CSV Data Format Documentation

## Overview
This document describes the CSV format required for importing investment transaction data into the investment tracking application.

## File Format
- **Encoding**: UTF-8
- **Delimiter**: Comma (`,`)  
- **Line Endings**: Unix (LF) or Windows (CRLF)
- **Header Row**: Required

## Column Structure

### Required Columns
| Column | Index | Description | Example |
|--------|--------|-------------|---------|
| **Date** | 0 | Transaction date in YYYY-MM-DD format | `2024-01-15` |
| **Symbol** | 1 | Investment identifier (ticker symbol) | `AAPL`, `GOOGL`, `BTC` |
| **Type** | 2 | Transaction type | `Buy`, `Sell`, `Dividend`, `Interest` |
| **Amount** | 3 | Transaction amount (see format rules below) | `-1000.50`, `1200.00`, `25.75` |

## Data Format Rules

### Date Format
- **Format**: `YYYY-MM-DD`
- **Valid Examples**: `2024-01-15`, `2023-12-31`
- **Invalid Examples**: `01/15/2024`, `15-01-2024`

### Transaction Types
| Type | Description | Amount Sign |
|------|-------------|-------------|
| **Buy** | Purchase investment | Negative (-) |
| **Sell** | Sell investment | Positive (+) |
| **Dividend** | Dividend payment received | Positive (+) |
| **Interest** | Interest payment received | Positive (+) |

### Amount Format
The application supports both US and European number formats:

#### US Format (Default)
- **Decimal Separator**: Period (`.`)
- **Thousands Separator**: Comma (`,`)
- **Examples**: `-1000.50`, `2500.00`, `150000.75`

#### European Format (Auto-detected)
- **Decimal Separator**: Comma (`,`)  
- **Thousands Separator**: Period (`.`) or none
- **Examples**: `-1000,50`, `2.500,00`, `150.000,75`
- **Detection**: Automatically detected when comma appears in amount

## Sample CSV Files

### Basic Example
```csv
Date,Symbol,Type,Amount
2024-01-15,AAPL,Buy,-1000.00
2024-02-01,AAPL,Dividend,25.50
2024-03-15,AAPL,Sell,1200.00
2024-01-20,GOOGL,Buy,-2500.00
2024-02-20,GOOGL,Dividend,15.75
```

### European Format Example
```csv
Date,Symbol,Type,Amount
2024-01-15,AAPL,Buy,"-1.000,50"
2024-02-01,AAPL,Dividend,"25,50"
2024-03-15,AAPL,Sell,"1.200,00"
```

### Complex Portfolio Example
```csv
Date,Symbol,Type,Amount
2024-01-01,AAPL,Buy,-5000.00
2024-01-15,GOOGL,Buy,-3000.00
2024-02-01,AAPL,Dividend,45.00
2024-02-15,MSFT,Buy,-2000.00
2024-03-01,GOOGL,Dividend,22.50
2024-03-15,AAPL,Sell,2800.00
2024-04-01,TSLA,Buy,-4000.00
2024-04-15,AAPL,Dividend,25.00
2024-05-01,MSFT,Dividend,15.00
```

## Special Cases

### Quoted Values
Values containing commas must be wrapped in double quotes:
```csv
Date,Symbol,Type,Amount
2024-01-15,AAPL,Buy,"-1,000.50"
2024-02-01,GOOGL,Buy,"-2,500.75"
```

### Negative Values
All Buy transactions should have negative amounts:
```csv
Date,Symbol,Type,Amount
2024-01-15,AAPL,Buy,-1000.00  ✅ Correct
2024-01-15,AAPL,Buy,1000.00   ❌ Incorrect (missing negative sign)
```

## Validation Rules

### Required Fields
- ✅ Date must be valid and in YYYY-MM-DD format
- ✅ Symbol must be non-empty string
- ✅ Type must be one of: Buy, Sell, Dividend, Interest
- ✅ Amount must be valid number (positive or negative)

### Data Consistency
- **Realistic Values**: Amounts should be reasonable for the investment type
- **Chronological Order**: Dates should generally follow investment timeline
- **Symbol Consistency**: Use consistent symbols (e.g., always use "AAPL" not "Apple" or "AAPL.O")

## Common Errors & Solutions

### Error: "No valid transactions found"
**Cause**: CSV format doesn't match expected structure
**Solution**: Ensure your CSV has exactly 4 columns: Date, Symbol, Type, Amount

### Error: "Invalid date format"
**Cause**: Date not in YYYY-MM-DD format
**Solution**: Convert dates to YYYY-MM-DD format before import

### Error: "Failed to parse amount"
**Cause**: Amount contains invalid characters or format
**Solution**: Remove currency symbols, ensure proper decimal separators

## Data Preparation Tools

### Excel/Google Sheets
1. Format dates as YYYY-MM-DD
2. Ensure transaction types are exactly: Buy, Sell, Dividend, Interest
3. Remove any currency symbols ($, €, £)
4. Save as CSV (UTF-8 encoding)

### Python Script for Data Conversion
```python
import pandas as pd
import datetime

def prepare_investment_csv(input_file, output_file):
    # Read input data
    df = pd.read_csv(input_file)
    
    # Ensure correct column names
    df.columns = ['Date', 'Symbol', 'Type', 'Amount']
    
    # Format dates
    df['Date'] = pd.to_datetime(df['Date']).dt.strftime('%Y-%m-%d')
    
    # Ensure correct transaction types
    df['Type'] = df['Type'].str.title()
    
    # Save as CSV
    df.to_csv(output_file, index=False)

# Usage
prepare_investment_csv('raw_data.csv', 'investments.csv')
```

## Sample Generator

### Quick Test Data
```csv
Date,Symbol,Type,Amount
2024-01-01,AAPL,Buy,-1000
2024-01-15,AAPL,Buy,-1500
2024-02-01,AAPL,Dividend,25
2024-02-15,AAPL,Sell,2800
2024-01-05,GOOGL,Buy,-2000
2024-03-01,GOOGL,Sell,2200
2024-01-10,MSFT,Buy,-3000
2024-02-10,MSFT,Dividend,15
2024-03-10,MSFT,Sell,3150
```

## Exporting from Brokers

### Common Broker Formats
Most brokers can export transaction data in compatible CSV format:

#### Fidelity
- Export: "Download to CSV"
- Required columns: Trade Date, Symbol, Action, Amount
- Map: Trade Date → Date, Action → Type

#### Charles Schwab
- Export: "Export to CSV"
- Required columns: Date, Symbol, Type, Amount
- Usually matches format directly

#### Robinhood
- Export: "Account > Statements > Export"
- May need column mapping based on export format

#### Vanguard
- Export: "Transaction History > Download"
- Ensure amounts have correct signs for buy/sell

## Troubleshooting Import Issues

### Steps to Debug CSV Issues
1. **Open in Text Editor**: Verify raw CSV structure
2. **Check Column Count**: Ensure exactly 4 columns
3. **Validate Dates**: Confirm YYYY-MM-DD format
4. **Verify Amounts**: Check for proper decimal separators
5. **Test with Sample**: Try provided sample data first

### Validation Script
```python
import csv
from datetime import datetime

def validate_csv(file_path):
    issues = []
    
    with open(file_path, 'r', encoding='utf-8') as file:
        reader = csv.DictReader(file)
        for i, row in enumerate(reader, start=2):
            # Validate date
            try:
                datetime.strptime(row['Date'], '%Y-%m-%d')
            except ValueError:
                issues.append(f"Row {i}: Invalid date format")
            
            # Validate amount
            try:
                float(row['Amount'])
            except ValueError:
                issues.append(f"Row {i}: Invalid amount format")
    
    return issues

# Usage
problems = validate_csv('your_data.csv')
if problems:
    for problem in problems:
        print(problem)
else:
    print("CSV format is valid!")
```

## Best Practices

### Data Quality
- **Consistent Symbols**: Always use official ticker symbols
- **Regular Updates**: Import transactions regularly for accurate analysis
- **Backup Data**: Keep original CSV files as backup
- **Validation**: Always test with sample data before importing large datasets

### Organization Tips
- **File Naming**: Use descriptive names like `investments_2024.csv`
- **Date Ranges**: Keep separate files for different time periods
- **Symbol Groups**: Consider separate files for different asset classes
- **Version Control**: Keep historical versions of your data