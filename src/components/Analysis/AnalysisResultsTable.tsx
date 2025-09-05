import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, BarChart3, AlertCircle } from 'lucide-react';

interface AnalysisResult {
  [key: string]: any;
}

interface AnalysisResultsTableProps {
  results: AnalysisResult;
  title?: string;
}

const AnalysisResultsTable: React.FC<AnalysisResultsTableProps> = ({ 
  results, 
  title = "Analysis Results" 
}) => {
  // Helper function to format values
  const formatValue = (value: any): string => {
    if (typeof value === 'number') {
      if (value % 1 === 0) return value.toString();
      return value.toFixed(3);
    }
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (Array.isArray(value)) return value.join(', ');
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value, null, 2);
    }
    return String(value);
  };

  // Helper function to get icon based on metric type
  // Changed: Removed colorful icons, using consistent grey theme for HCI compliance
  const getMetricIcon = (key: string) => {
    const keyLower = key.toLowerCase();
    if (keyLower.includes('correlation') || keyLower.includes('trend')) {
      return <TrendingUp className="w-4 h-4 text-gray-600" />;
    }
    if (keyLower.includes('outlier') || keyLower.includes('anomaly')) {
      return <AlertCircle className="w-4 h-4 text-gray-600" />;
    }
    if (keyLower.includes('stat') || keyLower.includes('mean') || keyLower.includes('std')) {
      return <BarChart3 className="w-4 h-4 text-gray-600" />;
    }
    return null;
  };

  // Helper function to format key names for display
  const formatKey = (key: string): string => {
    return key
      .replace(/_/g, ' ')
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  };

  // Extract and organize data for table display
  const organizeData = (data: any): { section: string; items: Array<{ key: string; value: any }> }[] => {
    const sections: { section: string; items: Array<{ key: string; value: any }> }[] = [];

    // Basic Statistics
    const basicStats: Array<{ key: string; value: any }> = [];
    const correlations: Array<{ key: string; value: any }> = [];
    const outliers: Array<{ key: string; value: any }> = [];
    const tests: Array<{ key: string; value: any }> = [];
    const others: Array<{ key: string; value: any }> = [];

    Object.entries(data).forEach(([key, value]) => {
      const keyLower = key.toLowerCase();
      const item = { key, value };

      if (keyLower.includes('mean') || keyLower.includes('std') || keyLower.includes('count') || 
          keyLower.includes('min') || keyLower.includes('max') || keyLower.includes('median')) {
        basicStats.push(item);
      } else if (keyLower.includes('correlation')) {
        correlations.push(item);
      } else if (keyLower.includes('outlier')) {
        outliers.push(item);
      } else if (keyLower.includes('test') || keyLower.includes('p_value') || keyLower.includes('statistic')) {
        tests.push(item);
      } else {
        others.push(item);
      }
    });

    if (basicStats.length > 0) sections.push({ section: 'Basic Statistics', items: basicStats });
    if (correlations.length > 0) sections.push({ section: 'Correlations', items: correlations });
    if (outliers.length > 0) sections.push({ section: 'Outliers', items: outliers });
    if (tests.length > 0) sections.push({ section: 'Statistical Tests', items: tests });
    if (others.length > 0) sections.push({ section: 'Other Metrics', items: others });

    return sections;
  };

  const sections = organizeData(results);

  return (
    /* Changed: Added max height and proper scrolling for long analysis results */
    <div className="space-y-6 max-h-full">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-600">
          Detailed breakdown of your data analysis results
        </p>
      </div>

      {/* Changed: Wrapped sections in scrollable container for better UX */}
      <div className="space-y-4 overflow-y-auto">
        {sections.map((section, sectionIndex) => (
          <motion.div
            key={section.section}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: sectionIndex * 0.1 }}
            className="bg-gray-50 rounded-lg p-4"
          >
          <h4 className="font-medium text-gray-900 mb-3 text-sm uppercase tracking-wide">
            {section.section}
          </h4>
          
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Metric
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Value
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {section.items.map((item, index) => (
                  <motion.tr
                    key={item.key}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: (sectionIndex * 0.1) + (index * 0.05) }}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 text-sm">
                      <div className="flex items-center space-x-2">
                        {getMetricIcon(item.key)}
                        <span className="font-medium text-gray-900">
                          {formatKey(item.key)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      <span className="font-mono">
                        {formatValue(item.value)}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          </motion.div>
        ))}
      </div>

      {sections.length === 0 && (
        <div className="text-center py-8">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No analysis results available</p>
        </div>
      )}
    </div>
  );
};

export default AnalysisResultsTable;
