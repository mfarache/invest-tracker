import React, { useCallback, useState } from 'react';
import { Box, Typography, Button, Paper, CircularProgress, Alert } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { useDropzone } from 'react-dropzone';

interface CsvUploadProps {
  onFileUpload: (data: string) => void;
  onError: (error: string) => void;
}

const CsvUpload: React.FC<CsvUploadProps> = ({ onFileUpload, onError }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Validate file type
    if (!file.type.includes('csv') && !file.name.endsWith('.csv')) {
      onError('Please upload a valid CSV file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      onError('File size must be less than 5MB');
      return;
    }

    setIsUploading(true);

    try {
      const text = await file.text();
      if (!text.trim()) {
        onError('File is empty');
        return;
      }

      // Basic CSV validation
      const lines = text.trim().split('\n');
      if (lines.length < 2) {
        onError('CSV must have at least a header row and one data row');
        return;
      }

      // Check for required columns
      const headerRow = lines[0].toLowerCase();
      const headerColumns = headerRow.split(',').map(col => col.trim());
      const requiredColumns = ['date', 'symbol', 'type', 'amount'];
      const missingColumns = requiredColumns.filter(col => !headerColumns.includes(col));
      
      if (missingColumns.length > 0) {
        onError(`Missing required columns: ${missingColumns.join(', ')}`);
        return;
      }

      setUploadedFile(file.name);
      onFileUpload(text);
    } catch (error) {
      onError('Error reading file: ' + (error as Error).message);
    } finally {
      setIsUploading(false);
    }
  }, [onFileUpload, onError]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.csv'],
      'text/plain': ['.csv'],
    },
    multiple: false,
    maxFiles: 1,
    disabled: isUploading,
    noClick: false,
    noKeyboard: false,
  });

  const handleClear = () => {
    setUploadedFile(null);
    localStorage.removeItem('investmentCsvData');
    localStorage.removeItem('investmentFileName');
    window.location.reload();
  };

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" gutterBottom>
        Upload Investment Data
      </Typography>
      
      <Paper
        {...getRootProps()}
        sx={{
          p: 4,
          border: '2px dashed',
          borderColor: isDragActive ? 'primary.main' : 'grey.300',
          backgroundColor: isDragActive ? 'action.hover' : 'background.paper',
          cursor: isUploading ? 'not-allowed' : 'pointer',
          transition: 'all 0.2s',
          '&:hover': {
            borderColor: 'primary.main',
            backgroundColor: 'action.hover',
          },
        }}
      >
        <input {...getInputProps()} />
        
        {isUploading ? (
          <Box sx={{ textAlign: 'center' }}>
            <CircularProgress size={40} sx={{ mb: 2 }} />
            <Typography>Processing your CSV file...</Typography>
          </Box>
        ) : (
          <Box sx={{ textAlign: 'center' }}>
            <CloudUploadIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              {isDragActive ? 'Drop CSV file here' : 'Drag & drop your CSV here'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              or click to browse files
            </Typography>
            <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
              Accepted: CSV files up to 5MB
            </Typography>
          </Box>
        )}
      </Paper>

      {uploadedFile && (
        <Box sx={{ mt: 2 }}>
          <Alert 
            severity="success" 
            action={
              <Button color="inherit" size="small" onClick={handleClear}>
                Clear
              </Button>
            }
          >
            Successfully loaded: {uploadedFile}
          </Alert>
        </Box>
      )}
    </Box>
  );
};

export default CsvUpload;