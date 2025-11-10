"""
CSV parser for rotor vibration data files
"""
import csv
import re
from pathlib import Path
from typing import List, Tuple, Optional
from models import RunData, VibrationMeasurement, CorrectionWeight


class RotorDataParser:
    """Parser for rotor vibration CSV files"""

    @staticmethod
    def parse_correction_weight_line(line: str) -> Optional[CorrectionWeight]:
        """
        Parse correction weight line like: 'Plane 2;23.48;319'
        Returns CorrectionWeight or None if not a valid weight line
        """
        parts = [p.strip() for p in line.split(';')]
        if len(parts) != 3:
            return None

        # Extract plane number
        plane_match = re.search(r'Plane\s+(\d+)', parts[0], re.IGNORECASE)
        if not plane_match:
            return None

        try:
            plane = int(plane_match.group(1))
            mass = float(parts[1])
            angle = float(parts[2])
            return CorrectionWeight(plane=plane, mass_g=mass, angle_deg=angle)
        except (ValueError, IndexError):
            return None

    @staticmethod
    def parse_measurement_line(line: str) -> Optional[VibrationMeasurement]:
        """
        Parse a line of vibration measurements
        Expected format: Speed;Time;P1 Amount;P1 Angle;...
        """
        parts = [p.strip() for p in line.split(';')]

        # Should have 24 columns
        if len(parts) != 24:
            return None

        try:
            return VibrationMeasurement(
                speed_rpm=float(parts[0]),
                time_s=float(parts[1]),
                p1_amount=float(parts[2]),
                p1_angle=float(parts[3]),
                p1_overall=float(parts[4]),
                p2_amount=float(parts[5]),
                p2_angle=float(parts[6]),
                p2_overall=float(parts[7]),
                svx1_amount=float(parts[8]),
                svx1_angle=float(parts[9]),
                svx1_overall=float(parts[10]),
                svx1_dc=float(parts[11]),
                svy1_amount=float(parts[12]),
                svy1_angle=float(parts[13]),
                svy1_overall=float(parts[14]),
                svy1_dc=float(parts[15]),
                svx2_amount=float(parts[16]),
                svx2_angle=float(parts[17]),
                svx2_overall=float(parts[18]),
                svx2_dc=float(parts[19]),
                svy2_amount=float(parts[20]),
                svy2_angle=float(parts[21]),
                svy2_overall=float(parts[22]),
                svy2_dc=float(parts[23])
            )
        except (ValueError, IndexError):
            return None

    @classmethod
    def parse_file(cls, file_path: str) -> RunData:
        """
        Parse a CSV file containing rotor vibration data

        Args:
            file_path: Path to CSV file

        Returns:
            RunData object containing parsed measurements and correction weights
        """
        path = Path(file_path)
        run_data = RunData(file_name=path.name)

        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            lines = f.readlines()

        in_measurement_section = False

        for line in lines:
            line = line.strip()
            if not line:
                continue

            # Check for section delimiter
            if line == '###':
                in_measurement_section = True
                continue

            # Check if this is the header line
            if 'Speed [rpm]' in line and 'Time [s]' in line:
                in_measurement_section = True
                continue

            # Try to parse as correction weight
            if not in_measurement_section:
                if 'Applied weights' in line or 'Correction plane' in line:
                    continue

                weight = cls.parse_correction_weight_line(line)
                if weight:
                    run_data.correction_weights.append(weight)
                    continue

            # Parse measurement data
            if in_measurement_section:
                measurement = cls.parse_measurement_line(line)
                if measurement:
                    run_data.measurements.append(measurement)

        return run_data

    @classmethod
    def parse_order_directory(cls, order_path: str) -> Tuple[Optional[RunData], List[RunData], List[RunData]]:
        """
        Parse all files in an order directory

        Args:
            order_path: Path to order directory

        Returns:
            Tuple of (reference_run, correction_runs, run_files)
            - reference_run: The reference/baseline run
            - correction_runs: Runs with corrections applied (Corr_*.csv)
            - run_files: Regular run files (Run_*.csv)
        """
        order_dir = Path(order_path)

        reference_run = None
        correction_runs = []
        run_files = []

        # Find reference run
        for ref_pattern in ['Ref_run.csv', 'Ref_Run.csv', 'ref_run.csv', 'Ref run.csv']:
            ref_file = order_dir / ref_pattern
            if ref_file.exists():
                reference_run = cls.parse_file(str(ref_file))
                break

        # Parse correction runs
        for corr_file in sorted(order_dir.glob('[Cc]orr*.csv')):
            correction_runs.append(cls.parse_file(str(corr_file)))

        # Parse regular runs
        for run_file in sorted(order_dir.glob('[Rr]un*.csv')):
            run_files.append(cls.parse_file(str(run_file)))

        return reference_run, correction_runs, run_files
