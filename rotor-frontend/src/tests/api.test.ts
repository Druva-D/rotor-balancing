import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ApiService } from '../services/api';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch as any;

describe('ApiService', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('analyzeFiles', () => {
    it('should successfully analyze files and return AnalysisResult', async () => {
      const mockResponse = {
        order_id: '10009',
        reference_file: 'Ref_Run.csv',
        correction_files: ['Run_1.csv'],
        influence_coefficients: [
          {
            correction_plane: 1,
            measurement_plane: 'P1',
            magnitude: 0.0064,
            phase_deg: -81.5
          }
        ],
        recommended_weights: [
          {
            plane: 1,
            mass_g: 8.36,
            angle_deg: 224.7
          }
        ],
        vibration_reduction: {
          p1_amount: 45.6,
          p2_amount: 52.3,
          svx1_amount: 38.2,
          svy1_amount: 41.7,
          svx2_amount: 35.9,
          svy2_amount: 39.4
        },
        vibration_stats: {
          p1_amount: {
            mean: 0.2738,
            std: 0.3904,
            min: 0.0871,
            max: 1.7720,
            median: 0.1045
          },
          p2_amount: {
            mean: 0.5661,
            std: 0.7260,
            min: 0.1220,
            max: 2.8840,
            median: 0.1800
          }
        }
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const referenceFile = new File(['test'], 'ref.csv', { type: 'text/csv' });
      const correctionFiles = [new File(['test'], 'corr.csv', { type: 'text/csv' })];

      const result = await ApiService.analyzeFiles(referenceFile, correctionFiles);

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:8000/api/analyze/files',
        expect.objectContaining({
          method: 'POST',
          body: expect.any(FormData)
        })
      );

      expect(result).toEqual(mockResponse);
      expect(result.order_id).toBe('10009');
      expect(result.influence_coefficients).toHaveLength(1);
      expect(result.recommended_weights).toHaveLength(1);
    });

    it('should throw error when API returns non-ok response', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ detail: 'File parsing error' })
      });

      const referenceFile = new File(['test'], 'ref.csv', { type: 'text/csv' });
      const correctionFiles = [new File(['test'], 'corr.csv', { type: 'text/csv' })];

      await expect(
        ApiService.analyzeFiles(referenceFile, correctionFiles)
      ).rejects.toThrow('File parsing error');
    });

    it('should handle multiple correction files', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          order_id: '10009',
          reference_file: 'Ref_Run.csv',
          correction_files: ['Run_1.csv', 'Run_2.csv', 'Run_3.csv'],
          influence_coefficients: [],
          recommended_weights: [],
          vibration_reduction: {
            p1_amount: 0, p2_amount: 0, svx1_amount: 0,
            svy1_amount: 0, svx2_amount: 0, svy2_amount: 0
          },
          vibration_stats: {
            p1_amount: { mean: 0, std: 0, min: 0, max: 0, median: 0 },
            p2_amount: { mean: 0, std: 0, min: 0, max: 0, median: 0 }
          }
        })
      });

      const referenceFile = new File(['test'], 'ref.csv', { type: 'text/csv' });
      const correctionFiles = [
        new File(['test1'], 'Run_1.csv', { type: 'text/csv' }),
        new File(['test2'], 'Run_2.csv', { type: 'text/csv' }),
        new File(['test3'], 'Run_3.csv', { type: 'text/csv' })
      ];

      const result = await ApiService.analyzeFiles(referenceFile, correctionFiles);

      expect(result.correction_files).toHaveLength(3);
      expect(mockFetch).toHaveBeenCalledTimes(1);

      const callArgs = mockFetch.mock.calls[0];
      const formData = callArgs[1].body as FormData;
      expect(formData).toBeInstanceOf(FormData);
    });

    it('should throw error with default message when no detail provided', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({})
      });

      const referenceFile = new File(['test'], 'ref.csv', { type: 'text/csv' });
      const correctionFiles = [new File(['test'], 'corr.csv', { type: 'text/csv' })];

      await expect(
        ApiService.analyzeFiles(referenceFile, correctionFiles)
      ).rejects.toThrow('Analysis failed');
    });

    it('should handle network errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const referenceFile = new File(['test'], 'ref.csv', { type: 'text/csv' });
      const correctionFiles = [new File(['test'], 'corr.csv', { type: 'text/csv' })];

      await expect(
        ApiService.analyzeFiles(referenceFile, correctionFiles)
      ).rejects.toThrow('Network error');
    });
  });

  describe('checkHealth', () => {
    it('should return healthy status', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ status: 'healthy' })
      });

      const result = await ApiService.checkHealth();

      expect(mockFetch).toHaveBeenCalledWith('http://localhost:8000/health');
      expect(result.status).toBe('healthy');
    });

    it('should throw error when health check fails', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false
      });

      await expect(ApiService.checkHealth()).rejects.toThrow(
        'API health check failed'
      );
    });

    it('should handle network errors during health check', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Connection refused'));

      await expect(ApiService.checkHealth()).rejects.toThrow(
        'Connection refused'
      );
    });
  });

  describe('getApiInfo', () => {
    it('should return API information', async () => {
      const mockApiInfo = {
        message: 'Rotor Plane Influence Analyzer API',
        version: '1.0.0',
        endpoints: {
          analyze_order: '/api/analyze/order',
          analyze_files: '/api/analyze/files',
          upload: '/api/upload',
          health: '/health'
        }
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockApiInfo
      });

      const result = await ApiService.getApiInfo();

      expect(mockFetch).toHaveBeenCalledWith('http://localhost:8000/');
      expect(result.message).toBe('Rotor Plane Influence Analyzer API');
      expect(result.version).toBe('1.0.0');
      expect(result.endpoints).toBeDefined();
    });

    it('should throw error when API info request fails', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false
      });

      await expect(ApiService.getApiInfo()).rejects.toThrow(
        'Failed to fetch API info'
      );
    });
  });

  describe('FormData construction', () => {
    it('should correctly append files to FormData', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          order_id: 'test',
          reference_file: 'ref.csv',
          correction_files: ['corr1.csv', 'corr2.csv'],
          influence_coefficients: [],
          recommended_weights: [],
          vibration_reduction: {
            p1_amount: 0, p2_amount: 0, svx1_amount: 0,
            svy1_amount: 0, svx2_amount: 0, svy2_amount: 0
          },
          vibration_stats: {
            p1_amount: { mean: 0, std: 0, min: 0, max: 0, median: 0 },
            p2_amount: { mean: 0, std: 0, min: 0, max: 0, median: 0 }
          }
        })
      });

      const referenceFile = new File(['ref data'], 'ref.csv', { type: 'text/csv' });
      const correctionFiles = [
        new File(['corr1 data'], 'corr1.csv', { type: 'text/csv' }),
        new File(['corr2 data'], 'corr2.csv', { type: 'text/csv' })
      ];

      await ApiService.analyzeFiles(referenceFile, correctionFiles);

      expect(mockFetch).toHaveBeenCalledTimes(1);
      const callArgs = mockFetch.mock.calls[0];
      expect(callArgs[0]).toBe('http://localhost:8000/api/analyze/files');
      expect(callArgs[1].method).toBe('POST');
      expect(callArgs[1].body).toBeInstanceOf(FormData);
    });
  });
});
