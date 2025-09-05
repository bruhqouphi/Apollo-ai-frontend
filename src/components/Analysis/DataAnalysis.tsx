import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Brain, 
  TrendingUp, 
  AlertCircle, 
  Activity,
  BarChart3,
  Zap,
  ArrowRight,
  CheckCircle,
  Clock,
  Sparkles,
  PieChart,
  FileText
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import WorkflowProgress from '../Workflow/WorkflowProgress';
import { useUserContext } from '../../context/UserContext';
import { apiService } from '../../services/api';
import toast from 'react-hot-toast';
import { useNotifications } from '../../hooks/useNotifications';
import ResultsSidebar from '../UI/ResultsSidebar';
import AnalysisResultsTable from './AnalysisResultsTable';
import EnhancedAnalysisResults from './EnhancedAnalysisResults';
import FocusedAnalysisResults from './FocusedAnalysisResults';
import DetailedAnalysisView from './DetailedAnalysisView';
import { downloadBlob, downloadJSON, generateTimestampFilename } from '../../utils/download';
import { logger } from '../../utils/logger';

const DataAnalysis: React.FC = () => {
  const navigate = useNavigate();
  const { currentFile, analysisResult, setAnalysisResult } = useAppStore();
  const { setCurrentStep, completeStep } = useUserContext();
  const { success, error: notifyError } = useNotifications();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedAnalysis, setSelectedAnalysis] = useState<string | null>(null);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [showWelcomeMessage, setShowWelcomeMessage] = useState(false);
  const [autoAnalysisStarted, setAutoAnalysisStarted] = useState(false);
  const [showResultsSidebar, setShowResultsSidebar] = useState(false);
  // Column selection state (unused for now - will be implemented in future)
  // const [showColumnSelector, setShowColumnSelector] = useState(false);
  // const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  // const [pendingAnalysisType, setPendingAnalysisType] = useState<string | null>(null);

  // Show welcome message if user just uploaded a file
  React.useEffect(() => {
    setCurrentStep('analysis');
    if (currentFile) {
      setShowWelcomeMessage(true);
      const timer = setTimeout(() => setShowWelcomeMessage(false), 8000);
      return () => clearTimeout(timer);
    }
  }, [currentFile]);

  // Auto-start comprehensive analysis when file is uploaded
  React.useEffect(() => {
    if (currentFile && !analysisResult && !autoAnalysisStarted) {
      setAutoAnalysisStarted(true);
      // Auto-start analysis after a short delay
      const timer = setTimeout(() => {
        handleAnalysis('comprehensive');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [currentFile, analysisResult, autoAnalysisStarted]);

  const analysisTypes = [
    {
      id: 'comprehensive',
      title: '🚀 Quick Analysis',
      description: 'Complete analysis with AI insights',
      icon: Zap,
      color: 'bg-gray-900',
      duration: '30s',
      recommended: true
    },
    {
      id: 'statistical',
      title: '📊 Statistical Analysis',
      description: 'Basic statistics and data distribution',
      icon: Activity,
      color: 'bg-gray-800',
      duration: '20s'
    },
    {
      id: 'correlation',
      title: '🔗 Correlation Analysis',
      description: 'Find relationships between variables',
      icon: TrendingUp,
      color: 'bg-gray-700',
      duration: '25s'
    },
    {
      id: 'outliers',
      title: '⚠️ Outlier Detection',
      description: 'Identify unusual data points',
      icon: AlertCircle,
      color: 'bg-gray-600',
      duration: '30s'
    }
  ];

  const handleAnalysis = React.useCallback(async (analysisType: string) => {
    if (!currentFile) {
      toast.error('Please upload a file first');
      navigate('/upload');
      return;
    }

    setIsAnalyzing(true);
    setSelectedAnalysis(analysisType);

    try {
      const request = {
        file_id: currentFile.file_id,
        include_correlation: analysisType === 'correlation' || analysisType === 'comprehensive',
        include_outliers: analysisType === 'outliers' || analysisType === 'comprehensive',
        include_statistical_tests: analysisType === 'statistical' || analysisType === 'comprehensive',
        outlier_method: 'iqr' as const,
        confidence_level: 0.95,
        target_columns: selectedColumns.length > 0 ? selectedColumns : undefined
      };
      
      // Use enhanced analysis for comprehensive insights
      const response = await apiService.analyzeDataComprehensive(request);
      setAnalysisResult(response);
      completeStep('analysis');
      
      // Don't auto-open sidebar - let user see the main results first
      // setShowResultsSidebar(true);
      
      if (analysisType === 'comprehensive') {
        // Show notification with action button
        success(
          'Analysis Complete!',
          '🎉 Your comprehensive analysis is ready with detailed insights.',
          {
            label: 'View Results',
            onClick: () => {
              // Scroll to results section
              const resultsElement = document.getElementById('analysis-results');
              if (resultsElement) {
                resultsElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }
          }
        );
        
        // Keep the toast for immediate feedback
        toast.success('🎉 Analysis complete! Your results are ready below.', {
          duration: 5000,
          position: 'top-center',
        });
        
        // Scroll to results after a short delay
        setTimeout(() => {
          const resultsElement = document.getElementById('analysis-results');
          if (resultsElement) {
            resultsElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 800);
        
        // Let user control navigation - no auto-navigation
      } else {
        // Show notification with action button for manual analysis
        success(
          'Analysis Complete!',
          `Your ${analysisType} analysis has been completed successfully.`,
          {
            label: 'View Results Below',
            onClick: () => {
              // Scroll to results section smoothly
              const resultsSection = document.getElementById('analysis-results');
              if (resultsSection) {
                resultsSection.scrollIntoView({ 
                  behavior: 'smooth', 
                  block: 'start' 
                });
              }
            }
          }
        );
        
        toast.success(`${analysisType} analysis completed! 📊 Scroll down to see results.`);
        
        // Auto-scroll to results after 2 seconds
        setTimeout(() => {
          const resultsSection = document.getElementById('analysis-results');
          if (resultsSection) {
            resultsSection.scrollIntoView({ 
              behavior: 'smooth', 
              block: 'start' 
            });
          }
        }, 2000);
      }
    } catch (error) {
      logger.error('Data analysis failed', error);
      const errorMessage = error instanceof Error ? error.message : 'Analysis failed. Please try again.';
      
      // Show error notification
      notifyError(
        'Analysis Failed',
        `❌ ${errorMessage}`,
        {
          label: 'Try Again',
          onClick: () => {
            if (currentFile) {
              handleAnalysis('comprehensive');
            }
          }
        }
      );
      
      toast.error(`❌ ${errorMessage}`);
      
      // If auto-analysis fails, show manual options
      if (analysisType === 'comprehensive') {
        toast.success('💡 You can try manual analysis options below');
      }
    } finally {
      setIsAnalyzing(false);
      setSelectedAnalysis(null);
    }
  }, [currentFile, navigate, setAnalysisResult, success, notifyError, selectedColumns, completeStep]);

  // Column selection handlers (unused for now - will be implemented in future)
  // const handleSelectAllColumns = () => {
  //   if (currentFile) {
  //     setSelectedColumns([...currentFile.columns]);
  //   }
  // };

  // const handleDeselectAllColumns = () => {
  //   setSelectedColumns([]);
  // };

  // const handleColumnToggle = (column: string) => {
  //   setSelectedColumns(prev => 
  //     prev.includes(column) 
  //       ? prev.filter(col => col !== column)
  //       : [...prev, column]
  //   );
  // };

  const quickActions = [
    {
      title: 'Upload New Data',
      description: 'Import a new dataset for analysis',
      icon: Activity,
       color: 'from-gray-600 to-gray-700',
      onClick: () => navigate('/upload')
    },
    {
      title: 'View Charts',
      description: 'Explore visualizations',
      icon: BarChart3,
      color: 'from-gray-700 to-gray-800',
      onClick: () => navigate('/charts')
    },
    {
      title: 'AI Insights',
      description: 'Get intelligent recommendations',
      icon: Brain,
      color: 'from-gray-600 to-gray-800',
      onClick: () => navigate('/insights')
    }
  ];

  return (
    <div className="space-y-6">
      {/* Workflow */}
      <WorkflowProgress />
      {/* Welcome Message */}
      {showWelcomeMessage && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          /* Changed: Removed gradient and green colors, using white background */
          className="bg-white border border-gray-200 rounded-2xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {/* Changed: Green background to grey for consistency */}
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                {/* Changed: White text to dark grey for better contrast on white background */}
                <h3 className="text-gray-900 font-medium">File Uploaded Successfully!</h3>
                <p className="text-gray-600 text-sm">
                  Dataset successfully processed. Select your preferred analysis methodology to generate comprehensive insights.
                </p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowWelcomeMessage(false)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <AlertCircle className="w-5 h-5 text-gray-500" />
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        /* Changed: Using white background instead of glass-card */
        className="bg-white border border-gray-200 rounded-2xl p-8 shadow-lg"
      >
        <div className="flex items-center justify-between">
          <div>
            {/* Changed: White text to dark grey for better contrast on white background */}
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Data Analysis</h1>
            <p className="text-gray-600 text-lg">
              AI-powered insights and statistical analysis
            </p>
          </div>
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            /* Changed: Removed gradient colors, using solid grey background */
            className="w-16 h-16 bg-gray-300 rounded-2xl flex items-center justify-center shadow-lg"
          >
            <Brain className="w-8 h-8 text-white" />
          </motion.div>
        </div>
      </motion.div>

      {/* Current File Status */}
      {currentFile ? (
        <>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            /* Changed: Using white background instead of glass-card */
            className="bg-white border border-gray-200 rounded-2xl p-6 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {/* Changed: Green background to grey for consistency */}
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-gray-600" />
                </div>
                <div>
                  {/* Changed: White text to dark grey for better contrast on white background */}
                  <h3 className="text-gray-900 font-medium">{currentFile.filename}</h3>
                  <p className="text-gray-600 text-sm">
                    {currentFile.rows_count} rows, {currentFile.columns_count} columns
                  </p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/upload')}
                className="btn-secondary"
              >
                Change File
              </motion.button>
            </div>
          </motion.div>

          {/* Column Selector */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-black font-medium">Select Columns</h3>
              <div className="space-x-2">
                <button
                  className="px-3 py-1 text-xs rounded-lg border border-white/20 hover:bg-white/10 text-black"
                  onClick={() => currentFile && setSelectedColumns(currentFile.columns)}
                >
                  Select All
                </button>
                <button
                  className="px-3 py-1 text-xs rounded-lg border border-white/20 hover:bg-white/10 text-black"
                  onClick={() => setSelectedColumns([])}
                >
                  Clear
                </button>
              </div>
            </div>
            {currentFile && (
              <div className="flex flex-wrap gap-2">
                {currentFile.columns.map((col: string) => {
                  const selected = selectedColumns.includes(col);
                  return (
                    <button
                      key={col}
                      onClick={() =>
                        setSelectedColumns(prev =>
                          prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]
                        )
                      }
                      className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                        selected
                          ? 'bg-gray-500/20 border-blue-500/40 text-gray-300'
                          : 'bg-white/5 border-white/20 text-black/70 hover:bg-white/10'
                      }`}
                    >
                      {col}
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>

          {/* Enhanced File Overview & Analysis Prompt */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            {/* File Information Header */}
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 rounded-xl p-6">
              <div className="text-center mb-6">
                <motion.div
                  animate={{ 
                    scale: [1, 1.1, 1],
                    rotate: [0, 5, -5, 0]
                  }}
                  transition={{ 
                    duration: 3, 
                    repeat: Infinity, 
                    repeatDelay: 2 
                  }}
                  className="w-20 h-20 bg-gradient-to-br from-gray-600 via-gray-700 to-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg"
                >
                  <FileText className="w-10 h-10 text-white" />
                </motion.div>
                
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  📊 File Analysis Ready
                </h2>
                <p className="text-gray-600 text-lg">
                  <span className="font-semibold text-gray-800">{currentFile.filename}</span> is loaded and ready for analysis
                </p>
              </div>

              {/* File Statistics Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-lg border border-gray-200 text-center">
                  <div className="text-2xl font-bold text-gray-900">{currentFile.rows_count?.toLocaleString() || 'N/A'}</div>
                  <div className="text-sm text-gray-600">Data Rows</div>
                </div>
                <div className="bg-white p-4 rounded-lg border border-gray-200 text-center">
                  <div className="text-2xl font-bold text-gray-900">{currentFile.columns_count || 'N/A'}</div>
                  <div className="text-sm text-gray-600">Columns</div>
                </div>
                <div className="bg-white p-4 rounded-lg border border-gray-200 text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {currentFile.file_size || 'N/A'}
                  </div>
                  <div className="text-sm text-gray-600">File Size</div>
                </div>
                <div className="bg-white p-4 rounded-lg border border-gray-200 text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {currentFile.upload_time ? new Date(currentFile.upload_time).toLocaleDateString() : 'N/A'}
                  </div>
                  <div className="text-sm text-gray-600">Upload Date</div>
                </div>
              </div>

              {/* Column Preview */}
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2 text-gray-600" />
                  Column Overview
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {currentFile.columns?.slice(0, 6).map((col, index) => (
                    <div key={index} className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg">
                      <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                      <span className="text-sm text-gray-700 font-medium">{col}</span>
                    </div>
                  ))}
                  {currentFile.columns && currentFile.columns.length > 6 && (
                    <div className="flex items-center space-x-2 p-2 bg-gray-100 rounded-lg">
                      <span className="text-sm text-gray-600">+{currentFile.columns.length - 6} more</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Analysis Options */}
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <div className="text-center mb-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">🚀 Choose Your Analysis:</h3>
                <p className="text-gray-600">We recommend starting with Quick Analysis for the best experience</p>
              </div>

              {/* Auto-analysis progress */}
              {isAnalyzing && selectedAnalysis === 'comprehensive' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-8 p-6 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-2xl border border-purple-500/30"
                >
                  <div className="flex items-center justify-center space-x-4 mb-4">
                    <Clock className="w-6 h-6 text-purple-400 animate-spin" />
                    <span className="text-purple-400 font-medium text-lg">AI is analyzing your data...</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 30, ease: "easeInOut" }}
                      className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full"
                    />
                  </div>
                  <p className="text-black/60 text-sm mt-2">This will take about 30 seconds</p>
                </motion.div>
              )}

              {/* Analysis Options */}
              {!isAnalyzing && (
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-semibold text-black mb-2">Choose Your Analysis:</h3>
                    <p className="text-black/60">We recommend starting with Quick Analysis for the best experience</p>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Recommended Option */}
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      className="relative"
                    >
                      <div className="absolute -top-3 -right-3 bg-gradient-to-r from-gray-600 to-gray-800 text-white text-xs font-bold px-3 py-1 rounded-full">
                        RECOMMENDED
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleAnalysis('comprehensive')}
                        className="w-full p-6 rounded-2xl border-2 border-purple-500/30 bg-gradient-to-br from-purple-500/20 to-pink-500/20 hover:from-purple-500/30 hover:to-pink-500/30 transition-all shadow-lg"
                      >
                        <div className="text-center">
                          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <Zap className="w-8 h-8 text-white" />
                          </div>
                          <h3 className="text-black font-bold text-lg mb-2">🚀 Quick Analysis</h3>
                          <p className="text-black/70 text-sm mb-3">Complete analysis with AI insights</p>
                          <div className="text-purple-400 font-medium">30 seconds</div>
                        </div>
                      </motion.button>
                    </motion.div>

                    {/* Other Options */}
                    <div className="grid grid-cols-1 gap-4">
                      {analysisTypes.filter(a => a.id !== 'comprehensive').map((analysis) => (
                        <motion.button
                          key={analysis.id}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleAnalysis(analysis.id)}
                          className="p-4 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 transition-all text-left"
                        >
                          <div className="flex items-center space-x-4">
                            <div className={`w-12 h-12 bg-gradient-to-br ${analysis.color} rounded-xl flex items-center justify-center`}>
                              <analysis.icon className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex-1">
                              <h3 className="text-black font-medium">{analysis.title}</h3>
                              <p className="text-black/60 text-sm">{analysis.description}</p>
                            </div>
                            <div className="text-gray-400 text-sm font-medium">{analysis.duration}</div>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Quick Actions */}
              {!isAnalyzing && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="mt-8 pt-6 border-t border-gray-200"
                >
                  <p className="text-gray-600 text-sm mb-4">Or explore other features:</p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => navigate('/charts')}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg text-gray-700 text-sm font-medium transition-all"
                    >
                      📊 View Charts
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => navigate('/insights')}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg text-gray-700 text-sm font-medium transition-all"
                    >
                      🧠 AI Insights
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => navigate('/upload')}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg text-gray-700 text-sm font-medium transition-all"
                    >
                      📁 Upload New File
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white border border-gray-200 rounded-2xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {/* Changed: Orange background to grey for consistency */}
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                {/* Changed: White text to dark grey for better contrast on white background */}
                <h3 className="text-gray-900 font-medium">No file uploaded</h3>
                <p className="text-gray-600 text-sm">Upload a CSV file to start analysis</p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/upload')}
              className="btn-primary"
            >
              Upload File
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* Analysis Types */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {analysisTypes.map((analysis, index) => {
          const IconComponent = analysis.icon;
          const isSelected = selectedAnalysis === analysis.id;
          const isDisabled = !currentFile || isAnalyzing;
          
          return (
            <motion.div
              key={analysis.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-white border border-gray-200 rounded-2xl p-6 shadow-lg cursor-pointer transition-all hover:shadow-xl ${
                isDisabled ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              onClick={() => !isDisabled && handleAnalysis(analysis.id)}
              whileHover={!isDisabled ? { 
                scale: 1.05,
                /* Changed: Removed blue glow, added subtle grey shadow */
                boxShadow: "0 10px 40px rgba(0, 0, 0, 0.1)"
              } : {}}
              whileTap={!isDisabled ? { scale: 0.95 } : {}}
            >
              {/* Changed: Removed gradient background, using solid grey background instead */}
              <div className={`w-12 h-12 ${analysis.color} rounded-xl flex items-center justify-center mb-4`}>
                {isSelected && isAnalyzing ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <Clock className="w-6 h-6 text-white" />
                  </motion.div>
                ) : (
                  <IconComponent className="w-6 h-6 text-white" />
                )}
              </div>
              {/* Changed: White text to dark grey for better contrast on white background */}
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{analysis.title}</h3>
              <p className="text-gray-600 text-sm mb-3">{analysis.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-gray-500 text-xs">~{analysis.duration}</span>
                {isSelected && isAnalyzing && (
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    {/* Changed: Yellow to grey for consistency */}
                    <Zap className="w-4 h-4 text-gray-500" />
                  </motion.div>
                )}
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid md:grid-cols-3 gap-6"
      >
        {quickActions.map((action, index) => {
          const IconComponent = action.icon;
          
          return (
            <motion.button
              key={action.title}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ 
                scale: 1.02,
                /* Changed: Removed blue glow, using subtle grey shadow */
                boxShadow: "0 8px 25px rgba(0, 0, 0, 0.1)"
              }}
              whileTap={{ scale: 0.98 }}
              onClick={action.onClick}
              className="w-full flex items-center space-x-3 p-4 rounded-lg bg-white border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all duration-300 text-gray-900 cursor-pointer"
            >
              <div className={`w-10 h-10 ${action.color} rounded-lg flex items-center justify-center`}>
                <IconComponent className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-medium">{action.title}</div>
                <div className="text-sm opacity-60">{action.description}</div>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400" />
            </motion.button>
          );
        })}
      </motion.div>

      {/* Analysis Results */}
      {analysisResult && (
        <motion.div
          id="analysis-results"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-6"
        >
          {/* Results Header with Success Notification */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", damping: 15, stiffness: 200 }}
            className="bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 rounded-xl p-6 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <motion.div
                  animate={{ 
                    scale: [1, 1.2, 1],
                    rotate: [0, 10, -10, 0]
                  }}
                  transition={{ duration: 2, repeat: 2 }}
                  className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center shadow-md"
                >
                  <CheckCircle className="w-6 h-6 text-gray-700" />
                </motion.div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">🎉 Analysis Complete!</h3>
                  <p className="text-gray-600 mt-1">Your data has been successfully analyzed</p>
                </div>
              </div>
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="px-4 py-2 bg-gray-700 text-white rounded-full text-sm font-semibold shadow-md"
              >
                ✨ Ready to View
              </motion.div>
            </div>
          </motion.div>

          {/* Focused Analysis Results */}
          <FocusedAnalysisResults results={analysisResult} analysisType={selectedAnalysis || 'comprehensive'} />
          
          {/* Enhanced Analysis Results (for comprehensive analysis only) */}
          {selectedAnalysis === 'comprehensive' && (
            <div className="mt-6">
              <EnhancedAnalysisResults results={analysisResult} />
            </div>
          )}
          
          {/* Detailed Analysis View (Collapsible) */}
          <details className="bg-white border border-gray-200 rounded-xl">
            <summary className="cursor-pointer p-4 font-semibold text-gray-900 hover:bg-gray-50 rounded-xl flex items-center">
              <span className="mr-2">📊</span>
              View Detailed Statistical Analysis
              <motion.div
                initial={{ rotate: 0 }}
                whileHover={{ scale: 1.1 }}
                className="ml-auto"
              >
                📈
              </motion.div>
            </summary>
            <div className="border-t border-gray-200 p-6">
              <DetailedAnalysisView
                results={analysisResult}
                title="📊 Detailed Analysis Results"
              />
            </div>
          </details>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap gap-4 justify-center"
          >
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowResultsSidebar(true)}
              className="px-6 py-3 bg-gray-900 hover:bg-gray-800 text-white rounded-lg transition-all flex items-center space-x-2 font-semibold shadow-md focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              <BarChart3 className="w-5 h-5" />
              <span>View Detailed Results</span>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/charts')}
              className="px-6 py-3 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors flex items-center space-x-2 font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              <PieChart className="w-5 h-5" />
              <span>Create Charts</span>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/insights')}
              className="px-6 py-3 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors flex items-center space-x-2 font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              <Brain className="w-5 h-5" />
              <span>AI Insights</span>
            </motion.button>
          </motion.div>
        </motion.div>
      )}

      {/* Results Sidebar */}
      <ResultsSidebar
        isOpen={showResultsSidebar}
        onClose={() => setShowResultsSidebar(false)}
        title="Analysis Results"
        onDownload={async () => {
          if (!currentFile || !analysisResult) {
            toast.error('No analysis data to download');
            return;
          }

          try {
            // Show loading toast
            const loadingToast = toast.loading('Generating report...');

            // Generate and download HTML report
            const reportBlob = await apiService.generateReport(
              currentFile.file_id,
              'html',
              false
            );

            const filename = generateTimestampFilename(
              `analysis_report_${currentFile.filename.replace(/\.[^/.]+$/, "")}`,
              'html'
            );

            downloadBlob(reportBlob, filename);
            
            toast.dismiss(loadingToast);
            toast.success('Report downloaded successfully!');
          } catch (error) {
            logger.error('Analysis download failed', error);
            
            // Fallback: download as JSON
            try {
              const filename = generateTimestampFilename(
                `analysis_data_${currentFile.filename.replace(/\.[^/.]+$/, "")}`,
                'json'
              );
              downloadJSON(analysisResult, filename);
              toast.success('Analysis data downloaded as JSON!');
            } catch (fallbackError) {
              toast.error('Failed to download report');
            }
          }
        }}
        onCopy={() => {
          if (analysisResult) {
            navigator.clipboard.writeText(JSON.stringify(analysisResult, null, 2));
            toast.success('Results copied to clipboard!');
          }
        }}
      >
        {analysisResult && (
          <div className="space-y-6">
            <DetailedAnalysisView
              results={analysisResult}
              title="📊 Complete Analysis Results"
            />

            {/* Navigation Button */}
            <div className="border-t border-gray-200 pt-4">
              <button
                onClick={() => {
                  setShowResultsSidebar(false);
                  navigate('/insights');
                }}
                className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gray-900 hover:bg-gray-800 text-white rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                <Brain className="w-5 h-5" />
                <span>Next: Generate AI Insights</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </ResultsSidebar>
    </div>
  );
};

export default DataAnalysis; 