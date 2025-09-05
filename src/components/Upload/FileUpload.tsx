import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Upload, AlertCircle, Database, BarChart3, FileSpreadsheet } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { apiService } from '../../services/api';
import toast from 'react-hot-toast';
import { useUserContext } from '../../context/UserContext';
import { logger } from '../../utils/logger';

const FileUpload: React.FC = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const { addUploadedFile, setCurrentFile } = useAppStore();
  const { setFileId, setCurrentStep, completeStep } = useUserContext();
  const navigate = useNavigate();

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setIsUploading(true);
    setUploadError(null);

    try {
      // Optional health check: if it fails, continue and let upload determine availability
      try {
        await apiService.healthCheck();
      } catch (error) {
        logger.warn('Health check failed, attempting upload anyway');
      }

      const response = await apiService.uploadFile(file);
      
      if (response.success) {
        const uploadedFile = {
          file_id: response.file_id,
          filename: response.filename,
          file_size: response.file_size,
          file_size_bytes: response.file_size_bytes,
          rows_count: response.rows_count,
          columns_count: response.columns_count,
          columns: response.columns,
          upload_time: response.timestamp || new Date().toISOString()
        };

        addUploadedFile(uploadedFile);
        setCurrentFile(uploadedFile);
        setFileId(uploadedFile.file_id);
        setCurrentStep('analysis');
        completeStep('upload');
        toast.success('🎉 File uploaded successfully! Preparing your analysis...');
        
        // Navigate to analysis page after successful upload
        setTimeout(() => {
          navigate('/analysis');
        }, 1200);
      } else {
        throw new Error(response.message || 'Upload failed');
      }
    } catch (error) {
      logger.error('File upload failed', error);
      const errorMessage = error instanceof Error ? error.message : 'Upload failed. Please try again.';
      setUploadError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsUploading(false);
    }
  }, [addUploadedFile, setCurrentFile, setFileId, setCurrentStep, completeStep, navigate]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/json': ['.json'],
      'application/pdf': ['.pdf']
    },
    multiple: false,
    maxSize: 50 * 1024 * 1024, // 50MB
    onDragEnter: () => {
      setUploadError(null);
    },
    onDragLeave: () => {},
    onDragOver: () => {}
  });

  const handleRetry = () => {
    setUploadError(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-6">
      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Data Upload Center</h1>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto leading-relaxed">
          Securely upload your business datasets for comprehensive AI-powered analysis. Supports CSV, Excel, JSON, and PDF formats with enterprise-grade processing.
        </p>
      </motion.div>

      {/* Main Upload Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white border border-gray-200 rounded-2xl p-8 shadow-lg"
      >

        {/* Error Display */}
        {uploadError && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 text-left">
                <AlertCircle className="w-5 h-5 text-gray-700" />
                <span className="text-gray-800 text-sm font-medium">{uploadError}</span>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleRetry}
                className="px-4 py-2 text-sm bg-white text-gray-700 hover:bg-gray-50 rounded-lg transition-colors border border-gray-300 font-medium"
              >
                Try again
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Upload Area */}
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-16 transition-all duration-300 cursor-pointer ${
            isDragActive
              ? 'border-gray-400 bg-gray-50'
              : isDragReject
              ? 'border-gray-600 bg-gray-100'
              : uploadError
              ? 'border-gray-600 bg-gray-100'
              : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
          }`}
        >
          <input {...getInputProps()} type="file" />
          
          <motion.div
            animate={{ scale: isDragActive ? 1.02 : 1 }}
            className="flex flex-col items-center space-y-6"
          >
            {isUploading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="w-16 h-16 border-4 border-gray-200 border-t-gray-800 rounded-full"
              />
            ) : (
              <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center border border-gray-200">
                <Upload className="w-8 h-8 text-gray-600" />
              </div>
            )}
            
            <div className="text-center">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {isUploading 
                  ? 'Uploading...' 
                  : isDragActive 
                  ? 'Drop to upload' 
                  : 'Choose file or drag and drop'}
              </h3>
              <p className="text-gray-600 text-base">
                {isUploading ? 'Processing your data...' : 'CSV, Excel, JSON, PDF up to 50MB'}
              </p>
            </div>

            {isDragReject && (
              <div className="flex items-center space-x-2 text-gray-700 text-sm font-medium">
                <AlertCircle className="w-4 h-4" />
                <span>File type not supported</span>
              </div>
            )}

            {!isUploading && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-6 py-3 bg-gray-900 hover:bg-gray-800 text-white text-sm font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                type="button"
              >
                Browse files
              </motion.button>
            )}
          </motion.div>
        </div>
      </motion.div>

      {/* Features Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid md:grid-cols-3 gap-6"
      >
        <div className="bg-white border border-gray-200 rounded-xl p-6 text-center shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-gray-100 border border-gray-200 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <FileSpreadsheet className="w-6 h-6 text-gray-700" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Multiple formats</h3>
          <p className="text-gray-600 text-sm leading-relaxed">
            Support for CSV, Excel, JSON, and PDF files
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6 text-center shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-gray-100 border border-gray-200 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <BarChart3 className="w-6 h-6 text-gray-700" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Smart analysis</h3>
          <p className="text-gray-600 text-sm leading-relaxed">
            AI-powered insights and visualizations
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6 text-center shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-gray-100 border border-gray-200 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <Database className="w-6 h-6 text-gray-700" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Secure & private</h3>
          <p className="text-gray-600 text-sm leading-relaxed">
            Your data is encrypted and never shared
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default FileUpload; 