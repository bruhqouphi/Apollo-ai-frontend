import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Search, X } from 'lucide-react';

interface Column {
  name: string;
  type: string;
  sample_values?: any[];
}

interface ColumnSelectorProps {
  columns: Column[];
  selectedColumns: string[];
  onColumnToggle: (columnName: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
  maxSelection?: number;
  title?: string;
  subtitle?: string;
}

const ColumnSelector: React.FC<ColumnSelectorProps> = ({
  columns,
  selectedColumns,
  onColumnToggle,
  onSelectAll,
  onClearAll,
  maxSelection,
  title = "Select Columns",
  subtitle = "Choose which columns to include in your visualization"
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredColumns = columns.filter(column =>
    column.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Changed: Removed colorful badges, using consistent grey theme for HCI compliance
  const getColumnTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'int64':
      case 'float64':
      case 'number':
        return 'bg-gray-200 text-gray-800';
      case 'object':
      case 'string':
        return 'bg-gray-100 text-gray-700';
      case 'datetime':
      case 'date':
        return 'bg-gray-100 text-gray-600';
      case 'bool':
      case 'boolean':
        return 'bg-gray-50 text-gray-600';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getColumnTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'int64':
      case 'float64':
      case 'number':
        return '123';
      case 'object':
      case 'string':
        return 'Aa';
      case 'datetime':
      case 'date':
        return '📅';
      case 'bool':
      case 'boolean':
        return '✓';
      default:
        return '?';
    }
  };

  return (
    /* Changed: Improved container for better scrolling within modal */
    <div className="bg-white rounded-lg p-6 h-full flex flex-col">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-600 mb-4">{subtitle}</p>
        
        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search columns..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500 text-sm"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center">
          <div className="flex space-x-2">
            <button
              onClick={onSelectAll}
              className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
              Select All
            </button>
            <span className="text-gray-300">•</span>
            <button
              onClick={onClearAll}
              className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
              Clear All
            </button>
          </div>
          <div className="text-sm text-gray-500">
            {selectedColumns.length} selected
            {maxSelection && ` (max ${maxSelection})`}
          </div>
        </div>
      </div>

      {/* Changed: Improved column list scrolling for better UX */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="space-y-2">
        {filteredColumns.map((column, index) => {
          const isSelected = selectedColumns.includes(column.name);
          const isDisabled = maxSelection && !isSelected && selectedColumns.length >= maxSelection;

          return (
            <motion.div
              key={column.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-gray-50 border-gray-300'
                  : isDisabled
                  ? 'bg-gray-50 border-gray-200 opacity-50 cursor-not-allowed'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
              onClick={() => !isDisabled && onColumnToggle(column.name)}
            >
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                {/* Checkbox */}
                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                  isSelected
                    ? 'bg-gray-900 border-gray-900'
                    : 'border-gray-300'
                }`}>
                  {isSelected && <Check className="w-3 h-3 text-white" />}
                </div>

                {/* Column Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-900 truncate">
                      {column.name}
                    </span>
                    <span className={`px-2 py-1 text-xs rounded-full font-medium ${getColumnTypeColor(column.type)}`}>
                      {getColumnTypeIcon(column.type)} {column.type}
                    </span>
                  </div>
                  
                  {/* Sample Values */}
                  {column.sample_values && column.sample_values.length > 0 && (
                    <div className="text-xs text-gray-500 mt-1 truncate">
                      Sample: {column.sample_values.slice(0, 3).join(', ')}
                      {column.sample_values.length > 3 && '...'}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
        </div>
      </div>

      {filteredColumns.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          {searchTerm ? 'No columns match your search' : 'No columns available'}
        </div>
      )}
    </div>
  );
};

export default ColumnSelector;
