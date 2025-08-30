import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import axios from 'axios';
import { authStore } from '../auth/authStore';

export const PDFUpload = () => {
  const [file, setFile] = useState<File | null>(null);
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const token = authStore.getToken();
      const userId = authStore.getUserId();
      
      const response = await axios({
        method: 'POST',
        url: 'http://localhost:4000/api/transactions/import',
        data: formData,
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        params: {
          userId: userId 
        }
      });
      
      return response.data;
    },
    onSuccess: (data) => {
      console.log('Import success:', data);
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      toast.success(`Successfully imported ${data.imported || data.count || 0} transactions`);
      setFile(null);
      // Reset file input
      const fileInput = document.getElementById('pdf-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    },
    onError: (error: any) => {
      console.error('Upload error:', error);
      const message = error.response?.data?.error || error.response?.data?.message || 'Failed to import transactions';
      toast.error(message);
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    console.log('File selected:', selectedFile);
    
    if (selectedFile) {
      if (selectedFile.type === 'application/pdf') {
        setFile(selectedFile);
      } else {
        toast.error('Please select a PDF file');
        e.target.value = ''; // Reset input
      }
    }
  };

  const handleUpload = () => {
    if (!file) {
      toast.error('Please select a file first');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    
    // Debug log
    console.log('Uploading file:', {
      name: file.name,
      size: file.size,
      type: file.type,
    });

    uploadMutation.mutate(formData);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-4">Import Transactions from PDF</h3>
      <div className="space-y-4">
        <div>
          <label htmlFor="pdf-upload" className="block text-sm font-medium text-gray-700 mb-2">
            Upload bank statement PDF
          </label>
          <input
            id="pdf-upload"
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            disabled={uploadMutation.isPending}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-semibold
              file:bg-indigo-50 file:text-indigo-700
              hover:file:bg-indigo-100
              disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>
        
        {file && (
          <div className="flex items-center justify-between bg-gray-50 p-3 rounded">
            <div>
              <p className="text-sm font-medium text-gray-900">{file.name}</p>
              <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(2)} KB</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setFile(null);
                  const fileInput = document.getElementById('pdf-upload') as HTMLInputElement;
                  if (fileInput) fileInput.value = '';
                }}
                className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
              >
                Clear
              </button>
              <button
                onClick={handleUpload}
                disabled={uploadMutation.isPending}
                className="px-4 py-2 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {uploadMutation.isPending ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Importing...
                  </span>
                ) : (
                  'Import'
                )}
              </button>
            </div>
          </div>
        )}

        {uploadMutation.isPending && (
          <div className="text-sm text-indigo-600">
            Processing your PDF file...
          </div>
        )}

        <div className="text-xs text-gray-500 space-y-1">
          <p>• Supported formats: PDF with tabular transaction data</p>
          <p>• The PDF should contain columns like Date, Description, Amount</p>
          <p>• Maximum file size: 10MB</p>
          <p>• Duplicate transactions will be skipped automatically</p>
        </div>
      </div>
    </div>
  );
};