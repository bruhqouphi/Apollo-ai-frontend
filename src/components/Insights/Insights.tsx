import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Brain, 
  Zap, 
  TrendingUp, 
  Lightbulb, 
  Target,
  ArrowRight,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Download,
  Share2,
  BookOpen,
  Sparkles
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { apiService } from '../../services/api';
import toast from 'react-hot-toast';
import WorkflowProgress from '../Workflow/WorkflowProgress';
import { logger } from '../../utils/logger';
import { downloadBlob, downloadJSON, generateTimestampFilename } from '../../utils/download';

const Insights: React.FC = () => {
  const navigate = useNavigate();
  const { currentFile, insights, setInsights } = useAppStore();
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedInsightType, setSelectedInsightType] = useState<string | null>(null);


  /* Changed: Removed all colorful gradients, using grey color scheme */
  const insightTypes = [
    {
      id: 'summary',
      title: 'Data Summary',
      description: 'Comprehensive overview with statistical analysis',
      icon: BookOpen,
      color: 'bg-gray-900',
      duration: '15s'
    },
    {
      id: 'trends',
      title: 'Trend Analysis',
      description: 'Pattern detection using local statistical methods',
      icon: TrendingUp,
      color: 'bg-gray-800',
      duration: '20s'
    },
    {
      id: 'anomalies',
      title: 'Anomaly Detection',
      description: 'Outlier analysis with Python statistical models',
      icon: AlertCircle,
      color: 'bg-gray-700',
      duration: '25s'
    },
    {
      id: 'comprehensive',
      title: '🔬 Professional Analysis',
      description: 'Full statistical analysis with local AI insights',
      icon: Target,
      color: 'bg-gray-600',
      duration: '30s',
      isNew: true,
      badge: 'HYBRID'
    }
  ];

  const handleGenerateInsights = async (insightType: string) => {
    if (!currentFile) {
      toast.error('Please upload a file first');
      navigate('/upload');
      return;
    }

    setIsGenerating(true);
    setSelectedInsightType(insightType);

    try {
      const request = {
        file_id: currentFile.file_id,
        analysis_type: insightType
      };

      // Use enhanced analysis service for hybrid local AI
      const response = await apiService.analyzeDataComprehensive(request);
      setInsights(response);
      toast.success(`${insightType} insights generated successfully!`);
    } catch (error) {
      logger.error('Insights generation failed', error);
      toast.error('Insights generation failed. Please try again.');
    } finally {
      setIsGenerating(false);
      setSelectedInsightType(null);
    }
  };



  /* Changed: Removed colorful gradients, using grey backgrounds */
  const quickActions = [
    {
      title: 'Upload New Data',
      description: 'Import a new dataset for insights',
      icon: BookOpen,
      color: 'bg-gray-900',
      onClick: () => navigate('/upload')
    },
    {
      title: 'Run Analysis',
      description: 'Get statistical insights',
      icon: TrendingUp,
      color: 'bg-gray-800',
      onClick: () => navigate('/analysis')
    },
    {
      title: 'Create Charts',
      description: 'Generate visualizations',
      icon: TrendingUp,
      color: 'bg-gray-700',
      onClick: () => navigate('/charts')
    }
  ];

  return (
    <div className="space-y-6">
      {/* Workflow Progress */}
      <WorkflowProgress />
      
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border border-gray-200 rounded-2xl p-8 shadow-lg"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">🔬 Hybrid AI Insights</h1>
            <p className="text-gray-600 text-lg">
              Advanced statistical analysis powered by local Python AI models
            </p>
          </div>
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            className="w-16 h-16 bg-gray-300 rounded-2xl flex items-center justify-center shadow-lg"
          >
            <Brain className="w-8 h-8 text-white" />
          </motion.div>
        </div>
      </motion.div>

      {/* Hybrid Local AI Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="bg-white border border-gray-200 rounded-2xl p-4 shadow-lg"
      >
        <div className="flex items-center space-x-3">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center"
          >
            <Sparkles className="w-5 h-5 text-gray-600" />
          </motion.div>
          <div>
            <h3 className="text-gray-900 font-semibold">🚀 Hybrid Local AI Engine</h3>
            <p className="text-gray-600 text-sm">
              Powered by advanced Python statistical analysis + local AI models for privacy-focused, cost-effective insights
            </p>
          </div>
          <div className="ml-auto">
            <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-bold rounded-full">
              HYBRID
            </span>
          </div>
        </div>
      </motion.div>

      {/* Current File Status */}
      {currentFile ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gray-500/20 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-gray-400" />
              </div>
              <div>
                <h3 className="text-black font-medium">{currentFile.filename}</h3>
                <p className="text-black/60 text-sm">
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
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gray-500/20 rounded-xl flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <h3 className="text-black font-medium">No file uploaded</h3>
                <p className="text-black/60 text-sm">Upload a CSV file to generate insights</p>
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



      {/* Insight Types */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {insightTypes.map((insight, index) => {
          const IconComponent = insight.icon;
          const isSelected = selectedInsightType === insight.id;
          const isDisabled = !currentFile || isGenerating;
          
          return (
            <motion.div
              key={insight.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`glass-card p-6 cursor-pointer relative ${
                isDisabled ? 'opacity-50 cursor-not-allowed' : ''
              } ${insight.isNew ? 'border-2 border-gray-500/40 bg-gradient-to-br from-gray-500/10 to-gray-600/10' : ''}`}
              onClick={() => !isDisabled && handleGenerateInsights(insight.id)}
              whileHover={!isDisabled ? { 
                scale: 1.05,
                boxShadow: insight.isNew ? "0 0 30px rgba(168, 85, 247, 0.4)" : "0 0 30px rgba(59, 130, 246, 0.3)"
              } : {}}
              whileTap={!isDisabled ? { scale: 0.95 } : {}}
            >
              {/* Enhanced Badge */}
              {insight.badge && (
                <div className="absolute -top-2 -right-2">
                  <motion.span
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="px-2 py-1 bg-gradient-to-r from-gray-600 to-gray-800 text-white text-xs font-bold rounded-full shadow-lg"
                  >
                    {insight.badge}
                  </motion.span>
                </div>
              )}
              
              <div className={`w-12 h-12 bg-gradient-to-br ${insight.color} rounded-xl flex items-center justify-center mb-4`}>
                {isSelected && isGenerating ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <RefreshCw className="w-6 h-6 text-white" />
                  </motion.div>
                ) : (
                  <IconComponent className="w-6 h-6 text-white" />
                )}
              </div>
              <h3 className="text-lg font-semibold text-black mb-2">{insight.title}</h3>
              <p className="text-black/60 text-sm mb-3">{insight.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-black/40 text-xs">~{insight.duration}</span>
                {isSelected && isGenerating && (
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    <Sparkles className="w-4 h-4 text-gray-600" />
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
                boxShadow: "0 0 20px rgba(59, 130, 246, 0.2)"
              }}
              whileTap={{ scale: 0.98 }}
              onClick={action.onClick}
              className="w-full flex items-center space-x-3 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300 text-black cursor-pointer"
            >
              <div className={`w-10 h-10 bg-gradient-to-br ${action.color} rounded-lg flex items-center justify-center`}>
                <IconComponent className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-medium">{action.title}</div>
                <div className="text-sm opacity-60">{action.description}</div>
              </div>
              <ArrowRight className="w-4 h-4 text-black/40" />
            </motion.button>
          );
        })}
      </motion.div>

      {/* Generated Insights */}
      {insights && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-black">🔬 Hybrid AI Analysis</h3>
            <div className="flex space-x-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn-secondary"
                onClick={async () => {
                  if (!currentFile || !insights) {
                    toast.error('No insights to export');
                    return;
                  }

                  try {
                    // Show loading toast
                    const loadingToast = toast.loading('Generating insights report...');

                    // Try to generate HTML report first
                    try {
                      const reportBlob = await apiService.generateReport(
                        currentFile.file_id,
                        'html',
                        false
                      );

                      const filename = generateTimestampFilename(
                        `insights_report_${currentFile.filename.replace(/\.[^/.]+$/, "")}`,
                        'html'
                      );

                      downloadBlob(reportBlob, filename);
                      toast.dismiss(loadingToast);
                      toast.success('Insights report downloaded successfully!');
                    } catch (reportError) {
                      // Fallback: download insights as JSON
                      const filename = generateTimestampFilename(
                        `insights_data_${currentFile.filename.replace(/\.[^/.]+$/, "")}`,
                        'json'
                      );
                      downloadJSON(insights, filename);
                      toast.dismiss(loadingToast);
                      toast.success('Insights data downloaded as JSON!');
                    }
                  } catch (error) {
                    logger.error('Insights export failed', error);
                    toast.error('Failed to export insights');
                  }
                }}
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn-secondary"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </motion.button>
            </div>
          </div>

          {/* Executive Summary */}
          {insights.insights.executive_summary && (
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-black mb-3 flex items-center">
                <Lightbulb className="w-5 h-5 text-gray-600 mr-2" />
                Executive Summary
              </h4>
              <div className="bg-white/5 rounded-xl p-4">
                <p className="text-black/80 leading-relaxed">{insights.insights.executive_summary}</p>
              </div>
            </div>
          )}

          {/* Data Quality Assessment */}
          {insights.insights.data_quality_assessment && (
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-black mb-3 flex items-center">
                <CheckCircle className="w-5 h-5 text-gray-400 mr-2" />
                Data Quality Assessment
              </h4>
              <div className="bg-white/5 rounded-xl p-4">
                <p className="text-black/80 leading-relaxed">{insights.insights.data_quality_assessment}</p>
              </div>
            </div>
          )}

          {/* Key Findings */}
          {insights.insights.key_findings && insights.insights.key_findings.length > 0 && (
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-black mb-3 flex items-center">
                <Target className="w-5 h-5 text-gray-400 mr-2" />
                Key Findings
              </h4>
              <div className="space-y-2">
                {insights.insights.key_findings.map((finding: string, index: number) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start space-x-3 p-3 bg-white/5 rounded-lg"
                  >
                    <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 flex-shrink-0" />
                    <p className="text-black/80 text-sm">{finding}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {insights.insights.recommendations && insights.insights.recommendations.length > 0 && (
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-black mb-3 flex items-center">
                <Zap className="w-5 h-5 text-gray-400 mr-2" />
                Recommendations
              </h4>
              <div className="space-y-2">
                {insights.insights.recommendations.map((recommendation: string, index: number) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start space-x-3 p-3 bg-white/5 rounded-lg"
                  >
                    <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 flex-shrink-0" />
                    <p className="text-black/80 text-sm">{recommendation}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Next Steps */}
          {insights.insights.next_steps && insights.insights.next_steps.length > 0 && (
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-black mb-3 flex items-center">
                <ArrowRight className="w-5 h-5 text-gray-400 mr-2" />
                Next Steps
              </h4>
              <div className="space-y-2">
                {insights.insights.next_steps.map((step: string, index: number) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start space-x-3 p-3 bg-white/5 rounded-lg"
                  >
                    <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 flex-shrink-0" />
                    <p className="text-black/80 text-sm">{step}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Detailed Insights */}
          {insights.insights.detailed_insights && Object.keys(insights.insights.detailed_insights).length > 0 && (
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-black mb-3 flex items-center">
                <BookOpen className="w-5 h-5 text-gray-600 mr-2" />
                Detailed Analysis
              </h4>
              <div className="space-y-4">
                {Object.entries(insights.insights.detailed_insights).map(([key, value], index) => (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white/5 rounded-lg p-4"
                  >
                    <h5 className="text-black font-medium mb-2 capitalize">
                      {key.replace(/_/g, ' ')}
                    </h5>
                    <p className="text-black/80 text-sm leading-relaxed">{String(value)}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Statistical Significance */}
          {insights.insights.statistical_significance && Object.keys(insights.insights.statistical_significance).length > 0 && (
            <div>
              <h4 className="text-lg font-semibold text-black mb-3 flex items-center">
                <TrendingUp className="w-5 h-5 text-gray-600 mr-2" />
                Statistical Significance
              </h4>
              <div className="space-y-2">
                {Object.entries(insights.insights.statistical_significance).map(([key, value], index) => (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start space-x-3 p-3 bg-white/5 rounded-lg"
                  >
                    <div className="w-2 h-2 bg-purple-400 rounded-full mt-2 flex-shrink-0" />
                    <div>
                      <p className="text-black/60 text-xs capitalize">{key.replace(/_/g, ' ')}</p>
                      <p className="text-black/80 text-sm">{String(value)}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default Insights; 