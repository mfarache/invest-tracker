import { ParsedTransaction } from "./types";

export const parseTransactions = (csvText: string): ParsedTransaction[] => {
  // Define column indices based on your data structure
  const DATE_INDEX = 0;
  const SYMBOL_INDEX = 1;
  const TYPE_INDEX = 2;
  const AMOUNT_INDEX = 3;

  // Split the CSV text into lines and filter out empty lines
  
  const trimmed = csvText.trim();
  
  const lines = trimmed
    .split("\n")
    .filter((line) => line.trim() !== "");

  const data = lines.slice(1);
   
  
  return data.map((line) => {
    // Parse the line with special handling for quoted values
    console.log(line);
    const values: string[] = [];
    let currentValue = "";
    let insideQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        insideQuotes = !insideQuotes;
      } else if (char === "," && !insideQuotes) {
        values.push(currentValue);
        currentValue = "";
      } else {
        currentValue += char;
      }
    }

    // Add the last value
    values.push(currentValue);

    // Extract values for each field
    const dateStr = values[DATE_INDEX];
    const symbol = values[SYMBOL_INDEX];
    const type = values[TYPE_INDEX];
    let amountStr = values[AMOUNT_INDEX];
    
    // Clean up quoted values
    if (amountStr.startsWith('"') && amountStr.endsWith('"')) {
      amountStr = amountStr.slice(1, -1);
    }

    // Parse amount - handle European number format (commas as decimal separators)
    let amount: number;
    if (amountStr.includes(",")) {
      const parts = amountStr.split(",");
      if (parts.length > 2) {
        // Handle thousands separators: "1,234,56" -> 1234.56
        const integerPart = parts.slice(0, -1).join("");
        const decimalPart = parts[parts.length - 1];
        amount = parseFloat(`${integerPart}.${decimalPart}`);
      } else {
        // Simple case: "123,45" -> 123.45
        amount = parseFloat(amountStr.replace(",", "."));
      }
    } else {
      amount = parseFloat(amountStr);
    }

    // Create and return the parsed transaction
    return {
      date: new Date(dateStr),
      symbol,
      type,
      amount: isNaN(amount) ? 0 : amount, // Fallback to 0 if parsing fails
    };
  });
};
