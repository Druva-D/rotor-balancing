import { describe, it, expect } from 'vitest';
import { parseRotorCSV, parseRunCSV, readFileAsText } from '../utils/csvParser';

describe('CSV Parser Utilities', () => {
  describe('parseRotorCSV', () => {
    it('should parse valid rotor CSV data', () => {
      const csvContent = `Speed [rpm];Time [s];P1 Amount [mm/s rms];P1 Angle [°];P1 (Overall Shaft) [mm/s rms];P2 Amount [mm/s rms];P2 Angle [°];P2 (Overall Shaft) [mm/s rms];SVX1 Amount [µm pp];SVX1 Angle [°];SVX1 (Overall Shaft) [µm pp];SVX1 (DC) [µm];SVY1 Amount [µm pp];SVY1 Angle [°];SVY1 (Overall Shaft) [µm pp];SVY1 (DC) [µm];SVX2 Amount [µm pp];SVX2 Angle [°];SVX2 (Overall Shaft) [µm pp];SVX2 (DC) [µm];SVY2 Amount [µm pp];SVY2 Angle [°];SVY2 (Overall Shaft) [µm pp];SVY2 (DC) [µm]
7477;387;0.1016;71;0.1651;0.1246;26;0.3208;4.62;21;7.15;-0.77;3.70;192;6.23;1.50;6.10;350;11.18;1.99;4.66;169;9.31;-0.33
7472;387;0.1021;72;0.1638;0.1247;24;0.3205;4.61;21;7.13;-0.79;3.71;193;6.10;1.49;6.15;351;11.04;2.01;4.66;169;9.03;-0.45`;

      const result = parseRotorCSV(csvContent);

      expect(result).toHaveLength(2);
      expect(result[0].speed).toBe(7477);
      expect(result[0].time).toBe(387);
      expect(result[0].p1Amount).toBe(0.1016);
      expect(result[0].p1Angle).toBe(71);
      expect(result[1].speed).toBe(7472);
    });

    it('should handle CSV with missing values', () => {
      const csvContent = `Speed [rpm];Time [s];P1 Amount [mm/s rms];P1 Angle [°];P1 (Overall Shaft) [mm/s rms];P2 Amount [mm/s rms];P2 Angle [°];P2 (Overall Shaft) [mm/s rms];SVX1 Amount [µm pp];SVX1 Angle [°];SVX1 (Overall Shaft) [µm pp];SVX1 (DC) [µm];SVY1 Amount [µm pp];SVY1 Angle [°];SVY1 (Overall Shaft) [µm pp];SVY1 (DC) [µm];SVX2 Amount [µm pp];SVX2 Angle [°];SVX2 (Overall Shaft) [µm pp];SVX2 (DC) [µm];SVY2 Amount [µm pp];SVY2 Angle [°];SVY2 (Overall Shaft) [µm pp];SVY2 (DC) [µm]
7477;;;71;0.1651;;;;4.62;21;7.15;-0.77;3.70;192;6.23;1.50;6.10;350;11.18;1.99;4.66;169;9.31;-0.33`;

      const result = parseRotorCSV(csvContent);

      expect(result).toHaveLength(1);
      expect(result[0].speed).toBe(7477);
      expect(result[0].time).toBe(0); // Default value
      expect(result[0].p1Amount).toBe(0); // Default value
      expect(result[0].p1Angle).toBe(71);
    });

    it('should filter out header lines and metadata', () => {
      const csvContent = `Applied weights
Correction plane;Mass [g];Angle [°]
###
Speed [rpm];Time [s];P1 Amount [mm/s rms];P1 Angle [°];P1 (Overall Shaft) [mm/s rms];P2 Amount [mm/s rms];P2 Angle [°];P2 (Overall Shaft) [mm/s rms];SVX1 Amount [µm pp];SVX1 Angle [°];SVX1 (Overall Shaft) [µm pp];SVX1 (DC) [µm];SVY1 Amount [µm pp];SVY1 Angle [°];SVY1 (Overall Shaft) [µm pp];SVY1 (DC) [µm];SVX2 Amount [µm pp];SVX2 Angle [°];SVX2 (Overall Shaft) [µm pp];SVX2 (DC) [µm];SVY2 Amount [µm pp];SVY2 Angle [°];SVY2 (Overall Shaft) [µm pp];SVY2 (DC) [µm]
7477;387;0.1016;71;0.1651;0.1246;26;0.3208;4.62;21;7.15;-0.77;3.70;192;6.23;1.50;6.10;350;11.18;1.99;4.66;169;9.31;-0.33`;

      const result = parseRotorCSV(csvContent);

      expect(result).toHaveLength(1);
      expect(result[0].speed).toBe(7477);
    });

    it('should handle empty CSV', () => {
      const csvContent = '';
      const result = parseRotorCSV(csvContent);
      expect(result).toHaveLength(0);
    });
  });

  describe('parseRunCSV', () => {
    it('should parse run CSV with applied weights', () => {
      const csvContent = `Applied weights
Correction plane;Mass [g];Angle [°]
Plane 1;45.15;230
###
Speed [rpm];Time [s];P1 Amount [mm/s rms];P1 Angle [°];P1 (Overall Shaft) [mm/s rms];P2 Amount [mm/s rms];P2 Angle [°];P2 (Overall Shaft) [mm/s rms];SVX1 Amount [µm pp];SVX1 Angle [°];SVX1 (Overall Shaft) [µm pp];SVX1 (DC) [µm];SVY1 Amount [µm pp];SVY1 Angle [°];SVY1 (Overall Shaft) [µm pp];SVY1 (DC) [µm];SVX2 Amount [µm pp];SVX2 Angle [°];SVX2 (Overall Shaft) [µm pp];SVX2 (DC) [µm];SVY2 Amount [µm pp];SVY2 Angle [°];SVY2 (Overall Shaft) [µm pp];SVY2 (DC) [µm]
7472;435;1.865;340;1.877;3.348;151;3.372;33.58;338;34.78;-1.00;29.46;117;30.99;1.80;15.85;128;16.86;2.13;21.56;279;23.67;-0.48`;

      const result = parseRunCSV(csvContent);

      expect(result.appliedWeights).toHaveLength(1);
      expect(result.appliedWeights[0].plane).toBe('Plane 1');
      expect(result.appliedWeights[0].mass).toBe(45.15);
      expect(result.appliedWeights[0].angle).toBe(230);

      expect(result.measurements).toHaveLength(1);
      expect(result.measurements[0].speed).toBe(7472);
      expect(result.measurements[0].p1Amount).toBe(1.865);
    });

    it('should parse run CSV with multiple weights', () => {
      const csvContent = `Applied weights
Correction plane;Mass [g];Angle [°]
Plane 1;45.15;230
Plane 2;32.50;180
###
Speed [rpm];Time [s];P1 Amount [mm/s rms];P1 Angle [°];P1 (Overall Shaft) [mm/s rms];P2 Amount [mm/s rms];P2 Angle [°];P2 (Overall Shaft) [mm/s rms];SVX1 Amount [µm pp];SVX1 Angle [°];SVX1 (Overall Shaft) [µm pp];SVX1 (DC) [µm];SVY1 Amount [µm pp];SVY1 Angle [°];SVY1 (Overall Shaft) [µm pp];SVY1 (DC) [µm];SVX2 Amount [µm pp];SVX2 Angle [°];SVX2 (Overall Shaft) [µm pp];SVX2 (DC) [µm];SVY2 Amount [µm pp];SVY2 Angle [°];SVY2 (Overall Shaft) [µm pp];SVY2 (DC) [µm]
7472;435;1.865;340;1.877;3.348;151;3.372;33.58;338;34.78;-1.00;29.46;117;30.99;1.80;15.85;128;16.86;2.13;21.56;279;23.67;-0.48`;

      const result = parseRunCSV(csvContent);

      expect(result.appliedWeights).toHaveLength(2);
      expect(result.appliedWeights[1].plane).toBe('Plane 2');
      expect(result.appliedWeights[1].mass).toBe(32.50);
    });

    it('should handle run CSV without weights', () => {
      const csvContent = `Speed [rpm];Time [s];P1 Amount [mm/s rms];P1 Angle [°];P1 (Overall Shaft) [mm/s rms];P2 Amount [mm/s rms];P2 Angle [°];P2 (Overall Shaft) [mm/s rms];SVX1 Amount [µm pp];SVX1 Angle [°];SVX1 (Overall Shaft) [µm pp];SVX1 (DC) [µm];SVY1 Amount [µm pp];SVY1 Angle [°];SVY1 (Overall Shaft) [µm pp];SVY1 (DC) [µm];SVX2 Amount [µm pp];SVX2 Angle [°];SVX2 (Overall Shaft) [µm pp];SVX2 (DC) [µm];SVY2 Amount [µm pp];SVY2 Angle [°];SVY2 (Overall Shaft) [µm pp];SVY2 (DC) [µm]
7472;435;1.865;340;1.877;3.348;151;3.372;33.58;338;34.78;-1.00;29.46;117;30.99;1.80;15.85;128;16.86;2.13;21.56;279;23.67;-0.48`;

      const result = parseRunCSV(csvContent);

      expect(result.appliedWeights).toHaveLength(0);
      expect(result.measurements).toHaveLength(1);
    });
  });

  describe('readFileAsText', () => {
    it('should read file content as text', async () => {
      const fileContent = 'test content';
      const file = new File([fileContent], 'test.csv', { type: 'text/csv' });

      const result = await readFileAsText(file);

      expect(result).toBe(fileContent);
    });

    it('should handle empty files', async () => {
      const file = new File([''], 'empty.csv', { type: 'text/csv' });

      const result = await readFileAsText(file);

      expect(result).toBe('');
    });

    it('should handle large files', async () => {
      const largeContent = 'x'.repeat(10000);
      const file = new File([largeContent], 'large.csv', { type: 'text/csv' });

      const result = await readFileAsText(file);

      expect(result).toBe(largeContent);
      expect(result.length).toBe(10000);
    });
  });

  describe('Data integrity', () => {
    it('should preserve all measurement fields', () => {
      const csvContent = `Speed [rpm];Time [s];P1 Amount [mm/s rms];P1 Angle [°];P1 (Overall Shaft) [mm/s rms];P2 Amount [mm/s rms];P2 Angle [°];P2 (Overall Shaft) [mm/s rms];SVX1 Amount [µm pp];SVX1 Angle [°];SVX1 (Overall Shaft) [µm pp];SVX1 (DC) [µm];SVY1 Amount [µm pp];SVY1 Angle [°];SVY1 (Overall Shaft) [µm pp];SVY1 (DC) [µm];SVX2 Amount [µm pp];SVX2 Angle [°];SVX2 (Overall Shaft) [µm pp];SVX2 (DC) [µm];SVY2 Amount [µm pp];SVY2 Angle [°];SVY2 (Overall Shaft) [µm pp];SVY2 (DC) [µm]
7477;387;0.1016;71;0.1651;0.1246;26;0.3208;4.62;21;7.15;-0.77;3.70;192;6.23;1.50;6.10;350;11.18;1.99;4.66;169;9.31;-0.33`;

      const result = parseRotorCSV(csvContent);
      const dataPoint = result[0];

      // Verify all fields are present
      expect(dataPoint).toHaveProperty('speed');
      expect(dataPoint).toHaveProperty('time');
      expect(dataPoint).toHaveProperty('p1Amount');
      expect(dataPoint).toHaveProperty('p1Angle');
      expect(dataPoint).toHaveProperty('p1Overall');
      expect(dataPoint).toHaveProperty('p2Amount');
      expect(dataPoint).toHaveProperty('p2Angle');
      expect(dataPoint).toHaveProperty('p2Overall');
      expect(dataPoint).toHaveProperty('svx1Amount');
      expect(dataPoint).toHaveProperty('svx1Angle');
      expect(dataPoint).toHaveProperty('svx1Overall');
      expect(dataPoint).toHaveProperty('svx1DC');
      expect(dataPoint).toHaveProperty('svy1Amount');
      expect(dataPoint).toHaveProperty('svy1Angle');
      expect(dataPoint).toHaveProperty('svy1Overall');
      expect(dataPoint).toHaveProperty('svy1DC');
      expect(dataPoint).toHaveProperty('svx2Amount');
      expect(dataPoint).toHaveProperty('svx2Angle');
      expect(dataPoint).toHaveProperty('svx2Overall');
      expect(dataPoint).toHaveProperty('svx2DC');
      expect(dataPoint).toHaveProperty('svy2Amount');
      expect(dataPoint).toHaveProperty('svy2Angle');
      expect(dataPoint).toHaveProperty('svy2Overall');
      expect(dataPoint).toHaveProperty('svy2DC');
    });

    it('should handle negative values correctly', () => {
      const csvContent = `Speed [rpm];Time [s];P1 Amount [mm/s rms];P1 Angle [°];P1 (Overall Shaft) [mm/s rms];P2 Amount [mm/s rms];P2 Angle [°];P2 (Overall Shaft) [mm/s rms];SVX1 Amount [µm pp];SVX1 Angle [°];SVX1 (Overall Shaft) [µm pp];SVX1 (DC) [µm];SVY1 Amount [µm pp];SVY1 Angle [°];SVY1 (Overall Shaft) [µm pp];SVY1 (DC) [µm];SVX2 Amount [µm pp];SVX2 Angle [°];SVX2 (Overall Shaft) [µm pp];SVX2 (DC) [µm];SVY2 Amount [µm pp];SVY2 Angle [°];SVY2 (Overall Shaft) [µm pp];SVY2 (DC) [µm]
7477;387;0.1016;71;0.1651;0.1246;26;0.3208;4.62;21;7.15;-0.77;3.70;192;6.23;1.50;6.10;350;11.18;1.99;4.66;169;9.31;-0.33`;

      const result = parseRotorCSV(csvContent);

      expect(result[0].svx1DC).toBe(-0.77);
      expect(result[0].svy2DC).toBe(-0.33);
    });

    it('should handle decimal values correctly', () => {
      const csvContent = `Speed [rpm];Time [s];P1 Amount [mm/s rms];P1 Angle [°];P1 (Overall Shaft) [mm/s rms];P2 Amount [mm/s rms];P2 Angle [°];P2 (Overall Shaft) [mm/s rms];SVX1 Amount [µm pp];SVX1 Angle [°];SVX1 (Overall Shaft) [µm pp];SVX1 (DC) [µm];SVY1 Amount [µm pp];SVY1 Angle [°];SVY1 (Overall Shaft) [µm pp];SVY1 (DC) [µm];SVX2 Amount [µm pp];SVX2 Angle [°];SVX2 (Overall Shaft) [µm pp];SVX2 (DC) [µm];SVY2 Amount [µm pp];SVY2 Angle [°];SVY2 (Overall Shaft) [µm pp];SVY2 (DC) [µm]
7477;387;0.1016;71;0.1651;0.1246;26;0.3208;4.62;21;7.15;-0.77;3.70;192;6.23;1.50;6.10;350;11.18;1.99;4.66;169;9.31;-0.33`;

      const result = parseRotorCSV(csvContent);

      expect(result[0].p1Amount).toBe(0.1016);
      expect(result[0].p2Overall).toBe(0.3208);
      expect(result[0].svx1Amount).toBe(4.62);
    });
  });
});
