import Papa from 'papaparse';
import { RotorDataPoint, CorrectionWeight, RunData } from '../types';

export const parseRotorCSV = (csvContent: string): RotorDataPoint[] => {
  const lines = csvContent.split('\n');
  const dataLines = lines.filter(line =>
    line.trim() &&
    !line.startsWith('Applied weights') &&
    !line.startsWith('Correction plane') &&
    !line.startsWith('###') &&
    !line.startsWith('Plane')
  );

  const csvData = dataLines.join('\n');

  const result = Papa.parse(csvData, {
    header: true,
    dynamicTyping: true,
    skipEmptyLines: true,
    delimiter: ';'
  });

  return result.data.map((row: any) => ({
    speed: row['Speed [rpm]'] || 0,
    time: row['Time [s]'] || 0,
    p1Amount: row['P1 Amount [mm/s rms]'] || 0,
    p1Angle: row['P1 Angle [°]'] || 0,
    p1Overall: row['P1 (Overall Shaft) [mm/s rms]'] || 0,
    p2Amount: row['P2 Amount [mm/s rms]'] || 0,
    p2Angle: row['P2 Angle [°]'] || 0,
    p2Overall: row['P2 (Overall Shaft) [mm/s rms]'] || 0,
    svx1Amount: row['SVX1 Amount [µm pp]'] || 0,
    svx1Angle: row['SVX1 Angle [°]'] || 0,
    svx1Overall: row['SVX1 (Overall Shaft) [µm pp]'] || 0,
    svx1DC: row['SVX1 (DC) [µm]'] || 0,
    svy1Amount: row['SVY1 Amount [µm pp]'] || 0,
    svy1Angle: row['SVY1 Angle [°]'] || 0,
    svy1Overall: row['SVY1 (Overall Shaft) [µm pp]'] || 0,
    svy1DC: row['SVY1 (DC) [µm]'] || 0,
    svx2Amount: row['SVX2 Amount [µm pp]'] || 0,
    svx2Angle: row['SVX2 Angle [°]'] || 0,
    svx2Overall: row['SVX2 (Overall Shaft) [µm pp]'] || 0,
    svx2DC: row['SVX2 (DC) [µm]'] || 0,
    svy2Amount: row['SVY2 Amount [µm pp]'] || 0,
    svy2Angle: row['SVY2 Angle [°]'] || 0,
    svy2Overall: row['SVY2 (Overall Shaft) [µm pp]'] || 0,
    svy2DC: row['SVY2 (DC) [µm]'] || 0,
  }));
};

export const parseRunCSV = (csvContent: string): RunData => {
  const lines = csvContent.split('\n');

  const weights: CorrectionWeight[] = [];
  let dataStartIndex = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('Plane')) {
      const parts = line.split(';');
      if (parts.length >= 3) {
        weights.push({
          plane: parts[0].trim(),
          mass: parseFloat(parts[1]) || 0,
          angle: parseFloat(parts[2]) || 0
        });
      }
    } else if (line.includes('Speed [rpm]')) {
      dataStartIndex = i;
      break;
    }
  }

  const dataLines = lines.slice(dataStartIndex).filter(line =>
    line.trim() && !line.startsWith('###')
  );
  const csvData = dataLines.join('\n');

  const measurements = parseRotorCSV(csvData);

  return {
    appliedWeights: weights,
    measurements
  };
};

export const readFileAsText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = (e) => reject(e);
    reader.readAsText(file);
  });
};
