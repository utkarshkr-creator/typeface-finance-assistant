import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import axios from "axios";
import { authStore } from "../auth/authStore"; // Import your auth store

export const PDFUpload = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      // Get token from authStore (based on your login code pattern)
      const token = authStore.getToken(); // or however you access the token

      if (!token) {
        throw new Error("Not authenticated");
      }

      const response = await axios.post(
        "http://localhost:4000/api/transactions/import",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            // Don't set Content-Type - let browser set it with boundary for multipart/form-data
          },
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
              const percentCompleted = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total
              );
              console.log(`Upload progress: ${percentCompleted}%`);
            }
          },
        }
      );
      return response.data;
    },
    onSuccess: (data) => {
      console.log("Import success:", data);
      queryClient.invalidateQueries({ queryKey: ["transactions"] });

      if (data.imported > 0) {
        toast.success(`Successfully imported ${data.imported} transactions`);
      } else if (data.skipped > 0) {
        toast.error(
          `All ${data.skipped} transactions were skipped (duplicates)`
        );
      } else {
        toast.error("No transactions were imported. Check the file format.");
      }

      setFile(null);
      const fileInput = document.getElementById(
        "pdf-upload"
      ) as HTMLInputElement;
      if (fileInput) fileInput.value = "";
    },
    onError: (error: any) => {
      console.error("Upload error:", error);

      // Handle specific error cases
      if (error.message === "Not authenticated") {
        toast.error("Please log in to upload files");
        // Optionally redirect to login
        // navigate('/login');
      } else if (error.response?.status === 401) {
        toast.error("Session expired. Please log in again.");
        authStore.clearAuth();
        // Redirect to login
      } else {
        const message =
          error.response?.data?.error || "Failed to import transactions";
        toast.error(message);
      }
    },
    onSettled: () => {
      setIsUploading(false);
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];

    if (selectedFile) {
      // More robust file type checking
      const validTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/jpg",
      ];
      const fileExtension = selectedFile.name.split(".").pop()?.toLowerCase();
      const validExtensions = ["pdf", "jpg", "jpeg", "png"];

      if (
        validTypes.includes(selectedFile.type) ||
        (fileExtension && validExtensions.includes(fileExtension))
      ) {
        // Check file size (10MB limit)
        if (selectedFile.size > 10 * 1024 * 1024) {
          toast.error("File size must be less than 10MB");
          e.target.value = "";
          return;
        }
        setFile(selectedFile);
      } else {
        toast.error("Please select a PDF or image file (JPG, PNG)");
        e.target.value = "";
      }
    }
  };

  const handleUpload = () => {
    if (!file) {
      toast.error("Please select a file first");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    // Log for debugging
    console.log("Uploading file:", {
      name: file.name,
      type: file.type,
      size: file.size,
    });

    uploadMutation.mutate(formData);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-4">Import Transactions</h3>
      <div className="space-y-4">
        <div>
          <label
            htmlFor="pdf-upload"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Upload bank statement or receipt
          </label>
          <input
            id="pdf-upload"
            type="file"
            accept=".pdf,application/pdf,image/jpeg,image/jpg,image/png"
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
              <p className="text-xs text-gray-500">
                {(file.size / 1024).toFixed(2)} KB - {file.type}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setFile(null);
                  const fileInput = document.getElementById(
                    "pdf-upload"
                  ) as HTMLInputElement;
                  if (fileInput) fileInput.value = "";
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
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Importing...
                  </span>
                ) : (
                  "Import"
                )}
              </button>
            </div>
          </div>
        )}

        {uploadMutation.isPending && (
          <div className="text-sm text-indigo-600">
            Processing your file... This may take longer for scanned documents.
          </div>
        )}

        <div className="text-xs text-gray-500 space-y-1">
          <p className="font-semibold">Supported formats:</p>
          <p>
            • <strong>Bank Statements:</strong> PDF with transaction tables
          </p>
          <p>
            • <strong>Receipts:</strong> PDF, JPG, PNG (scanned or photos)
          </p>
          <p>
            • <strong>OCR Support:</strong> Automatically extracts text from
            images
          </p>
          <p>• Maximum file size: 10MB</p>
        </div>
      </div>
    </div>
  );
};
