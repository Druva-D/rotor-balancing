"""
Data models for rotor plane influence analysis
"""
from dataclasses import dataclass, field
from typing import List, Optional, Dict
import numpy as np


@dataclass
class CorrectionWeight:
    """Represents a correction weight applied to a correction plane"""
    plane: int
    mass_g: float
    angle_deg: float


@dataclass
class VibrationMeasurement:
    """Single row of vibration measurements"""
    speed_rpm: float
    time_s: float

    # P1 sensor (Probe 1)
    p1_amount: float
    p1_angle: float
    p1_overall: float

    # P2 sensor (Probe 2)
    p2_amount: float
    p2_angle: float
    p2_overall: float

    # SVX1 (Shaft Vibration X1)
    svx1_amount: float
    svx1_angle: float
    svx1_overall: float
    svx1_dc: float

    # SVY1 (Shaft Vibration Y1)
    svy1_amount: float
    svy1_angle: float
    svy1_overall: float
    svy1_dc: float

    # SVX2 (Shaft Vibration X2)
    svx2_amount: float
    svx2_angle: float
    svx2_overall: float
    svx2_dc: float

    # SVY2 (Shaft Vibration Y2)
    svy2_amount: float
    svy2_angle: float
    svy2_overall: float
    svy2_dc: float


@dataclass
class RunData:
    """Complete data from a single run file"""
    file_name: str
    correction_weights: List[CorrectionWeight] = field(default_factory=list)
    measurements: List[VibrationMeasurement] = field(default_factory=list)

    def get_avg_speed(self) -> float:
        """Get average operating speed"""
        if not self.measurements:
            return 0.0
        return np.mean([m.speed_rpm for m in self.measurements])

    def get_vibration_stats(self) -> Dict[str, Dict[str, float]]:
        """Get statistical summary of vibration measurements"""
        if not self.measurements:
            return {}

        stats = {}
        fields = ['p1_amount', 'p2_amount', 'svx1_amount', 'svy1_amount',
                  'svx2_amount', 'svy2_amount', 'p1_overall', 'p2_overall']

        for field_name in fields:
            values = [getattr(m, field_name) for m in self.measurements]
            stats[field_name] = {
                'mean': float(np.mean(values)),
                'std': float(np.std(values)),
                'min': float(np.min(values)),
                'max': float(np.max(values)),
                'median': float(np.median(values))
            }

        return stats


@dataclass
class InfluenceCoefficient:
    """Influence coefficient representing the effect of a correction weight on vibration"""
    correction_plane: int
    measurement_plane: str  # e.g., 'P1', 'P2', 'SVX1', etc.
    magnitude: float
    phase_deg: float

    def to_complex(self) -> complex:
        """Convert magnitude and phase to complex number"""
        phase_rad = np.deg2rad(self.phase_deg)
        return self.magnitude * np.exp(1j * phase_rad)


@dataclass
class BalancingAnalysis:
    """Results of balancing analysis"""
    order_id: str
    reference_run: RunData
    correction_runs: List[RunData] = field(default_factory=list)
    influence_coefficients: List[InfluenceCoefficient] = field(default_factory=list)
    recommended_weights: List[CorrectionWeight] = field(default_factory=list)
    vibration_reduction: Dict[str, float] = field(default_factory=dict)
