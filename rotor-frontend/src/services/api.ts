import { AnalysisResult } from '../types';

const API_BASE_URL = 'http://localhost:8000';

export class ApiService {
  static async analyzeFiles(
    referenceFile: File,
    correctionFiles: File[]
  ): Promise<AnalysisResult> {
    const formData = new FormData();
    formData.append('reference_file', referenceFile);

    correctionFiles.forEach(file => {
      formData.append('correction_files', file);
    });

    const response = await fetch(`${API_BASE_URL}/api/analyze/files`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Analysis failed');
    }

    return response.json();
  }

  static async checkHealth(): Promise<{ status: string }> {
    const response = await fetch(`${API_BASE_URL}/health`);

    if (!response.ok) {
      throw new Error('API health check failed');
    }

    return response.json();
  }

  static async getApiInfo(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/`);

    if (!response.ok) {
      throw new Error('Failed to fetch API info');
    }

    return response.json();
  }
}
