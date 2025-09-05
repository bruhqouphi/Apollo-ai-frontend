import { 
  UploadResponse, 
  AnalysisRequest, 
  AnalysisResponse, 
  VisualizationRequest, 
  VisualizationResponse, 
  InsightRequest, 
  InsightResponse
} from '../types';
import { authService } from './auth';
import { logger } from '../utils/logger';

// API base URL - can be configured via environment variable or defaults to relative path
export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || '';

class ApiService {
  private baseURL: string;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    // Don't set default Content-Type for FormData requests
    const defaultHeaders: Record<string, string> = {};
    if (!(options.body instanceof FormData)) {
      defaultHeaders['Content-Type'] = 'application/json';
    }

    // Add authentication header if available
    const token = authService.getAccessToken();
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        
        try {
          const errorData = await response.json();
          if (errorData.detail) {
            errorMessage = errorData.detail;
          } else if (errorData.message) {
            errorMessage = errorData.message;
          } else if (typeof errorData === 'string') {
            errorMessage = errorData;
          } else if (errorData && typeof errorData === 'object') {
            errorMessage = JSON.stringify(errorData);
          }
        } catch (parseError) {
          // If we can't parse the error response, use the status text
          errorMessage = response.statusText || `HTTP error! status: ${response.status}`;
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      
      // Convert datetime objects to strings for frontend compatibility
      if (data.timestamp && typeof data.timestamp === 'object') {
        data.timestamp = new Date(data.timestamp).toISOString();
      }
      if (data.analysis_timestamp && typeof data.analysis_timestamp === 'object') {
        data.analysis_timestamp = new Date(data.analysis_timestamp).toISOString();
      }
      if (data.generation_timestamp && typeof data.generation_timestamp === 'object') {
        data.generation_timestamp = new Date(data.generation_timestamp).toISOString();
      }
      
      return data;
    } catch (error) {
      logger.apiError(endpoint, error);
      throw error;
    }
  }

  // Health Check
  async healthCheck(): Promise<{ status: string; message: string; version: string }> {
    try {
      return await this.request('/api/v1/health');
    } catch (error) {
      logger.apiError('/api/v1/health', error);
      throw new Error('Backend server is not available');
    }
  }

  // File Upload
  async uploadFile(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    logger.info('File upload initiated', { 
      name: file.name, 
      size: file.size, 
      type: file.type 
    });

    return this.request('/api/v1/upload/', {
      method: 'POST',
      body: formData,
    });
  }

  // Data Analysis
  async analyzeData(request: AnalysisRequest): Promise<AnalysisResponse> {
    return this.request('/api/v1/analysis/', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Enhanced Data Analysis
  async analyzeDataComprehensive(request: AnalysisRequest): Promise<any> {
    return this.request('/api/v1/enhanced-analysis/comprehensive', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async generateBusinessInsights(request: AnalysisRequest): Promise<any> {
    return this.request('/api/v1/enhanced-analysis/business-insights', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async assessDataQuality(request: AnalysisRequest): Promise<any> {
    return this.request('/api/v1/enhanced-analysis/data-quality-assessment', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Generate Visualization
  async generateVisualization(request: VisualizationRequest): Promise<VisualizationResponse> {
    return this.request('/api/v1/visualization/', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Generate Smart Chart (updated implementation with library selection)
  async generateSmartChart(
    file: File, 
    chartType: string, 
    columns: string[], 
    mode: 'auto' | 'interactive' | 'static' = 'auto',
    options?: { bins?: number; title?: string }
  ): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('chart_type', chartType);
    formData.append('columns', columns.join(','));
    formData.append('mode', mode);
    
    if (options?.bins) {
      formData.append('bins', options.bins.toString());
    }
    if (options?.title) {
      formData.append('title', options.title);
    }

    const url = `${this.baseURL}/api/v1/visualization/generate-chart`;
    
    const headers: Record<string, string> = {};
    const token = authService.getAccessToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(errorData.detail || 'Failed to generate chart');
    }

    return response.json();
  }

  // Get Available Chart Types with Library Information
  async getAvailableChartTypes(): Promise<any> {
    return this.request('/api/v1/visualization/available-chart-types', {
      method: 'GET'
    });
  }

  // Generate Insights
  async generateInsights(request: InsightRequest): Promise<InsightResponse> {
    return this.request('/api/v1/insights/', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Get Available Visualizations
  async getAvailableVisualizations(fileId: string): Promise<{
    file_id: string;
    available_visualizations: Record<string, string[]>;
    visualization_summary: any;
  }> {
    return this.request(`/api/v1/visualization/${fileId}/available`);
  }

  // Get File Columns with Types
  async getFileColumns(fileId: string): Promise<{
    file_id: string;
    columns: Array<{
      name: string;
      type: string;
      sample_values: any[];
    }>;
    total_columns: number;
  }> {
    return this.request(`/api/v1/visualization/${fileId}/columns`);
  }

  // List Uploaded Files
  async listFiles(): Promise<{
    total_files: number;
    files: Array<{
      file_id: string;
      filename: string;
      upload_time: string;
      file_size: number;
      rows: number;
      columns: number;
      column_names: string[];
    }>;
  }> {
    return this.request('/api/v1/upload/files');
  }

  // Delete File
  async deleteFile(fileId: string): Promise<{ message: string }> {
    return this.request(`/api/v1/upload/files/${fileId}`, {
      method: 'DELETE',
    });
  }

  // Generate and Download Report
  async generateReport(
    fileId: string, 
    format: 'html' | 'pdf' = 'html',
    includeRawData: boolean = false
  ): Promise<Blob> {
    const url = `${this.baseURL}/api/v1/insights/${fileId}/generate-report?format=${format}&include_raw_data=${includeRawData}`;
    
    // Add authentication header if available
    const headers: Record<string, string> = {};
    const token = authService.getAccessToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(errorData.detail || 'Failed to generate report');
    }

    return response.blob();
  }

  // Download Chart as Image
  async downloadChart(filename: string): Promise<Blob> {
    const url = `${this.baseURL}/api/v1/visualization/download/${filename}`;
    
    const headers: Record<string, string> = {};
    const token = authService.getAccessToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      headers
    });

    if (!response.ok) {
      throw new Error('Failed to download chart');
    }

    return response.blob();
  }
}

// Create and export a singleton instance
export const apiService = new ApiService();

// Export the class for testing purposes
export { ApiService }; 