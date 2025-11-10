"""
Rotor plane influence analysis algorithms
"""
import numpy as np
from typing import List, Dict, Tuple, Optional
from models import (
    RunData, VibrationMeasurement, CorrectionWeight,
    InfluenceCoefficient, BalancingAnalysis
)


class RotorPlaneAnalyzer:
    """Analyzer for computing rotor plane influence coefficients"""

    def __init__(self):
        self.measurement_fields = [
            'p1_amount', 'p2_amount',
            'svx1_amount', 'svy1_amount',
            'svx2_amount', 'svy2_amount'
        ]

        self.angle_fields = [
            'p1_angle', 'p2_angle',
            'svx1_angle', 'svy1_angle',
            'svx2_angle', 'svy2_angle'
        ]

    def get_avg_vibration_vector(self, run: RunData, field_amount: str, field_angle: str) -> complex:
        """
        Calculate average vibration as a complex vector

        Args:
            run: RunData containing measurements
            field_amount: Field name for vibration magnitude
            field_angle: Field name for vibration angle

        Returns:
            Complex number representing average vibration (magnitude * e^(i*phase))
        """
        if not run.measurements:
            return 0j

        amounts = [getattr(m, field_amount) for m in run.measurements]
        angles = [getattr(m, field_angle) for m in run.measurements]

        avg_amount = np.mean(amounts)
        avg_angle = np.mean(angles)

        # Convert to complex (polar to rectangular)
        phase_rad = np.deg2rad(avg_angle)
        return avg_amount * np.exp(1j * phase_rad)

    def calculate_influence_coefficient(
        self,
        reference_run: RunData,
        corrected_run: RunData,
        field_amount: str,
        field_angle: str
    ) -> Optional[InfluenceCoefficient]:
        """
        Calculate influence coefficient using the difference method

        Influence coefficient = (V_corrected - V_reference) / W_correction
        where:
        - V_reference: vibration vector before correction
        - V_corrected: vibration vector after correction
        - W_correction: correction weight (mass * e^(i*angle))

        Args:
            reference_run: Reference run without correction
            corrected_run: Run with correction applied
            field_amount: Vibration magnitude field name
            field_angle: Vibration angle field name

        Returns:
            InfluenceCoefficient or None if correction weight not found
        """
        if not corrected_run.correction_weights:
            return None

        # Get average vibration vectors
        v_ref = self.get_avg_vibration_vector(reference_run, field_amount, field_angle)
        v_corr = self.get_avg_vibration_vector(corrected_run, field_amount, field_angle)

        # Get correction weight as complex number
        correction_weight = corrected_run.correction_weights[0]
        weight_angle_rad = np.deg2rad(correction_weight.angle_deg)
        w_correction = correction_weight.mass_g * np.exp(1j * weight_angle_rad)

        # Calculate influence coefficient
        delta_v = v_corr - v_ref
        influence = delta_v / w_correction

        # Convert back to magnitude and phase
        magnitude = np.abs(influence)
        phase_deg = np.rad2deg(np.angle(influence))

        # Extract field name (e.g., 'p1_amount' -> 'P1')
        field_base = field_amount.replace('_amount', '').upper()

        return InfluenceCoefficient(
            correction_plane=correction_weight.plane,
            measurement_plane=field_base,
            magnitude=magnitude,
            phase_deg=phase_deg
        )

    def calculate_all_influence_coefficients(
        self,
        reference_run: RunData,
        corrected_runs: List[RunData]
    ) -> List[InfluenceCoefficient]:
        """
        Calculate influence coefficients for all measurement planes and correction runs

        Args:
            reference_run: Reference run without corrections
            corrected_runs: List of runs with different corrections applied

        Returns:
            List of influence coefficients
        """
        coefficients = []

        for corrected_run in corrected_runs:
            for i, field_amount in enumerate(self.measurement_fields):
                field_angle = self.angle_fields[i]

                coef = self.calculate_influence_coefficient(
                    reference_run,
                    corrected_run,
                    field_amount,
                    field_angle
                )

                if coef:
                    coefficients.append(coef)

        return coefficients

    def calculate_optimal_correction_weights(
        self,
        reference_run: RunData,
        influence_coefficients: List[InfluenceCoefficient],
        target_planes: List[str] = None
    ) -> List[CorrectionWeight]:
        """
        Calculate optimal correction weights to minimize vibration

        Uses the influence coefficient matrix to solve:
        [Influence] * [Weights] = -[Current Vibration]

        Args:
            reference_run: Reference run to be corrected
            influence_coefficients: Calculated influence coefficients
            target_planes: List of measurement planes to optimize (default: ['P1', 'P2'])

        Returns:
            List of recommended correction weights
        """
        if target_planes is None:
            target_planes = ['P1', 'P2']

        # Group coefficients by correction plane
        planes = {}
        for coef in influence_coefficients:
            if coef.correction_plane not in planes:
                planes[coef.correction_plane] = []
            if coef.measurement_plane.upper() in [p.upper() for p in target_planes]:
                planes[coef.correction_plane].append(coef)

        recommended_weights = []

        for plane_num, coeffs in planes.items():
            if not coeffs:
                continue

            # Get current vibration for this plane's measurements
            vibrations = []
            influence_matrix = []

            for coef in coeffs:
                field_amount = f"{coef.measurement_plane.lower()}_amount"
                field_angle = f"{coef.measurement_plane.lower()}_angle"

                # Current vibration
                v_current = self.get_avg_vibration_vector(
                    reference_run, field_amount, field_angle
                )
                vibrations.append(v_current)

                # Influence coefficient as complex
                influence_matrix.append(coef.to_complex())

            if not vibrations:
                continue

            # Use least squares to solve for optimal weight
            # We want: influence * weight = -vibration
            # So: weight = -vibration / influence (for single correction plane)

            avg_vibration = np.mean(vibrations)
            avg_influence = np.mean(influence_matrix)

            if np.abs(avg_influence) < 1e-10:
                continue

            optimal_weight_complex = -avg_vibration / avg_influence

            # Convert to mass and angle
            mass = np.abs(optimal_weight_complex)
            angle = np.rad2deg(np.angle(optimal_weight_complex))

            # Normalize angle to [0, 360)
            angle = angle % 360

            recommended_weights.append(
                CorrectionWeight(
                    plane=plane_num,
                    mass_g=mass,
                    angle_deg=angle
                )
            )

        return recommended_weights

    def calculate_vibration_reduction(
        self,
        reference_run: RunData,
        final_run: RunData
    ) -> Dict[str, float]:
        """
        Calculate vibration reduction percentage for each measurement plane

        Args:
            reference_run: Initial reference run
            final_run: Final run after corrections

        Returns:
            Dictionary mapping measurement field to reduction percentage
        """
        reductions = {}

        for i, field_amount in enumerate(self.measurement_fields):
            field_angle = self.angle_fields[i]

            v_ref = self.get_avg_vibration_vector(reference_run, field_amount, field_angle)
            v_final = self.get_avg_vibration_vector(final_run, field_amount, field_angle)

            ref_magnitude = np.abs(v_ref)
            final_magnitude = np.abs(v_final)

            if ref_magnitude > 0:
                reduction_pct = ((ref_magnitude - final_magnitude) / ref_magnitude) * 100
            else:
                reduction_pct = 0.0

            reductions[field_amount] = reduction_pct

        return reductions

    def calculate_predicted_vibration_reduction(
        self,
        reference_run: RunData,
        recommended_weights: List[CorrectionWeight],
        influence_coefficients: List[InfluenceCoefficient]
    ) -> Dict[str, float]:
        """
        Calculate predicted vibration reduction based on recommended weights

        Uses influence coefficients to predict the effect of applying recommended weights:
        V_predicted = V_current + Influence * Weight

        Args:
            reference_run: Current reference run
            recommended_weights: Recommended correction weights
            influence_coefficients: Calculated influence coefficients

        Returns:
            Dictionary mapping measurement field to predicted reduction percentage
        """
        reductions = {}

        # Group influence coefficients by measurement plane
        ic_by_plane = {}
        for ic in influence_coefficients:
            key = ic.measurement_plane.upper()
            if key not in ic_by_plane:
                ic_by_plane[key] = []
            ic_by_plane[key].append(ic)

        # Calculate predicted reduction for each measurement field
        for i, field_amount in enumerate(self.measurement_fields):
            field_angle = self.angle_fields[i]
            field_base = field_amount.replace('_amount', '').upper()

            # Get current vibration
            v_current = self.get_avg_vibration_vector(reference_run, field_amount, field_angle)
            current_magnitude = np.abs(v_current)

            if current_magnitude < 1e-10:
                reductions[field_amount] = 0.0
                continue

            # Calculate predicted vibration after applying recommended weights
            v_predicted = v_current

            if field_base in ic_by_plane:
                for ic in ic_by_plane[field_base]:
                    # Find matching recommended weight
                    matching_weight = None
                    for weight in recommended_weights:
                        if weight.plane == ic.correction_plane:
                            matching_weight = weight
                            break

                    if matching_weight:
                        # Convert weight to complex
                        weight_angle_rad = np.deg2rad(matching_weight.angle_deg)
                        w_complex = matching_weight.mass_g * np.exp(1j * weight_angle_rad)

                        # Apply influence: delta_v = influence * weight
                        delta_v = ic.to_complex() * w_complex
                        v_predicted += delta_v

            # Calculate reduction percentage
            predicted_magnitude = np.abs(v_predicted)

            if current_magnitude > 0:
                reduction_pct = ((current_magnitude - predicted_magnitude) / current_magnitude) * 100
                # Clamp to reasonable range
                reduction_pct = max(-100, min(100, reduction_pct))
            else:
                reduction_pct = 0.0

            reductions[field_amount] = reduction_pct

        return reductions

    def analyze_order(
        self,
        order_id: str,
        reference_run: RunData,
        correction_runs: List[RunData],
        final_run: Optional[RunData] = None
    ) -> BalancingAnalysis:
        """
        Perform complete balancing analysis for an order

        Args:
            order_id: Order identifier
            reference_run: Initial reference run
            correction_runs: List of correction runs
            final_run: Optional final run after all corrections

        Returns:
            BalancingAnalysis with complete results
        """
        # Calculate influence coefficients
        influence_coeffs = self.calculate_all_influence_coefficients(
            reference_run, correction_runs
        )

        # Calculate recommended weights
        recommended_weights = self.calculate_optimal_correction_weights(
            reference_run, influence_coeffs
        )

        # Calculate vibration reduction
        vibration_reduction = {}
        if final_run:
            # Use actual final run measurements
            vibration_reduction = self.calculate_vibration_reduction(
                reference_run, final_run
            )
        elif recommended_weights:
            # Predict reduction based on recommended weights
            vibration_reduction = self.calculate_predicted_vibration_reduction(
                reference_run, recommended_weights, influence_coeffs
            )

        return BalancingAnalysis(
            order_id=order_id,
            reference_run=reference_run,
            correction_runs=correction_runs,
            influence_coefficients=influence_coeffs,
            recommended_weights=recommended_weights,
            vibration_reduction=vibration_reduction
        )

    def generate_influence_matrix_report(
        self,
        influence_coefficients: List[InfluenceCoefficient]
    ) -> str:
        """
        Generate a formatted report of the influence coefficient matrix

        Args:
            influence_coefficients: List of calculated coefficients

        Returns:
            Formatted string report
        """
        # Group by correction plane and measurement plane
        matrix = {}
        for coef in influence_coefficients:
            key = (coef.correction_plane, coef.measurement_plane)
            matrix[key] = coef

        report = "Influence Coefficient Matrix\n"
        report += "=" * 80 + "\n\n"

        # Get unique planes
        correction_planes = sorted(set(k[0] for k in matrix.keys()))
        measurement_planes = sorted(set(k[1] for k in matrix.keys()))

        # Create table
        report += f"{'Measurement Plane':<20}"
        for cp in correction_planes:
            report += f"Correction Plane {cp:<15}"
        report += "\n"
        report += "-" * 80 + "\n"

        for mp in measurement_planes:
            report += f"{mp:<20}"
            for cp in correction_planes:
                if (cp, mp) in matrix:
                    coef = matrix[(cp, mp)]
                    report += f"{coef.magnitude:.4f}∠{coef.phase_deg:.1f}°{' '*5}"
                else:
                    report += f"{'N/A':<25}"
            report += "\n"

        return report
