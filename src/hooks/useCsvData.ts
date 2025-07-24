import { useState, useEffect } from 'react';
import { parseTransactions } from '../data/CsvParser';
import { ParsedTransaction } from '../data/types';

interface UseCsvDataReturn {
  csvData: string;
  transactions: ParsedTransaction[];
  isLoading: boolean;
  error: string | null;
  setCsvData: (data: string) => void;
  setError: (error: string | null) => void;
  clearData: () => void;
}

export const useCsvData = (): UseCsvDataReturn => {
  const [csvData, setCsvData] = useState<string>('');
  const [transactions, setTransactions] = useState<ParsedTransaction[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Load saved data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('investmentCsvData');
    const savedFileName = localStorage.getItem('investmentFileName');
    
    if (savedData && savedFileName) {
      setCsvData(savedData);
    }
  }, []);

  // Parse CSV data when it changes
  useEffect(() => {
    if (!csvData.trim()) {
      setTransactions([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const parsed = parseTransactions(csvData);
      
      if (parsed.length === 0) {
        setError('No valid transactions found in CSV');
      } else {
        setTransactions(parsed);
        // Save to localStorage
        localStorage.setItem('investmentCsvData', csvData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse CSV data');
      setTransactions([]);
    } finally {
      setIsLoading(false);
    }
  }, [csvData]);

  const clearData = () => {
    setCsvData('');
    setTransactions([]);
    setError(null);
    localStorage.removeItem('investmentCsvData');
    localStorage.removeItem('investmentFileName');
  };

  return {
    csvData,
    transactions,
    isLoading,
    error,
    setCsvData,
    setError,
    clearData,
  };
};