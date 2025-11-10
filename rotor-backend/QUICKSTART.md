# Quick Start Guide

## Installation

This project uses `uv` for dependency management. If you don't have `uv` installed:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

Then install dependencies:

```bash
uv sync
```

## Run Example Analysis

```bash
uv run python example_usage.py
```

This will analyze Order 10009 and display:
- Vibration statistics from reference run
- Influence coefficients for all correction planes
- Recommended optimal correction weights
- Complete influence coefficient matrix

## Start the API Server

```bash
uv run uvicorn api:app --reload --host 0.0.0.0 --port 8000
```

Access the interactive API documentation at: http://localhost:8000/docs

## API Usage Examples

### 1. Analyze an Order Directory

```bash
curl -X POST "http://localhost:8000/api/analyze/order" \
  -H "Content-Type: application/json" \
  -d '{"order_path": "../Order/10009"}'
```

### 2. Get Order Summary

```bash
curl "http://localhost:8000/api/orders/10009/summary?base_path=../Order"
```

### 3. Upload and Analyze Files

```bash
curl -X POST "http://localhost:8000/api/analyze/files" \
  -F "reference_file=@../Order/10009/Ref_Run.csv" \
  -F "correction_files=@../Order/10009/Run_1.csv" \
  -F "correction_files=@../Order/10009/Run_2.csv"
```

## Python Library Usage

```python
from csv_parser import RotorDataParser
from analyzer import RotorPlaneAnalyzer

# Parse order directory
parser = RotorDataParser()
reference_run, correction_runs, run_files = parser.parse_order_directory("../Order/10009")

# Use run files that have correction weights
correction_runs = [run for run in run_files if run.correction_weights]

# Calculate influence coefficients
analyzer = RotorPlaneAnalyzer()
influence_coeffs = analyzer.calculate_all_influence_coefficients(
    reference_run, correction_runs
)

# Get recommended weights
recommended_weights = analyzer.calculate_optimal_correction_weights(
    reference_run, influence_coeffs
)

print(f"Recommended weights: {len(recommended_weights)}")
for weight in recommended_weights:
    print(f"  Plane {weight.plane}: {weight.mass_g:.2f}g @ {weight.angle_deg:.1f}°")
```

## Understanding the Output

### Influence Coefficients

Influence coefficients show how adding weight at a correction plane affects vibration at measurement planes:

```
IC = (V_after - V_before) / W_correction
```

Example: `0.0064∠-81.5°` means:
- Magnitude: 0.0064 (vibration change per gram)
- Phase: -81.5° (angular relationship)

### Recommended Weights

The system calculates optimal weights to minimize vibration at measurement planes P1 and P2:

```
Plane 2: 6.14g @ 269.1°
```

This means adding 6.14 grams at 269.1 degrees on correction plane 2.

## Data Structure

Expected directory structure:
```
Order/
  10009/
    Ref_Run.csv       # Reference/baseline measurements
    Run_1.csv         # Measurements with correction weight on Plane 1
    Run_2.csv         # Measurements with correction weight on Plane 2
    ...
    Corr_1.csv        # Alternative correction measurements
    Final_Run.csv     # Final measurements after all corrections
```

## Troubleshooting

**Issue**: No influence coefficients calculated

**Solution**: Ensure your Run_*.csv files contain the "Applied weights" header section:
```
Applied weights
Correction plane;Mass [g];Angle [°]
Plane 1;45.15;230
###
```

**Issue**: File not found errors

**Solution**: Check that paths are relative to where you're running the script from. The example assumes you're in the `rotor-backend` directory.

## Next Steps

- Review the influence coefficient matrix to understand rotor dynamics
- Compare recommended weights with what was actually applied
- Use the API to integrate with other systems
- Analyze multiple orders in batch mode
