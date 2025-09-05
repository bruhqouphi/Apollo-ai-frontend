import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  BarChart3,
  AlertCircle,
  Activity,
  FileText,
  Database,
  Target,
  Zap,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

interface DetailedAnalysisViewProps {
  results: any;
  title?: string;
}

const DetailedAnalysisView: React.FC<DetailedAnalysisViewProps> = ({
  results,
  title = "Detailed Analysis Results"
}) => {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['complete-analysis-data', 'dataset-overview']));

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  // Format numbers appropriately
  const formatNumber = (value: any, decimals: number = 2): string => {
    if (typeof value !== 'number' || isNaN(value)) return String(value || 'N/A');
    if (value % 1 === 0) return value.toString();
    return value.toFixed(decimals);
  };

  // Format percentages
  const formatPercentage = (value: any): string => {
    if (typeof value !== 'number' || isNaN(value)) return 'N/A';
    return `${(value * 100).toFixed(1)}%`;
  };

  // Format currency values
  const formatCurrency = (value: any): string => {
    if (typeof value !== 'number' || isNaN(value)) return String(value || 'N/A');
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(value);
  };

  // Format large numbers with K/M/B suffixes
  const formatLargeNumber = (value: any): string => {
    if (typeof value !== 'number' || isNaN(value)) return String(value || 'N/A');

    const suffixes = ['', 'K', 'M', 'B', 'T'];
    let suffixIndex = 0;
    let formattedValue = value;

    while (formattedValue >= 1000 && suffixIndex < suffixes.length - 1) {
      formattedValue /= 1000;
      suffixIndex++;
    }

    return `${formattedValue.toFixed(1)}${suffixes[suffixIndex]}`;
  };

  // Format dates
  const formatDate = (value: any): string => {
    if (!value) return 'N/A';
    try {
      const date = new Date(value);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return String(value);
    }
  };

  // Smart value formatter based on context
  const formatValue = (value: any, context?: string): string => {
    if (value === null || value === undefined) return 'N/A';

    // Handle arrays
    if (Array.isArray(value)) {
      return value.length > 3 ? `${value.slice(0, 3).join(', ')}...` : value.join(', ');
    }

    // Handle objects
    if (typeof value === 'object') {
      return JSON.stringify(value);
    }

    // Handle booleans
    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }

    // Handle strings that might be percentages
    if (typeof value === 'string' && value.includes('%')) {
      return value;
    }

    // Context-based formatting
    if (context?.toLowerCase().includes('price') ||
        context?.toLowerCase().includes('cost') ||
        context?.toLowerCase().includes('revenue') ||
        context?.toLowerCase().includes('sales')) {
      return formatCurrency(value);
    }

    if (context?.toLowerCase().includes('rate') ||
        context?.toLowerCase().includes('percentage') ||
        context?.toLowerCase().includes('percent')) {
      return formatPercentage(value);
    }

    if (context?.toLowerCase().includes('count') ||
        context?.toLowerCase().includes('records') ||
        context?.toLowerCase().includes('rows')) {
      return formatLargeNumber(value);
    }

    if (context?.toLowerCase().includes('date')) {
      return formatDate(value);
    }

    // Default number formatting
    if (typeof value === 'number') {
      if (value > 1000000) return formatLargeNumber(value);
      if (value < 0.01 && value > 0) return value.toExponential(2);
      return formatNumber(value);
    }

    return String(value);
  };

  // Extract all data from results for comprehensive display
  const getDatasetOverview = () => {
    const overview = results?.analysis_results?.executive_summary?.dataset_overview ||
                     results?.summary?.dataset_overview ||
                     results?.dataset_overview;

    if (!overview) return null;

    return {
      total_records: overview.total_records || overview.row_count,
      total_columns: overview.total_columns || overview.column_count,
      data_types: overview.data_types || overview.column_types || {},
      missing_data_rate: overview.missing_data_rate || 0,
      duplicate_rate: overview.duplicate_rate || 0
    };
  };

  const getNumericalStats = () => {
    return results?.analysis_results?.numerical_stats ||
           results?.numerical_statistics ||
           [];
  };

  const getCategoricalStats = () => {
    return results?.analysis_results?.categorical_stats ||
           results?.categorical_statistics ||
           [];
  };

  const getCorrelationData = () => {
    return results?.analysis_results?.correlation_analysis?.correlation_matrix ||
           results?.correlation_matrix ||
           {};
  };

  const getSignificantCorrelations = () => {
    return results?.analysis_results?.correlation_analysis?.significant_correlations ||
           results?.significant_correlations ||
           [];
  };

  const getOutlierData = () => {
    return results?.analysis_results?.anomaly_detection ||
           results?.outlier_analysis ||
           {};
  };

  // Get all detailed analysis data
  const getAllAnalysisData = () => {
    return results?.analysis_results || results || {};
  };

  const datasetOverview = getDatasetOverview();
  const numericalStats = getNumericalStats();
  const categoricalStats = getCategoricalStats();
  const correlationData = getCorrelationData();
  const significantCorrelations = getSignificantCorrelations();
  const outlierData = getOutlierData();
  const allAnalysisData = getAllAnalysisData();

  const sections = [
    {
      id: 'complete-analysis-data',
      title: 'Complete Analysis Data',
      icon: FileText,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      data: allAnalysisData,
      render: (data: any) => {
        // Convert the complete analysis data to a flat key-value structure with clean names
        const flattenObject = (obj: any, prefix = ''): Array<{ key: string; value: any; originalKey: string }> => {
          const result: Array<{ key: string; value: any; originalKey: string }> = [];

          Object.entries(obj).forEach(([key, value]) => {
            const fullKey = prefix ? `${prefix}.${key}` : key;

            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
              // Recursively flatten nested objects
              result.push(...flattenObject(value, fullKey));
            } else {
              // Create user-friendly key name
              const cleanKey = createCleanKeyName(fullKey);
              result.push({ key: cleanKey, value, originalKey: fullKey });
            }
          });

          return result;
        };

        // Create clean, user-friendly key names
        const createCleanKeyName = (fullKey: string): string => {
          // Remove common prefixes
          let cleanKey = fullKey
            .replace(/^analysis_results\./, '')
            .replace(/^executive_summary\./, '')
            .replace(/^dataset_overview\./, '')
            .replace(/^numerical_stats\./, '')
            .replace(/^categorical_stats\./, '')
            .replace(/^correlation_analysis\./, '')
            .replace(/^anomaly_detection\./, '')
            .replace(/^business_insights\./, '')
            .replace(/^recommendations\./, '')
            .replace(/^data_quality_assessment\./, '');

          // Handle array indices - convert to more readable format
          cleanKey = cleanKey.replace(/\.(\d+)\./g, ' (Item $1).');
          cleanKey = cleanKey.replace(/\.(\d+)$/g, ' (Item $1)');

          // Convert snake_case to Title Case
          cleanKey = cleanKey
            .split('.')
            .map(part => part
              .replace(/_/g, ' ')
              .replace(/\b\w/g, l => l.toUpperCase())
            )
            .join(' → ');

          // Handle special cases
          cleanKey = cleanKey
            .replace(/Total Records/g, 'Total Records')
            .replace(/Total Columns/g, 'Total Columns')
            .replace(/Missing Data Rate/g, 'Missing Data Rate')
            .replace(/Duplicate Rate/g, 'Duplicate Rate')
            .replace(/Overall Score/g, 'Overall Score')
            .replace(/Business Impact/g, 'Business Impact')
            .replace(/Confidence Level/g, 'Confidence Level');

          return cleanKey;
        };

        const flattenedData = flattenObject(data);

        return (
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <h4 className="text-blue-900 font-semibold mb-2">📋 All Analysis Results</h4>
              <p className="text-blue-800 text-sm">
                Complete breakdown of all analysis data in tabular format (same information as JSON but easier to read)
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse bg-white">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                      Metric Name (Clean Display)
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                      Value
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {flattenedData.slice(0, 200).map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 border-b max-w-xs" title={item.originalKey}>
                        <div className="text-sm">{item.key}</div>
                        <div className="text-xs text-gray-500 mt-1 font-mono truncate max-w-xs" title={item.originalKey}>
                          {item.originalKey}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 border-b">
                        <span className="font-mono text-sm">
                          {formatValue(item.value, item.key)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {flattenedData.length > 200 && (
              <div className="text-center text-gray-500 text-sm mt-4">
                Showing first 200 metrics. Total: {flattenedData.length} metrics available.
              </div>
            )}
          </div>
        );
      }
    },
    {
      id: 'dataset-overview',
      title: 'Dataset Overview',
      icon: Database,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      data: datasetOverview,
      render: (data: any) => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white rounded-lg border">
              <div>
                <div className="text-2xl font-bold text-gray-900">{data.total_records?.toLocaleString() || 'N/A'}</div>
                <div className="text-sm text-gray-600">Total Records</div>
              </div>
              <FileText className="w-8 h-8 text-blue-500" />
            </div>
            <div className="flex items-center justify-between p-4 bg-white rounded-lg border">
              <div>
                <div className="text-2xl font-bold text-gray-900">{data.total_columns || 'N/A'}</div>
                <div className="text-sm text-gray-600">Total Columns</div>
              </div>
              <BarChart3 className="w-8 h-8 text-blue-500" />
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white rounded-lg border">
              <div>
                <div className="text-2xl font-bold text-gray-900">{formatPercentage(data.missing_data_rate)}</div>
                <div className="text-sm text-gray-600">Missing Data Rate</div>
              </div>
              <AlertCircle className="w-8 h-8 text-orange-500" />
            </div>
            <div className="flex items-center justify-between p-4 bg-white rounded-lg border">
              <div>
                <div className="text-2xl font-bold text-gray-900">{formatPercentage(data.duplicate_rate)}</div>
                <div className="text-sm text-gray-600">Duplicate Rate</div>
              </div>
              <Target className="w-8 h-8 text-red-500" />
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'numerical-statistics',
      title: 'Numerical Statistics',
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      data: numericalStats,
      render: (data: any[]) => (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Column</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Count</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Mean</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Median</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Std Dev</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Min</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Max</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Outliers</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.slice(0, 20).map((stat: any, index: number) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900 border-b">{stat.column || stat.variable}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 border-b">{formatValue(stat.count || stat.n, 'count')}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 border-b font-mono">{formatValue(stat.mean)}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 border-b font-mono">{formatValue(stat.median)}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 border-b font-mono">{formatValue(stat.std)}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 border-b font-mono">{formatValue(stat.min)}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 border-b font-mono">{formatValue(stat.max)}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 border-b">{formatValue(stat.outlier_count || 0, 'count')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    },
    {
      id: 'categorical-statistics',
      title: 'Categorical Statistics',
      icon: BarChart3,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      data: categoricalStats,
      render: (data: any[]) => (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Column</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Unique Values</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Most Frequent</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Frequency</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Mode %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.slice(0, 20).map((stat: any, index: number) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900 border-b">{stat.column || stat.variable}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 border-b">{formatValue(stat.unique_count || stat.n_unique, 'count')}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 border-b">{stat.most_frequent || stat.mode}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 border-b">{formatValue(stat.most_frequent_count || stat.mode_count, 'count')}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 border-b font-mono">{formatValue(stat.mode_percentage, 'percentage')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    },
    {
      id: 'correlations',
      title: 'Correlations',
      icon: Activity,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      data: significantCorrelations,
      render: (data: any[]) => (
        <div className="space-y-6">
          {data.length > 0 && (
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Significant Correlations</h4>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Variable 1</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Variable 2</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Correlation</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Strength</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">Direction</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {data.slice(0, 20).map((corr: any, index: number) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900 border-b">{corr.variable_1 || corr.var1}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900 border-b">{corr.variable_2 || corr.var2}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 border-b font-mono">{formatNumber(Math.abs(corr.correlation))}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 border-b">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            Math.abs(corr.correlation) > 0.8 ? 'bg-red-100 text-red-800' :
                            Math.abs(corr.correlation) > 0.6 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {Math.abs(corr.correlation) > 0.8 ? 'Strong' :
                             Math.abs(corr.correlation) > 0.6 ? 'Moderate' : 'Weak'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 border-b">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            (corr.correlation || 0) > 0 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {(corr.correlation || 0) > 0 ? 'Positive' : 'Negative'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {Object.keys(correlationData).length > 0 && (
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Correlation Matrix</h4>
              <div className="text-sm text-gray-600">
                <p>Correlation matrix data is available. Full matrix visualization can be viewed in the Charts section.</p>
              </div>
            </div>
          )}
        </div>
      )
    },
    {
      id: 'outliers',
      title: 'Outlier Analysis',
      icon: AlertCircle,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200',
      data: outlierData,
      render: (data: any) => (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-4 rounded-lg border">
              <div className="text-2xl font-bold text-gray-900">{formatValue(data.total_anomalies || 0, 'count')}</div>
              <div className="text-sm text-gray-600">Total Anomalies</div>
            </div>
            <div className="bg-white p-4 rounded-lg border">
              <div className="text-2xl font-bold text-gray-900 font-mono">{formatValue(data.anomaly_percentage, 'percentage')}</div>
              <div className="text-sm text-gray-600">Anomaly Rate</div>
            </div>
            <div className="bg-white p-4 rounded-lg border">
              <div className="text-2xl font-bold text-gray-900">{data.severity || 'N/A'}</div>
              <div className="text-sm text-gray-600">Severity Level</div>
            </div>
          </div>

          {data.recommendation && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-semibold text-yellow-900 mb-2">Recommendation</h4>
              <p className="text-yellow-800">{data.recommendation}</p>
            </div>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
        <p className="text-gray-600">Comprehensive analysis results organized for easy reading</p>
      </div>

      <div className="space-y-4">
        {sections.map((section, index) => {
          const IconComponent = section.icon;
          const isExpanded = expandedSections.has(section.id);

          if (!section.data || (Array.isArray(section.data) && section.data.length === 0)) {
            return null;
          }

          return (
            <motion.div
              key={section.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`border rounded-xl overflow-hidden ${section.borderColor}`}
            >
              <button
                onClick={() => toggleSection(section.id)}
                className={`w-full flex items-center justify-between p-6 ${section.bgColor} hover:bg-opacity-80 transition-colors`}
              >
                <div className="flex items-center space-x-3">
                  <IconComponent className={`w-6 h-6 ${section.color}`} />
                  <h3 className="text-lg font-semibold text-gray-900">{section.title}</h3>
                </div>
                {isExpanded ? (
                  <ChevronDown className="w-5 h-5 text-gray-500" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-gray-500" />
                )}
              </button>

              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="px-6 pb-6"
                >
                  {section.render(section.data)}
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {sections.every(section => !section.data || (Array.isArray(section.data) && section.data.length === 0)) && (
        <div className="text-center py-12">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Analysis Data Available</h3>
          <p className="text-gray-600">Analysis results could not be processed or are not available for display.</p>
        </div>
      )}
    </div>
  );
};

export default DetailedAnalysisView;
