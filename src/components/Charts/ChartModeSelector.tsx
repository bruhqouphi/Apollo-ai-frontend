import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Image, Wand2 } from 'lucide-react';

interface ChartModeSelectorProps {
  selectedMode: 'auto' | 'interactive' | 'static';
  onModeChange: (mode: 'auto' | 'interactive' | 'static') => void;
  className?: string;
}

const ChartModeSelector: React.FC<ChartModeSelectorProps> = ({
  selectedMode,
  onModeChange,
  className = ""
}) => {
  const modes = [
    {
      id: 'auto' as const,
      name: 'Smart Auto',
      description: 'Automatically selects the best chart type',
      icon: Wand2,
      features: ['Intelligent selection', 'Optimized performance', 'Best practices'],
      recommended: true
    },
    {
      id: 'interactive' as const,
      name: 'Interactive',
      description: 'Zoomable, hover tooltips, clickable elements',
      icon: Zap,
      features: ['Zoom & pan', 'Hover tooltips', 'Click interactions'],
      recommended: false
    },
    {
      id: 'static' as const,
      name: 'Static Image',
      description: 'High-quality images for download and export',
      icon: Image,
      features: ['High resolution', 'PDF ready', 'Fast loading'],
      recommended: false
    }
  ];

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Chart Rendering Mode</h3>
        <p className="text-sm text-gray-600">
          Choose how your charts should be generated and displayed
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {modes.map((mode) => {
          const Icon = mode.icon;
          const isSelected = selectedMode === mode.id;
          
          return (
            <motion.div
              key={mode.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`relative cursor-pointer rounded-lg border-2 transition-all duration-200 ${
                isSelected 
                  ? 'border-gray-900 bg-gray-50 shadow-lg' 
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
              }`}
              onClick={() => onModeChange(mode.id)}
            >
              {/* Recommended Badge */}
              {mode.recommended && (
                <div className="absolute -top-2 -right-2 z-10">
                  <div className="bg-gray-900 text-white text-xs px-2 py-1 rounded-full shadow-lg">
                    Recommended
                  </div>
                </div>
              )}

              <div className="p-6">
                {/* Header */}
                <div className="flex items-center space-x-3 mb-4">
                  <div className={`p-3 rounded-lg ${
                    isSelected ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'
                  }`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className={`font-semibold ${
                      isSelected ? 'text-gray-900' : 'text-gray-800'
                    }`}>
                      {mode.name}
                    </h4>
                    <p className="text-sm text-gray-600">{mode.description}</p>
                  </div>
                </div>

                {/* Features */}
                <div className="space-y-2">
                  <h5 className="text-sm font-medium text-gray-800">Features:</h5>
                  <ul className="space-y-1">
                    {mode.features.map((feature, index) => (
                      <li key={index} className="flex items-center text-sm text-gray-600">
                        <div className={`w-1.5 h-1.5 rounded-full mr-2 ${
                          isSelected ? 'bg-gray-900' : 'bg-gray-400'
                        }`} />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Selection Indicator */}
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute bottom-4 right-4"
                  >
                    <div className="w-6 h-6 bg-gray-900 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full" />
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Mode Explanation */}
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <div className="flex items-start space-x-3">
          <div className="p-2 bg-white rounded-lg shadow-sm">
            {selectedMode === 'auto' && <Wand2 className="w-5 h-5 text-gray-600" />}
            {selectedMode === 'interactive' && <Zap className="w-5 h-5 text-gray-600" />}
            {selectedMode === 'static' && <Image className="w-5 h-5 text-gray-600" />}
          </div>
          <div className="flex-1">
            <h4 className="font-medium text-gray-900 mb-1">
              {modes.find(m => m.id === selectedMode)?.name} Mode
            </h4>
            <p className="text-sm text-gray-600">
              {selectedMode === 'auto' && 
                'The system will automatically choose between interactive and static rendering based on chart type, data size, and complexity for optimal user experience.'
              }
              {selectedMode === 'interactive' && 
                'Charts will be rendered using Plotly with full interactivity. Perfect for data exploration and presentations where users need to interact with the data.'
              }
              {selectedMode === 'static' && 
                'Charts will be rendered as high-quality PNG images using Matplotlib or Seaborn. Ideal for reports, documents, and when you need consistent, print-ready visuals.'
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChartModeSelector;

