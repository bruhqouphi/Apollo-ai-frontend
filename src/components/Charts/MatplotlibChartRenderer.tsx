import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Download, RefreshCw, Settings, ZoomIn } from 'lucide-react';

interface MatplotlibChartRendererProps {
  chartData: {
    success: boolean;
    chart_type: string;
    filename: string;
    image_url: string;
    title: string;
    error?: string;
    stats?: any;
    correlation?: number;
    x_column?: string;
    y_column?: string;
    column?: string;
  };
  className?: string;
  onRefresh?: () => void;
  onDownload?: () => void;
  onSettings?: () => void;
}

const MatplotlibChartRenderer: React.FC<MatplotlibChartRendererProps> = ({ 
  chartData, 
  className = "",
  onRefresh,
  onDownload,
  onSettings
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  // Handle chart data validation
  if (!chartData) {
    return (
      <div className={`flex items-center justify-center h-64 bg-gray-50 rounded-lg border border-gray-200 ${className}`}>
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No chart data available</p>
        </div>
      </div>
    );
  }

  // Handle chart generation errors
  if (!chartData.success || chartData.error) {
    return (
      <div className={`flex items-center justify-center h-64 bg-gray-50 rounded-lg border border-gray-200 ${className}`}>
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-gray-900 font-medium mb-2">Chart Generation Failed</p>
          <p className="text-gray-600 text-sm">{chartData.error || 'Unknown error occurred'}</p>
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="mt-4 px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              <RefreshCw className="w-4 h-4 mr-2 inline" />
              Try Again
            </button>
          )}
        </div>
      </div>
    );
  }

  // Handle successful chart rendering
  const baseImageUrl = `http://127.0.0.1:8000${chartData.image_url}`;

  return (
    <div className={`bg-white rounded-lg border border-gray-200 shadow-lg overflow-hidden ${className}`}>
      {/* Chart Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{chartData.title}</h3>
          <p className="text-sm text-gray-600">
            {chartData.chart_type.replace('_', ' ').toUpperCase()} • 
            {chartData.x_column && ` X: ${chartData.x_column}`}
            {chartData.y_column && ` • Y: ${chartData.y_column}`}
            {chartData.column && ` Column: ${chartData.column}`}
          </p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          {onSettings && (
            <button
              onClick={onSettings}
              className="p-2 hover:bg-gray-200 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              title="Chart Settings"
            >
              <Settings className="w-4 h-4 text-gray-600" />
            </button>
          )}
          
          <button
            onClick={() => setIsZoomed(!isZoomed)}
            className="p-2 hover:bg-gray-200 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            title="Zoom Chart"
          >
            <ZoomIn className="w-4 h-4 text-gray-600" />
          </button>
          
          {onDownload && (
            <button
              onClick={onDownload}
              className="p-2 hover:bg-gray-200 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              title="Download Chart"
            >
              <Download className="w-4 h-4 text-gray-600" />
            </button>
          )}
          
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="p-2 hover:bg-gray-200 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              title="Refresh Chart"
            >
              <RefreshCw className="w-4 h-4 text-gray-600" />
            </button>
          )}
        </div>
      </div>

      {/* Chart Image Container */}
      <div className={`relative ${isZoomed ? 'h-auto' : 'h-96'} overflow-hidden`}>
        {/* Loading State */}
        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <RefreshCw className="w-8 h-8 text-gray-400" />
            </motion.div>
            <span className="ml-3 text-gray-600">Loading chart...</span>
          </div>
        )}

        {/* Chart Image */}
        {!imageError && (
          <motion.img
            src={baseImageUrl}
            alt={chartData.title}
            className={`w-full ${isZoomed ? 'h-auto' : 'h-full object-contain'} transition-all duration-300`}
            onLoad={() => setImageLoaded(true)}
            onError={() => {
              setImageError(true);
              setImageLoaded(true);
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: imageLoaded ? 1 : 0 }}
            transition={{ duration: 0.3 }}
          />
        )}

        {/* Image Error State */}
        {imageError && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
              <p className="text-gray-900 font-medium mb-2">Failed to Load Chart</p>
              <p className="text-gray-600 text-sm mb-4">The chart image could not be displayed</p>
              {onRefresh && (
                <button
                  onClick={onRefresh}
                  className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                  <RefreshCw className="w-4 h-4 mr-2 inline" />
                  Retry
                </button>
              )}
            </div>
          </div>
        )}

        {/* Zoom Overlay */}
        {isZoomed && imageLoaded && !imageError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setIsZoomed(false)}
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="relative max-w-7xl max-h-full"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={baseImageUrl}
                alt={chartData.title}
                className="w-full h-full object-contain"
              />
              <button
                onClick={() => setIsZoomed(false)}
                className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors"
              >
                <AlertCircle className="w-6 h-6" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </div>

      {/* Chart Statistics/Metadata */}
      {chartData.stats && (
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Chart Statistics</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            {Object.entries(chartData.stats).map(([key, value]) => (
              <div key={key}>
                <span className="text-gray-600 block">{key.charAt(0).toUpperCase() + key.slice(1)}:</span>
                <span className="text-gray-900 font-medium">
                  {typeof value === 'number' ? value.toFixed(3) : String(value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Correlation Information */}
      {chartData.correlation !== undefined && (
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Correlation Analysis</h4>
          <div className="flex items-center space-x-4">
            <span className="text-gray-600">Correlation Coefficient:</span>
            <span className={`font-medium ${
              Math.abs(chartData.correlation) > 0.7 ? 'text-gray-900' : 
              Math.abs(chartData.correlation) > 0.3 ? 'text-gray-700' : 'text-gray-500'
            }`}>
              {chartData.correlation.toFixed(3)}
            </span>
            <span className="text-sm text-gray-500">
              ({Math.abs(chartData.correlation) > 0.7 ? 'Strong' : 
                Math.abs(chartData.correlation) > 0.3 ? 'Moderate' : 'Weak'} correlation)
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default MatplotlibChartRenderer;
