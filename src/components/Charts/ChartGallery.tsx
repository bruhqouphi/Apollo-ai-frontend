import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, PieChart, TrendingUp, ScatterChart, Activity, Zap, Settings, Download } from 'lucide-react';
// Changed: Import smart chart components
import SmartChartRenderer from './SmartChartRenderer';
import ChartModeSelector from './ChartModeSelector';
import { useUserContext } from '../../context/UserContext';
import { useAppStore } from '../../store/useAppStore';
import { apiService } from '../../services/api';
import toast from 'react-hot-toast';
import WorkflowProgress from '../Workflow/WorkflowProgress';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../hooks/useNotifications';
import ColumnSelector from './ColumnSelector';
import ResultsSidebar from '../UI/ResultsSidebar';
import { downloadBlob, downloadJSON, generateTimestampFilename } from '../../utils/download';
import { logger } from '../../utils/logger';

const ChartGallery: React.FC = () => {
  const { workflow, setCurrentStep, completeStep, setVisualizationResults, setError } = useUserContext();
  const { currentFile } = useAppStore();
  const { success } = useNotifications();
  const [availableCharts, setAvailableCharts] = useState<any>(null);
  const [selectedChart, setSelectedChart] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [chartData, setChartData] = useState<any>(null);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [showColumnSelector, setShowColumnSelector] = useState(false);
  const [xColumn, setXColumn] = useState<string>('');
  const [yColumn, setYColumn] = useState<string>('');
  const [showTwoColumnSelector, setShowTwoColumnSelector] = useState(false);
  const [showResultsSidebar, setShowResultsSidebar] = useState(false);
  // Changed: Add chart mode selection
  const [chartMode, setChartMode] = useState<'auto' | 'interactive' | 'static'>('auto');
  const [showModeSelector, setShowModeSelector] = useState(false);
  const [fileColumns, setFileColumns] = useState<Array<{
    name: string;
    type: string;
    sample_values: any[];
  }>>([]);
  const navigate = useNavigate();

  const activeFileId = workflow.currentFileId || currentFile?.file_id || null;

  useEffect(() => {
    setCurrentStep('visualization');

    if (activeFileId) {
      loadAvailableVisualizations(activeFileId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFileId]);

  const loadAvailableVisualizations = async (fileId: string) => {
    if (!fileId) {
      setError('No file selected. Please upload a file first.');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Load available visualizations
      const response = await apiService.getAvailableVisualizations(fileId);
      setAvailableCharts(response);

      // Load column information with types
      const columnsResponse = await apiService.getFileColumns(fileId);
      setFileColumns(columnsResponse.columns);

      if (response.available_visualizations && Object.keys(response.available_visualizations).length > 0) {
        completeStep('visualization');
      }

    } catch (error) {
      logger.error('Failed to load visualizations', error);
      setError(`Failed to load visualizations: ${error instanceof Error ? error.message : 'Unknown error'}`);
      toast.error('Failed to load available visualizations');
    } finally {
      setIsLoading(false);
    }
  };

  const generateChart = async (chartType: string, column?: string) => {
    if (!activeFileId) {
      setError('No file selected. Please upload a file first.');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Handle two-column relationships for histogram (grouped charts)
      const isTwoColumnChart = chartType === 'histogram' && xColumn && yColumn && xColumn !== yColumn;
      
      // Create form data for file upload to matplotlib service
      const formData = new FormData();

      // Get the uploaded file from the store
      const uploadedFile = useAppStore.getState().currentFile;
      if (!uploadedFile) {
        setError('No uploaded file found. Please upload a file first.');
        return;
      }

      // Read the actual file
      const fileResponse = await fetch(`${process.env.REACT_APP_API_BASE_URL || ''}/api/v1/upload/files/${uploadedFile.file_id}/download`);
      if (!fileResponse.ok) {
        throw new Error('Could not retrieve the uploaded file');
      }
      const fileBlob = await fileResponse.blob();
      const file = new File([fileBlob], uploadedFile.filename, { type: 'text/csv' });

      formData.append('file', file);

      // Use smart chart service instead of visualization service
      const columns = selectedColumns.length > 0 ? selectedColumns : (column ? [column] : ['Age']); // Default to Age column if none selected
      
      const result = await apiService.generateSmartChart(
        file,
        chartType,
        columns,
        chartMode,
        {
          bins: 20,
          title: `${chartType.replace('_', ' ')} Chart`
        }
      );

      setChartData(result);
      setVisualizationResults(result);

      // Show notification with scroll action
      success(
        'Chart Generated!',
        `🎨 Your ${chartType} chart has been created successfully.`,
        {
          label: 'View Chart Below',
          onClick: () => {
            const chartSection = document.getElementById('generated-chart');
            if (chartSection) {
              chartSection.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
              });
            }
          }
        }
      );

      toast.success(`${chartType} chart generated! 📊 Scroll down to view.`);

      // Auto-scroll to chart after 2 seconds
      setTimeout(() => {
        const chartSection = document.getElementById('generated-chart');
        if (chartSection) {
          chartSection.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
          });
        }
      }, 2000);

    } catch (error) {
      logger.error('Failed to generate chart', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setError(`Failed to generate ${chartType} chart: ${errorMessage}`);
      toast.error(`Failed to generate ${chartType} chart`);
    } finally {
      setIsLoading(false);
    }
  };

  const getChartIcon = (chartType: string) => {
    switch (chartType.toLowerCase()) {
      case 'histogram':
      case 'bar':
        return BarChart3;
      case 'pie':
        return PieChart;
      case 'line':
        return TrendingUp;
      case 'scatter':
        return ScatterChart;
      case 'boxplot':
      case 'heatmap':
        return Activity;
      default:
        return BarChart3;
    }
  };

  const renderChartPreview = (chartType: string, columns: string[]) => {
    const Icon = getChartIcon(chartType);

    // Special handling for histogram - provide two options
    if (chartType === 'histogram') {
      return (
        <motion.div
          key={chartType}
          className="glass-card p-6 space-y-4"
          whileHover={{ scale: 1.02 }}
        >
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gray-500/20 rounded-lg flex items-center justify-center">
              <Icon className="w-6 h-6 text-gray-700" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-black capitalize">
                Histogram / Bar Chart
              </h3>
              <p className="text-sm text-black/60">
                Single column distribution or grouped relationships
              </p>
            </div>
          </div>
          
          {/* Two chart options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
            {/* Single Column Option */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setSelectedChart(chartType);
                setShowColumnSelector(true);
              }}
              className="p-4 bg-white/5 hover:bg-white/10 rounded-lg border border-white/20 transition-all duration-200 text-left"
            >
              <h4 className="font-medium text-black mb-1">📊 Single Column</h4>
              <p className="text-xs text-black/60">
                Distribution of one variable (e.g., Sales histogram)
              </p>
            </motion.button>

            {/* Grouped Option */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setSelectedChart(chartType);
                setShowTwoColumnSelector(true);
              }}
              className="p-4 bg-blue-500/10 hover:bg-blue-500/20 rounded-lg border border-blue-500/30 transition-all duration-200 text-left"
            >
              <h4 className="font-medium text-blue-600 mb-1">🔗 Grouped Chart</h4>
              <p className="text-xs text-blue-500">
                Compare across categories (e.g., Sales by Month)
              </p>
            </motion.button>
          </div>
        </motion.div>
      );
    }

    // Regular chart types
    return (
      <motion.div
        key={chartType}
        className="glass-card p-6 cursor-pointer hover:bg-white/5 transition-all duration-200"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => {
          setSelectedChart(chartType);
          setShowColumnSelector(true);
        }}
      >
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-gray-500/20 rounded-lg flex items-center justify-center">
            <Icon className="w-6 h-6 text-gray-700" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-black capitalize">
              {chartType.replace('_', ' ')}
            </h3>
            <p className="text-gray-600 text-sm">
              {columns.length} column{columns.length !== 1 ? 's' : ''} available
            </p>
          </div>
          <div className="text-gray-500">
            <Zap className="w-5 h-5" />
          </div>
        </div>
      </motion.div>
    );
  };

  const renderChartData = () => {
    if (!chartData) return null;

    return (
      <motion.div
        id="generated-chart"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 mt-6 border-2 border-gray-500/30 bg-gradient-to-br from-gray-500/10 to-gray-600/10"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 2, repeat: 3 }}
              className="w-8 h-8 bg-gray-500/20 rounded-full flex items-center justify-center"
            >
              <BarChart3 className="w-5 h-5 text-gray-700" />
            </motion.div>
            <h3 className="text-xl font-semibold text-black">
              🎨 {selectedChart?.replace('_', ' ')} Chart Generated!
            </h3>
          </div>
          <button
            onClick={async () => {
              if (chartData?.filename) {
                try {
                  const link = document.createElement('a');
                  link.href = `http://127.0.0.1:8000${chartData.image_url}`;
                  link.download = chartData.filename;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  toast.success('Chart downloaded successfully!');
                } catch (error) {
                  toast.error('Download failed. Please try again.');
                }
              } else {
                toast.error('No chart available to download');
              }
            }}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-black rounded-lg hover:bg-gray-700 transition-colors"
          >
            <Zap className="w-4 h-4" />
            <span>Download</span>
          </button>
        </div>

        {/* Changed: Use new Smart chart renderer */}
        <SmartChartRenderer
          chartData={chartData}
          className="mb-4"
          onRefresh={() => {
            if (selectedChart && selectedColumns.length > 0) {
              // Implementation will be added when we complete the generateChart function
              toast('Chart refresh functionality will be implemented', { icon: 'ℹ️' });
            }
          }}
          onDownload={() => {
            if (chartData?.filename) {
              const downloadUrl = chartData.mode === 'interactive' && chartData.static_filename
                ? `${process.env.REACT_APP_API_BASE_URL || ''}/api/v1/visualization/download/${chartData.static_filename}`
                : `${process.env.REACT_APP_API_BASE_URL || ''}/api/v1/visualization/download/${chartData.filename}`;
              window.open(downloadUrl, '_blank');
            }
          }}
          onSettings={() => setShowModeSelector(true)}
        />

        {/* Debug info (collapsible) */}
        <details className="mt-4">
          <summary className="text-gray-600 text-sm cursor-pointer hover:text-gray-700">
            Show Chart Data (Debug)
          </summary>
          <div className="bg-white/5 rounded-lg p-4 mt-2">
            <pre className="text-gray-700 text-xs overflow-auto max-h-48">
              {JSON.stringify(chartData, null, 2)}
            </pre>
          </div>
        </details>
      </motion.div>
    );
  };

  if (!activeFileId) {
    return (
      <div className="space-y-6">
        <WorkflowProgress />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 border border-yellow-500/30 bg-yellow-500/10"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-yellow-700" />
              </div>
              <div>
                <h3 className="text-black font-medium">No file selected</h3>
                <p className="text-gray-600 text-sm">Upload a CSV to create visualizations</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/upload')}
              className="px-4 py-2 bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-500/40 rounded-lg text-yellow-300 text-sm font-medium transition-all"
            >
              Go to Upload
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Workflow Progress */}
      <WorkflowProgress />

      {/* Header */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-black mb-2">Data Visualizations</h1>
            <p className="text-gray-600">
              Create interactive charts and graphs from your data
            </p>
          </div>
          <button
            onClick={() => loadAvailableVisualizations(activeFileId)}
            disabled={isLoading || !activeFileId}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-black rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Zap className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card p-6 text-center"
        >
          <div className="flex items-center justify-center space-x-3">
            <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            <span className="text-black">Loading visualizations...</span>
          </div>
        </motion.div>
      )}

      {/* Available Charts */}
      {availableCharts && !isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <h2 className="text-2xl font-bold text-black">Available Chart Types</h2>

          {Object.entries(availableCharts.available_visualizations || {}).map(([chartType, columns]) => (
            <div key={chartType}>
              {renderChartPreview(chartType as string, columns as string[])}
            </div>
          ))}
        </motion.div>
      )}

      {/* Generated Chart Data */}
      {renderChartData()}

      {/* Error Display */}
      {workflow.error && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 border border-red-500/30 bg-red-500/10"
        >
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-red-500/20 rounded-full flex items-center justify-center">
              <Activity className="w-4 h-4 text-red-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-red-400">Error</h3>
              <p className="text-gray-600">{workflow.error}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Two-Column Selector for Grouped Charts */}
      {showTwoColumnSelector && selectedChart === 'histogram' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto flex flex-col"
          >
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                Create Grouped Chart (Month vs Sales style)
              </h2>
              <p className="text-gray-600 mt-1">
                Select one categorical column (like Month, Region) and one numeric column (like Sales, Revenue)
              </p>
            </div>

            <div className="p-6 space-y-6">
              {/* X-Axis Column Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🗂️ Group By (X-Axis) - Categorical Column
                </label>
                <select
                  value={xColumn}
                  onChange={(e) => setXColumn(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select a categorical column...</option>
                  {(fileColumns.length > 0 ? fileColumns : (currentFile?.columns || [])).map((column: any) => (
                    <option key={typeof column === 'string' ? column : column.name} value={typeof column === 'string' ? column : column.name}>
                      {typeof column === 'string' ? column : column.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Business examples: Quarter, Product Category, Sales Region, Customer Segment
                </p>
              </div>

              {/* Y-Axis Column Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📊 Measure (Y-Axis) - Numeric Column
                </label>
                <select
                  value={yColumn}
                  onChange={(e) => setYColumn(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select a numeric column...</option>
                  {(fileColumns.length > 0 ? fileColumns : (currentFile?.columns || [])).map((column: any) => (
                    <option key={typeof column === 'string' ? column : column.name} value={typeof column === 'string' ? column : column.name}>
                      {typeof column === 'string' ? column : column.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Performance metrics: Revenue, Units Sold, Profit Margin, Customer Count
                </p>
              </div>

              {/* Preview */}
              {xColumn && yColumn && xColumn !== yColumn && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-blue-700 font-medium">
                    📊 Chart Preview: {yColumn} by {xColumn}
                  </p>
                  <p className="text-blue-600 text-sm">
                    This will show {yColumn} values grouped by each {xColumn} category
                  </p>
                </div>
              )}
              
              {/* Warning for same column */}
              {xColumn && yColumn && xColumn === yColumn && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <p className="text-orange-700 font-medium">
                    ⚠️ Same Column Selected
                  </p>
                  <p className="text-orange-600 text-sm">
                    Please select different columns for X and Y axes to create a grouped chart
                  </p>
                </div>
              )}
            </div>

            {/* Fixed footer with buttons */}
            <div className="mt-auto p-6 border-t border-gray-200 bg-gray-50 flex-shrink-0">
              {/* Debug info */}
              <div className="mb-4 p-3 bg-yellow-100 border border-yellow-300 rounded text-sm">
                <p><strong>🔍 Debug:</strong> X="{xColumn}" | Y="{yColumn}" | Same={xColumn === yColumn}</p>
                <p><strong>🎯 Button Status:</strong> {xColumn && yColumn && xColumn !== yColumn ? '🟢 ENABLED' : '🔴 DISABLED'}</p>
              </div>
              
              <div className="flex justify-between items-center gap-4">
                <button
                  onClick={() => {
                    setShowTwoColumnSelector(false);
                    setXColumn('');
                    setYColumn('');
                  }}
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 font-medium transition-colors"
                >
                  ❌ Cancel
                </button>
                <button
                  onClick={() => {
                    if (xColumn && yColumn && xColumn !== yColumn) {
                      setShowTwoColumnSelector(false);
                      generateChart('histogram');
                    }
                  }}
                  disabled={!xColumn || !yColumn || xColumn === yColumn}
                  className={`px-8 py-3 rounded-lg font-bold text-lg transition-all duration-200 ${
                    xColumn && yColumn && xColumn !== yColumn
                      ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl transform hover:scale-105'
                      : 'bg-gray-400 text-gray-600 cursor-not-allowed'
                  }`}
                >
                  🚀 Generate Grouped Chart
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Column Selector Modal */}
      {showColumnSelector && currentFile && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          {/* Changed: Added flex layout to properly handle scrolling and fixed button position */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col"
          >
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                Select Columns for {selectedChart?.replace('_', ' ')} Chart
              </h2>
              <p className="text-gray-600 mt-1">
                Choose the columns you want to visualize, then click "Generate Chart" below
              </p>
              {selectedColumns.length > 0 && (
                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-700 text-sm font-medium">
                    ✓ {selectedColumns.length} column{selectedColumns.length !== 1 ? 's' : ''} selected: {selectedColumns.join(', ')}
                  </p>
                  <p className="text-green-600 text-sm">
                    Ready to generate your chart! Scroll down and click the green button.
                  </p>
                </div>
              )}
            </div>

            {/* Changed: Improved scrolling container to ensure Generate button remains visible */}
            <div className="p-6 flex-1 overflow-hidden flex flex-col">
              <div className="flex-1 overflow-y-auto">
                <ColumnSelector
                  columns={fileColumns.length > 0 ? fileColumns : (currentFile.columns?.map(col => ({
                    name: col,
                    type: 'unknown',
                    sample_values: []
                  })) || [])}
                  selectedColumns={selectedColumns}
                  onColumnToggle={(columnName) => {
                    setSelectedColumns(prev =>
                      prev.includes(columnName)
                        ? prev.filter(col => col !== columnName)
                        : [...prev, columnName]
                    );
                  }}
                  onSelectAll={() => {
                    setSelectedColumns(fileColumns.length > 0 ? fileColumns.map(col => col.name) : (currentFile.columns || []));
                  }}
                  onClearAll={() => {
                    setSelectedColumns([]);
                  }}
                  maxSelection={selectedChart === 'scatter_plot' ? 2 : undefined}
                  title="Available Columns"
                  subtitle={`Select columns for your ${selectedChart?.replace('_', ' ')} chart`}
                />
              </div>
            </div>

            {/* Changed: Fixed position container for Generate Chart button */}
            <div className="p-6 border-t border-gray-200 flex-shrink-0">
              {selectedColumns.length === 0 ? (
                <div className="text-center">
                  <p className="text-gray-500 text-sm mb-4">
                    👆 Select one or more columns above to continue
                  </p>
                  <div className="flex justify-end space-x-3">
                    <button
                      onClick={() => {
                        setShowColumnSelector(false);
                        setSelectedColumns([]);
                      }}
                      className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      disabled={true}
                      className="px-4 py-2 bg-gray-300 text-gray-500 rounded-lg cursor-not-allowed"
                    >
                      Generate Chart
                    </button>
                  </div>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center"
                >
                  <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-blue-800 font-medium text-sm">
                      🎯 Ready to create your {selectedChart?.replace('_', ' ')} chart!
                    </p>
                    <p className="text-blue-600 text-sm">
                      Using {selectedColumns.length} selected column{selectedColumns.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="flex justify-end space-x-3">
                    <button
                      onClick={() => {
                        setShowColumnSelector(false);
                        setSelectedColumns([]);
                      }}
                      className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        if (selectedColumns.length > 0 && selectedChart) {
                          generateChart(selectedChart, selectedColumns[0]);
                          setShowColumnSelector(false);
                          setShowResultsSidebar(true);
                        }
                      }}
                      className="px-6 py-3 bg-green-600 hover:bg-green-700 text-black font-medium rounded-lg transition-colors shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                    >
                      🚀 Generate Chart
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      )}

      {/* Results Sidebar */}
      <ResultsSidebar
        isOpen={showResultsSidebar}
        onClose={() => setShowResultsSidebar(false)}
        title="Chart Visualization"
        onDownload={async () => {
          if (!chartData || !currentFile || !selectedChart) {
            toast.error('No chart data to download');
            return;
          }

          try {
            // First try to download chart data as JSON (Plotly data)
            const filename = generateTimestampFilename(
              `chart_${selectedChart}_${currentFile.filename.replace(/\.[^/.]+$/, "")}`,
              'json'
            );

            downloadJSON(chartData, filename);
            toast.success('Chart data downloaded successfully!');

            // Optionally, you could also try to download as PNG using Plotly's toImage
            // but that would require additional implementation
          } catch (error) {
            logger.error('Chart download failed', error);
            toast.error('Failed to download chart');
          }
        }}
        onCopy={() => {
          if (chartData) {
            navigator.clipboard.writeText(JSON.stringify(chartData, null, 2));
            toast.success('Chart data copied to clipboard!');
          }
        }}
      >
        {chartData && (
          <div className="space-y-4">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {selectedChart?.replace('_', ' ')} Chart
              </h3>
              <p className="text-sm text-gray-600">
                Interactive visualization of your selected data
              </p>
            </div>

            {/* Render Chart */}
            <div className="bg-gray-50 rounded-lg p-4">
              {/* Changed: Use new Smart chart renderer */}
              <SmartChartRenderer
                chartData={chartData}
                onRefresh={() => {
                  if (selectedChart && selectedColumns.length > 0) {
                    // Will be implemented when we complete the generateChart function
                    toast('Chart refresh functionality will be implemented', { icon: 'ℹ️' });
                  }
                }}
                onDownload={() => {
                  if (chartData?.filename) {
                    const downloadUrl = chartData.mode === 'interactive' && chartData.static_filename
                      ? `${process.env.REACT_APP_API_BASE_URL || ''}/api/v1/visualization/download/${chartData.static_filename}`
                      : `${process.env.REACT_APP_API_BASE_URL || ''}/api/v1/visualization/download/${chartData.filename}`;
                    window.open(downloadUrl, '_blank');
                  }
                }}
                onSettings={() => setShowModeSelector(true)}
              />
            </div>

            {/* Chart Insights */}
            {chartData.insights && (
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-2">📊 Insights</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  {chartData.insights.map((insight: string, index: number) => (
                    <li key={index}>• {insight}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </ResultsSidebar>

      {/* Chart Mode Selector Modal */}
      {showModeSelector && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-lg max-w-4xl w-full max-h-[80vh] overflow-hidden"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Chart Rendering Settings</h2>
              <button
                onClick={() => setShowModeSelector(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                <Settings className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              <ChartModeSelector
                selectedMode={chartMode}
                onModeChange={setChartMode}
              />
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => setShowModeSelector(false)}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowModeSelector(false);
                  toast.success(`Chart mode set to: ${chartMode}`);
                }}
                className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                Apply Settings
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ChartGallery; 