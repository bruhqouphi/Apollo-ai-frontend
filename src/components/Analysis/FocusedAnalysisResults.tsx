import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, AlertCircle, Activity, Zap, ArrowRight, Award, Target } from 'lucide-react';

interface FocusedAnalysisResultsProps {
  results: any;
  analysisType: string;
}

const FocusedAnalysisResults: React.FC<FocusedAnalysisResultsProps> = ({ results, analysisType }) => {
  if (!results) return null;

  const renderQuickAnalysis = () => (
    <div className="space-y-6">
      {/* Executive Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-6"
      >
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Executive Summary</h3>
            <p className="text-gray-600">Key insights at a glance</p>
          </div>
        </div>
        
        <div className="bg-white/60 rounded-lg p-4">
          <p className="text-gray-800 leading-relaxed">
            {results.analysis_results?.executive_summary?.overview || 
             results.summary?.executive_summary || 
             'Comprehensive analysis completed successfully with actionable insights.'}
          </p>
        </div>
      </motion.div>

      {/* Key Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid md:grid-cols-3 gap-4"
      >
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Award className="w-5 h-5 text-blue-600" />
            <span className="font-semibold text-gray-900">Data Quality</span>
          </div>
          <div className="text-2xl font-bold text-blue-600">
            {Math.round(results.analysis_results?.data_quality_assessment?.overall_score || 
                      results.summary?.data_quality_score || 85)}%
          </div>
          <p className="text-sm text-gray-600">Overall quality score</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Target className="w-5 h-5 text-green-600" />
            <span className="font-semibold text-gray-900">Business Impact</span>
          </div>
          <div className="text-2xl font-bold text-green-600">
            {Math.round(results.business_impact_score || 75)}%
          </div>
          <p className="text-sm text-gray-600">Potential value</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <TrendingUp className="w-5 h-5 text-purple-600" />
            <span className="font-semibold text-gray-900">Confidence</span>
          </div>
          <div className="text-2xl font-bold text-purple-600">
            {results.confidence_level === 'high' ? '95%' : 
             results.confidence_level === 'medium' ? '75%' : '60%'}
          </div>
          <p className="text-sm text-gray-600">Analysis reliability</p>
        </div>
      </motion.div>

      {/* Top Recommendations */}
      {results.analysis_results?.recommendations && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white border border-gray-200 rounded-xl p-6"
        >
          <h3 className="text-lg font-bold text-gray-900 mb-4">🎯 Priority Recommendations</h3>
          <div className="space-y-3">
            {results.analysis_results.recommendations.slice(0, 3).map((rec: any, index: number) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                  rec.priority === 'high' ? 'bg-red-500' : 
                  rec.priority === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                }`}>
                  {index + 1}
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{rec.title}</h4>
                  <p className="text-sm text-gray-600">{rec.description}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 mt-1" />
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );

  const renderStatisticalAnalysis = () => (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border border-gray-200 rounded-xl p-6"
      >
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Statistical Summary</h3>
            <p className="text-gray-600">Detailed statistical analysis</p>
          </div>
        </div>

        {/* Numerical Statistics */}
        {results.analysis_results?.numerical_stats && (
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-900">📊 Numerical Variables</h4>
            <div className="grid gap-4">
              {results.analysis_results.numerical_stats.slice(0, 4).map((stat: any, index: number) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4">
                  <h5 className="font-medium text-gray-900 mb-3">{stat.column}</h5>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div>
                      <span className="text-gray-600">Mean:</span>
                      <span className="ml-2 font-semibold">{typeof stat.mean === 'number' ? stat.mean.toFixed(2) : stat.mean}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Median:</span>
                      <span className="ml-2 font-semibold">{typeof stat.median === 'number' ? stat.median.toFixed(2) : stat.median}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Std Dev:</span>
                      <span className="ml-2 font-semibold">{typeof stat.std === 'number' ? stat.std.toFixed(2) : stat.std}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Range:</span>
                      <span className="ml-2 font-semibold">{typeof stat.range === 'number' ? stat.range.toFixed(2) : stat.range}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Categorical Statistics */}
        {results.analysis_results?.categorical_stats && (
          <div className="space-y-4 mt-6">
            <h4 className="font-semibold text-gray-900">📝 Categorical Variables</h4>
            <div className="grid gap-4">
              {results.analysis_results.categorical_stats.slice(0, 3).map((stat: any, index: number) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4">
                  <h5 className="font-medium text-gray-900 mb-3">{stat.column}</h5>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-600">Unique Values:</span>
                      <span className="ml-2 font-semibold">{stat.unique_count}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Most Frequent:</span>
                      <span className="ml-2 font-semibold">{stat.most_frequent}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );

  const renderCorrelationAnalysis = () => (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border border-gray-200 rounded-xl p-6"
      >
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Correlation Analysis</h3>
            <p className="text-gray-600">Relationships between variables</p>
          </div>
        </div>

        {/* Strong Correlations */}
        {results.analysis_results?.correlation_analysis?.significant_correlations && (
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-900">🔗 Strong Correlations</h4>
            <div className="space-y-3">
              {results.analysis_results.correlation_analysis.significant_correlations.slice(0, 5).map((corr: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <span className="font-medium text-gray-900">
                      {corr.variable_1} ↔ {corr.variable_2}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-1 rounded text-sm font-medium ${
                      Math.abs(corr.correlation) > 0.7 ? 'bg-red-100 text-red-800' :
                      Math.abs(corr.correlation) > 0.5 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {(corr.correlation * 100).toFixed(0)}%
                    </span>
                    <span className="text-sm text-gray-600">
                      {corr.correlation > 0 ? 'Positive' : 'Negative'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Correlation Insights */}
        {results.analysis_results?.correlation_analysis?.insights && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
            <h4 className="font-semibold text-blue-900 mb-2">💡 Key Insights</h4>
            <ul className="space-y-1 text-blue-800">
              {results.analysis_results.correlation_analysis.insights.slice(0, 3).map((insight: string, index: number) => (
                <li key={index} className="flex items-start space-x-2">
                  <span className="text-blue-600 mt-1">•</span>
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </motion.div>
    </div>
  );

  const renderOutlierDetection = () => (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border border-gray-200 rounded-xl p-6"
      >
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Outlier Detection</h3>
            <p className="text-gray-600">Unusual data points and anomalies</p>
          </div>
        </div>

        {/* Outlier Summary */}
        {results.analysis_results?.anomaly_detection && (
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <AlertCircle className="w-5 h-5 text-orange-600" />
                  <span className="font-semibold text-orange-900">Total Anomalies</span>
                </div>
                <div className="text-2xl font-bold text-orange-600">
                  {results.analysis_results.anomaly_detection.total_anomalies || 0}
                </div>
                <p className="text-sm text-orange-700">
                  {results.analysis_results.anomaly_detection.anomaly_percentage?.toFixed(1) || 0}% of data
                </p>
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-gray-600" />
                  <span className="font-semibold text-gray-900">Severity Level</span>
                </div>
                <div className={`text-2xl font-bold ${
                  results.analysis_results.anomaly_detection.severity === 'high' ? 'text-red-600' :
                  results.analysis_results.anomaly_detection.severity === 'moderate' ? 'text-yellow-600' :
                  'text-green-600'
                }`}>
                  {results.analysis_results.anomaly_detection.severity || 'Low'}
                </div>
                <p className="text-sm text-gray-600">Risk assessment</p>
              </div>
            </div>

            {/* Outlier Recommendations */}
            {results.analysis_results.anomaly_detection.recommendation && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-semibold text-yellow-900 mb-2">⚠️ Recommendation</h4>
                <p className="text-yellow-800">{results.analysis_results.anomaly_detection.recommendation}</p>
              </div>
            )}
          </div>
        )}

        {/* Variable-specific outliers */}
        {results.analysis_results?.numerical_stats && (
          <div className="space-y-4 mt-6">
            <h4 className="font-semibold text-gray-900">📊 Outliers by Variable</h4>
            <div className="grid gap-3">
              {results.analysis_results.numerical_stats
                .filter((stat: any) => stat.outlier_count > 0)
                .slice(0, 4)
                .map((stat: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-900">{stat.column}</span>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm text-gray-600">{stat.outlier_count} outliers</span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      (stat.outlier_count / stat.count) > 0.1 ? 'bg-red-100 text-red-800' :
                      (stat.outlier_count / stat.count) > 0.05 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {((stat.outlier_count / stat.count) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );

  switch (analysisType) {
    case 'comprehensive':
      return renderQuickAnalysis();
    case 'statistical':
      return renderStatisticalAnalysis();
    case 'correlation':
      return renderCorrelationAnalysis();
    case 'outliers':
      return renderOutlierDetection();
    default:
      return renderQuickAnalysis();
  }
};

export default FocusedAnalysisResults;
