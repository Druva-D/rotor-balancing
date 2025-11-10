export interface RotorDataPoint {
  speed: number;
  time: number;
  p1Amount: number;
  p1Angle: number;
  p1Overall: number;
  p2Amount: number;
  p2Angle: number;
  p2Overall: number;
  svx1Amount: number;
  svx1Angle: number;
  svx1Overall: number;
  svx1DC: number;
  svy1Amount: number;
  svy1Angle: number;
  svy1Overall: number;
  svy1DC: number;
  svx2Amount: number;
  svx2Angle: number;
  svx2Overall: number;
  svx2DC: number;
  svy2Amount: number;
  svy2Angle: number;
  svy2Overall: number;
  svy2DC: number;
}

export interface CorrectionWeight {
  plane: string;
  mass: number;
  angle: number;
}

export interface RunData {
  appliedWeights: CorrectionWeight[];
  measurements: RotorDataPoint[];
}

export interface RotorGeometry {
  [key: string]: string | number;
}

// Backend API Response Types
export interface InfluenceCoefficient {
  correction_plane: number;
  measurement_plane: string;
  magnitude: number;
  phase_deg: number;
}

export interface RecommendedWeight {
  plane: number;
  mass_g: number;
  angle_deg: number;
}

export interface VibrationReduction {
  p1_amount: number;
  p2_amount: number;
  svx1_amount: number;
  svy1_amount: number;
  svx2_amount: number;
  svy2_amount: number;
}

export interface VibrationStats {
  mean: number;
  std: number;
  min: number;
  max: number;
  median: number;
}

export interface AnalysisResult {
  order_id: string;
  reference_file: string;
  correction_files: string[];
  influence_coefficients: InfluenceCoefficient[];
  recommended_weights: RecommendedWeight[];
  vibration_reduction: VibrationReduction;
  vibration_stats: {
    p1_amount: VibrationStats;
    p2_amount: VibrationStats;
    svx1_amount?: VibrationStats;
    svy1_amount?: VibrationStats;
  };
}
