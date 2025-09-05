import React from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Target, 
  Brain, 
  BarChart3,
  DollarSign,
  Clock,
  Users,
  Shield
} from 'lucide-react';

interface EnhancedAnalysisResultsProps {
  results: any;
}

const EnhancedAnalysisResults: React.FC<EnhancedAnalysisResultsProps> = ({ results }) => {
  if (!results) return null;

  const executiveSummary = results.analysis_results?.executive_summary;
  const businessInsights = results.analysis_results?.business_insights;
  const recommendations = results.analysis_results?.recommendations || [];
  const dataQuality = results.analysis_results?.data_quality_assessment;
  const roiPotential = results.analysis_results?.roi_potential;
  const confidence = results.confidence_level || 85;

  return (
    <div className="space-y-6">
      {/* Executive Dashboard */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <Brain className="w-6 h-6 mr-2 text-blue-600" />
            Executive Summary
          </h2>
          <div className="flex items-center space-x-2">
            <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
              {confidence}% Confidence
            </div>
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg border">
            <div className="flex items-center">
              <BarChart3 className="w-5 h-5 text-blue-500 mr-2" />
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {executiveSummary?.dataset_overview?.total_records?.toLocaleString() || 'N/A'}
                </div>
                <div className="text-sm text-gray-600">Records</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border">
            <div className="flex items-center">
              <Shield className="w-5 h-5 text-green-500 mr-2" />
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {dataQuality?.overall_score || 'N/A'}%
                </div>
                <div className="text-sm text-gray-600">Data Quality</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border">
            <div className="flex items-center">
              <DollarSign className="w-5 h-5 text-yellow-500 mr-2" />
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {results.business_impact_score || 'N/A'}
                </div>
                <div className="text-sm text-gray-600">Business Impact</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border">
            <div className="flex items-center">
              <Target className="w-5 h-5 text-purple-500 mr-2" />
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {results.actionability_score || 'N/A'}
                </div>
                <div className="text-sm text-gray-600">Actionability</div>
              </div>
            </div>
          </div>
        </div>

        {/* Key Findings */}
        {executiveSummary?.key_findings && (
          <div className="bg-white rounded-lg p-4 border">
            <h3 className="font-semibold text-gray-900 mb-3">Key Findings</h3>
            <div className="space-y-2">
              {executiveSummary.key_findings.map((finding: string, index: number) => (
                <div key={index} className="flex items-start">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700 text-sm">{finding}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>

      {/* Business Intelligence */}
      {businessInsights && Object.keys(businessInsights).length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white border border-gray-200 rounded-xl p-6"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
            Business Intelligence
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            {Object.entries(businessInsights).map(([key, value]: [string, any]) => {
              if (!value || (Array.isArray(value) && value.length === 0)) return null;
              
              return (
                <div key={key} className="border border-gray-100 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2 capitalize">
                    {key.replace(/_/g, ' ')}
                  </h3>
                  {Array.isArray(value) ? (
                    <ul className="space-y-1">
                      {value.slice(0, 3).map((item: any, index: number) => (
                        <li key={index} className="text-sm text-gray-600 flex items-start">
                          <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2 mt-2 flex-shrink-0"></span>
                          {typeof item === 'string' ? item : JSON.stringify(item)}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-600">
                      {typeof value === 'string' ? value : JSON.stringify(value)}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* ROI Potential */}
      {roiPotential && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <DollarSign className="w-5 h-5 mr-2 text-green-600" />
            ROI Potential Analysis
          </h2>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-4 border">
              <h3 className="font-medium text-gray-900 mb-2">ROI Level</h3>
              <div className={`text-2xl font-bold ${
                roiPotential.roi_level === 'high' ? 'text-green-600' :
                roiPotential.roi_level === 'medium' ? 'text-yellow-600' : 'text-red-600'
              }`}>
                {roiPotential.roi_level?.toUpperCase() || 'N/A'}
              </div>
              <div className="text-sm text-gray-600 mt-1">
                Score: {roiPotential.roi_score || 'N/A'}
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 border">
              <h3 className="font-medium text-gray-900 mb-2">Expected Timeframe</h3>
              <div className="text-lg font-semibold text-gray-900">
                {roiPotential.expected_timeframe || 'N/A'}
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 border">
              <h3 className="font-medium text-gray-900 mb-2">Expected Return</h3>
              <div className="text-lg font-semibold text-green-600">
                {roiPotential.expected_return_multiple || 'N/A'}
              </div>
            </div>
          </div>

          {roiPotential.investment_areas && roiPotential.investment_areas.length > 0 && (
            <div className="mt-4 bg-white rounded-lg p-4 border">
              <h3 className="font-medium text-gray-900 mb-2">Investment Areas</h3>
              <div className="flex flex-wrap gap-2">
                {roiPotential.investment_areas.map((area: string, index: number) => (
                  <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                    {area.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                  </span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Priority Recommendations */}
      {recommendations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white border border-gray-200 rounded-xl p-6"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <Target className="w-5 h-5 mr-2 text-orange-600" />
            Priority Recommendations
          </h2>

          <div className="space-y-4">
            {recommendations.slice(0, 5).map((rec: any, index: number) => (
              <div
                key={index}
                className={`border rounded-lg p-4 ${
                  rec.impact === 'high' ? 'border-red-200 bg-red-50' :
                  rec.impact === 'medium' ? 'border-yellow-200 bg-yellow-50' :
                  'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <span className={`w-2 h-2 rounded-full mr-2 ${
                        rec.impact === 'high' ? 'bg-red-500' :
                        rec.impact === 'medium' ? 'bg-yellow-500' : 'bg-gray-500'
                      }`}></span>
                      <h3 className="font-semibold text-gray-900">{rec.title}</h3>
                      <div className="ml-auto flex space-x-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          rec.impact === 'high' ? 'bg-red-100 text-red-800' :
                          rec.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {rec.impact?.toUpperCase() || 'MEDIUM'} IMPACT
                        </span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          rec.effort === 'low' ? 'bg-green-100 text-green-800' :
                          rec.effort === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {rec.effort?.toUpperCase() || 'MEDIUM'} EFFORT
                        </span>
                      </div>
                    </div>
                    <p className="text-gray-700 text-sm mb-2">{rec.description}</p>
                    {rec.action && (
                      <div className="text-sm text-gray-600 bg-white rounded p-2 border-l-4 border-blue-500">
                        <strong>Action:</strong> {rec.action}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Data Quality Assessment */}
      {dataQuality && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white border border-gray-200 rounded-xl p-6"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <Shield className="w-5 h-5 mr-2 text-blue-600" />
            Data Quality Assessment
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Overall Score</h3>
              <div className="flex items-center">
                <div className="flex-1 bg-gray-200 rounded-full h-4 mr-3">
                  <div
                    className={`h-4 rounded-full ${
                      dataQuality.overall_score >= 80 ? 'bg-green-500' :
                      dataQuality.overall_score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(dataQuality.overall_score, 100)}%` }}
                  ></div>
                </div>
                <span className="text-lg font-bold text-gray-900">
                  {dataQuality.overall_score}%
                </span>
              </div>
            </div>

            {dataQuality.quality_issues && dataQuality.quality_issues.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Quality Issues</h3>
                <div className="space-y-2">
                  {dataQuality.quality_issues.slice(0, 3).map((issue: string, index: number) => (
                    <div key={index} className="flex items-start">
                      <AlertTriangle className="w-4 h-4 text-yellow-500 mr-2 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{issue}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default EnhancedAnalysisResults;
