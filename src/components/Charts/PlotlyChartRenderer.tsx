import React, { useEffect, useRef } from 'react';
import { AlertCircle } from 'lucide-react';
import { logger } from '../../utils/logger';

// Plotly will be loaded dynamically to reduce bundle size
declare global {
  interface Window {
    Plotly: any;
  }
}

interface PlotlyChartRendererProps {
  chartData: any;
  className?: string;
}

const PlotlyChartRenderer: React.FC<PlotlyChartRendererProps> = ({ 
  chartData, 
  className = "" 
}) => {
  const plotRef = useRef<HTMLDivElement>(null);
  const [plotlyLoaded, setPlotlyLoaded] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Load Plotly dynamically
  useEffect(() => {
    const loadPlotly = async () => {
      try {
        if (window.Plotly) {
          setPlotlyLoaded(true);
          return;
        }

        // Load Plotly from CDN
        const script = document.createElement('script');
        script.src = 'https://cdn.plot.ly/plotly-latest.min.js';
        script.onload = () => {
          setPlotlyLoaded(true);
        };
        script.onerror = () => {
          setError('Failed to load Plotly library');
        };
        document.head.appendChild(script);
      } catch (err) {
        setError('Failed to initialize Plotly');
      }
    };

    loadPlotly();
  }, []);

  // Render chart when Plotly is loaded and data is available
  useEffect(() => {
    if (!plotlyLoaded || !chartData || !plotRef.current) return;

    try {
      let plotData, layout, config;

      // Handle different chart data formats
      if (chartData.plotly_json) {
        // New matplotlib visualizer format
        const plotlyData = JSON.parse(chartData.plotly_json);
        plotData = plotlyData.data;
        layout = plotlyData.layout;
      } else if (chartData.data && chartData.layout) {
        // Direct plotly format
        plotData = chartData.data;
        layout = chartData.layout;
      } else {
        // Legacy Chart.js format - convert to basic plotly
        plotData = convertChartJSToPlotly(chartData);
        layout = {
          title: chartData.title || 'Chart',
          showlegend: true,
          paper_bgcolor: 'rgba(0,0,0,0)',
          plot_bgcolor: 'rgba(0,0,0,0)',
        };
      }

      // Default config for better UX
      config = {
        responsive: true,
        displayModeBar: true,
        displaylogo: false,
        modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d'],
        ...chartData.config
      };

      // Enhanced layout for better appearance
      const enhancedLayout = {
        ...layout,
        font: {
          family: 'Inter, system-ui, sans-serif',
          size: 12,
          color: '#374151'
        },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'white',
        margin: { t: 60, r: 40, b: 60, l: 60 },
        ...layout
      };

      // Create the plot
      window.Plotly.newPlot(plotRef.current, plotData, enhancedLayout, config);

      // Handle resize
      const handleResize = () => {
        if (plotRef.current) {
          window.Plotly.Plots.resize(plotRef.current);
        }
      };

      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);

    } catch (err) {
      logger.error('Plotly chart rendering failed', err);
      setError('Failed to render chart');
    }
  }, [plotlyLoaded, chartData]);

  // Convert legacy Chart.js data to basic Plotly format
  const convertChartJSToPlotly = (chartData: any) => {
    const { type, data } = chartData;

    switch (type) {
      case 'bar':
        return [{
          x: data.labels,
          y: data.datasets[0]?.data || [],
          type: 'bar',
          marker: { color: '#3B82F6' }
        }];
      
      case 'line':
        return [{
          x: data.labels,
          y: data.datasets[0]?.data || [],
          type: 'scatter',
          mode: 'lines+markers',
          line: { color: '#3B82F6' }
        }];
      
      case 'scatter':
        return [{
          x: data.datasets[0]?.data?.map((d: any) => d.x) || [],
          y: data.datasets[0]?.data?.map((d: any) => d.y) || [],
          type: 'scatter',
          mode: 'markers',
          marker: { color: '#3B82F6' }
        }];
      
      case 'pie':
        return [{
          labels: data.labels,
          values: data.datasets[0]?.data || [],
          type: 'pie'
        }];
      
      default:
        return [{
          x: data.labels || [],
          y: data.datasets[0]?.data || [],
          type: 'bar',
          marker: { color: '#3B82F6' }
        }];
    }
  };

  if (error) {
    return (
      <div className={`flex items-center justify-center h-64 bg-gray-50 rounded-lg border border-red-200 ${className}`}>
        <div className="text-center">
          <AlertCircle className="w-8 h-8 text-gray-500 mx-auto mb-2" />
          <p className="text-gray-700 font-medium">Chart Error</p>
          <p className="text-gray-600 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (!plotlyLoaded) {
    return (
      <div className={`flex items-center justify-center h-64 bg-gray-50 rounded-lg border border-gray-200 ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600 mx-auto mb-2"></div>
          <p className="text-gray-600">Loading chart...</p>
        </div>
      </div>
    );
  }

  if (!chartData) {
    return (
      <div className={`flex items-center justify-center h-64 bg-gray-50 rounded-lg border border-gray-200 ${className}`}>
        <p className="text-gray-500">No chart data available</p>
      </div>
    );
  }

  return (
    <div className={`w-full ${className}`}>
      <div
        ref={plotRef}
        className="w-full h-96 bg-white rounded-lg border border-gray-200"
        style={{ minHeight: '400px' }}
      />
    </div>
  );
};

export default PlotlyChartRenderer;
