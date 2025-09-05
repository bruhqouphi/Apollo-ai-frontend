import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Download, RefreshCw, Settings, ZoomIn, ExternalLink, Maximize2 } from 'lucide-react';

import ChartRenderer from './ChartRenderer';

interface SmartChartRendererProps {
  chartData: {
    success: boolean;
    chart_type: string;
    library_used: string;
    mode: 'static' | 'interactive';
    filename?: string;
    static_filename?: string;
    image_url?: string;
    html_url?: string;
    plotly_json?: string;
    title: string;
    error?: string;
    stats?: any;
    correlation?: number;
    x_column?: string;
    y_column?: string;
    column?: string;
    columns?: string[];
    chart_data?: any; // Added for chart.js
    data?: any; // Added for chart.js
    labels?: any; // Added for chart.js
    datasets?: any; // Added for chart.js
    options?: any; // Added for chart.js
  };
  className?: string;
  onRefresh?: () => void;
  onDownload?: () => void;
  onSettings?: () => void;
}

const SmartChartRenderer: React.FC<SmartChartRendererProps> = ({ 
  chartData, 
  className = "",
  onRefresh,
  onDownload,
  onSettings
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [interactiveLoaded, setInteractiveLoaded] = useState(false);

  // Reset loading states when chart data changes
  useEffect(() => {
    setImageLoaded(false);
    setImageError(false);
    setInteractiveLoaded(false);
  }, [chartData]);

  // Handle chart data validation
  if (!chartData) {
    return (
      <div className={`flex items-center justify-center h-64 bg-gray-50 rounded-lg border border-gray-200 ${className}`}>
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-gray-600 mx-auto mb-4" />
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
          <AlertCircle className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-900 font-medium mb-2">Chart Generation Failed</p>
          <p className="text-gray-600 text-sm mb-2">{chartData.error || 'Unknown error occurred'}</p>
          <p className="text-gray-500 text-xs">Library: {chartData.library_used || 'Unknown'}</p>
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

  const baseImageUrl = chartData.image_url ? `http://127.0.0.1:8000${chartData.image_url}` : null;
  const interactiveUrl = chartData.html_url ? `http://127.0.0.1:8000${chartData.html_url}` : null;

  return (
    <div className={`bg-white rounded-lg border border-gray-200 shadow-lg overflow-hidden ${className}`}>
      {/* Chart Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex-1">
          <div className="flex items-center space-x-3">
            <h3 className="text-lg font-semibold text-gray-900">{chartData.title}</h3>
            
            {/* Library Badge */}
            <div className={`px-2 py-1 rounded-full text-xs font-medium ${
              chartData.library_used === 'plotly' ? 'bg-gray-100 text-gray-800' :
              chartData.library_used === 'seaborn' ? 'bg-gray-200 text-gray-800' :
              chartData.library_used === 'matplotlib' ? 'bg-gray-300 text-gray-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {chartData.library_used?.toUpperCase() || 'UNKNOWN'}
            </div>

            {/* Mode Badge */}
            <div className={`px-2 py-1 rounded-full text-xs font-medium ${
              chartData.mode === 'interactive' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
            }`}>
              {chartData.mode?.toUpperCase() || 'STATIC'}
            </div>
          </div>
          
          <p className="text-sm text-gray-600 mt-1">
            {chartData.chart_type.replace('_', ' ').toUpperCase()}
            {chartData.columns && ` • Columns: ${chartData.columns.join(', ')}`}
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
          
          {/* Interactive View Button */}
          {chartData.mode === 'interactive' && interactiveUrl && (
            <button
              onClick={() => window.open(interactiveUrl, '_blank')}
              className="p-2 hover:bg-gray-200 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              title="Open Interactive View"
            >
              <ExternalLink className="w-4 h-4 text-gray-600" />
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

      {/* Chart Content Container */}
      <div className={`relative ${isZoomed ? 'h-auto' : 'h-96'} overflow-hidden bg-white`}>
        
        {/* Chart.js Interactive Charts */}
        {chartData.library_used === 'chartjs' && chartData.chart_data && (
          <div className="w-full h-full p-4">
            <ChartRenderer
              chartData={chartData.chart_data}
              className="h-full"
            />
          </div>
        )}
        
        {/* Interactive Chart (for Plotly) */}
        {chartData.mode === 'interactive' && interactiveUrl && chartData.library_used !== 'chartjs' && (
          <div className="w-full h-full">
            <iframe
              src={interactiveUrl}
              className="w-full h-full border-none"
              title={chartData.title}
              onLoad={() => setInteractiveLoaded(true)}
              style={{ minHeight: '400px' }}
            />
            
            {/* Loading overlay for interactive charts */}
            {!interactiveLoaded && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <RefreshCw className="w-8 h-8 text-gray-400" />
                </motion.div>
                <span className="ml-3 text-gray-600">Loading interactive chart...</span>
              </div>
            )}
          </div>
        )}

        {/* Static Chart Image (for Matplotlib/Seaborn) */}
        {chartData.mode === 'static' && baseImageUrl && chartData.library_used !== 'chartjs' && (
          <div className="w-full h-full">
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
          </div>
        )}

        {/* Zoom Overlay */}
        {isZoomed && imageLoaded && !imageError && baseImageUrl && (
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
                <Maximize2 className="w-6 h-6" />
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

export default SmartChartRenderer;

