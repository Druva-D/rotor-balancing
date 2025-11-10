# Rotor Plane Influence Analyzer

A comprehensive backend system for analyzing rotor plane influence coefficients from vibration measurement data. This system processes CSV files containing rotor vibration measurements and calculates influence coefficients to optimize balancing corrections.

## 📚 Documentation

- **[API_DOCUMENTATION.md](API_DOCUMENTATION.md)** - Complete REST API reference with examples
- **[API_TESTING_GUIDE.md](API_TESTING_GUIDE.md)** - Comprehensive testing guide
- **[QUICKSTART.md](QUICKSTART.md)** - Quick start guide for getting started
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - Technical overview and architecture
- **[postman_collection.json](postman_collection.json)** - Postman collection for API testing
- **[api_client.py](api_client.py)** - Python client library
- **[example_requests.sh](example_requests.sh)** - Shell script with example requests

## Overview

This backend analyzes vibration data from rotating machinery to:
- Calculate influence coefficients for rotor correction planes
- Determine optimal correction weights for balancing
- Track vibration reduction across multiple correction runs
- Provide statistical analysis of vibration measurements

## Features

- **CSV Parsing**: Robust parser for rotor vibration data files
- **Influence Coefficient Calculation**: Computes the effect of correction weights on vibration
- **Optimal Weight Calculation**: Determines recommended correction weights
- **REST API**: FastAPI-based endpoints for analysis operations
- **Batch Processing**: Analyze entire order directories
- **Statistical Analysis**: Comprehensive vibration statistics

## Architecture

### Core Components

1. **models.py**: Data models for measurements, corrections, and analysis results
2. **csv_parser.py**: Parser for CSV files with vibration data
3. **analyzer.py**: Algorithms for influence coefficient calculation and optimization
4. **api.py**: FastAPI REST API endpoints

### Data Flow

```
CSV Files → Parser → Data Models → Analyzer → Results → API Response
```

## Installation

```bash
pip install -r requirements.txt
```

### Requirements
- Python 3.8+
- FastAPI
- NumPy
- Uvicorn
- Pydantic

## Data Format

### CSV File Structure

The system expects CSV files with the following structure:

#### Reference Run (Ref_run.csv)
- Contains baseline vibration measurements without corrections
- 24 columns of measurement data
- Speed, time, and vibration measurements from multiple sensors

#### Correction Runs (Corr_*.csv, Run_*.csv)
- Contains measurements after applying correction weights
- Header section with applied weights:
  ```
  Applied weights
  Correction plane;Mass [g];Angle [°]
  Plane 2;23.48;319
  ###
  ```
- Followed by measurement data (same format as reference)

### Measurement Columns

| Column | Description | Unit |
|--------|-------------|------|
| Speed [rpm] | Rotational speed | RPM |
| Time [s] | Measurement time | seconds |
| P1 Amount | Probe 1 vibration magnitude | mm/s rms |
| P1 Angle | Probe 1 phase angle | degrees |
| P2 Amount | Probe 2 vibration magnitude | mm/s rms |
| P2 Angle | Probe 2 phase angle | degrees |
| SVX1/SVY1 | Shaft vibration plane 1 | μm pp |
| SVX2/SVY2 | Shaft vibration plane 2 | μm pp |

## Usage

### 1. Command Line Example

```python
python example_usage.py
```

This will analyze the Order/10009 directory and display:
- Vibration statistics
- Influence coefficients
- Recommended correction weights
- Vibration reduction percentages

### 2. REST API

Start the API server:

```bash
python api.py
```

Or using uvicorn:

```bash
uvicorn api:app --reload --host 0.0.0.0 --port 8000
```

#### API Endpoints

**Analyze Order Directory**
```http
POST /api/analyze/order
Content-Type: application/json

{
  "order_path": "Order/10009"
}
```

**Upload and Analyze Files**
```http
POST /api/analyze/files
Content-Type: multipart/form-data

reference_file: (binary)
correction_files: (binary)
```

**Get Order Summary**
```http
GET /api/orders/{order_id}/summary?base_path=Order
```

**Calculate Influence Coefficients**
```http
POST /api/calculate/influence-coefficients
Content-Type: multipart/form-data

reference_file: (binary)
corrected_file: (binary)
```

### 3. Python Library Usage

```python
from csv_parser import RotorDataParser
from analyzer import RotorPlaneAnalyzer

# Initialize
parser = RotorDataParser()
analyzer = RotorPlaneAnalyzer()

# Parse files
reference_run, correction_runs, run_files = parser.parse_order_directory("Order/10009")

# Calculate influence coefficients
influence_coeffs = analyzer.calculate_all_influence_coefficients(
    reference_run, correction_runs
)

# Get optimal weights
recommended_weights = analyzer.calculate_optimal_correction_weights(
    reference_run, influence_coeffs
)

# Full analysis
analysis = analyzer.analyze_order(
    order_id="10009",
    reference_run=reference_run,
    correction_runs=correction_runs
)
```

## Algorithm Details

### Influence Coefficient Calculation

The influence coefficient represents how a correction weight affects vibration:

```
IC = (V_corrected - V_reference) / W_correction
```

Where:
- `V_reference`: Vibration vector before correction
- `V_corrected`: Vibration vector after correction
- `W_correction`: Correction weight (mass × e^(i×angle))

### Optimal Weight Calculation

Uses least squares to solve:

```
[Influence Matrix] × [Weights] = -[Current Vibration]
```

This minimizes vibration at the target measurement planes.

### Complex Vector Representation

Vibrations are represented as complex numbers:
- Magnitude: Vibration amplitude
- Phase: Angular position

```
V = magnitude × e^(i×phase)
```

### Expected Results Calculation Algorithm

The system calculates expected vibration after applying recommended correction weights:

#### Step 1: Parse Input Data

```python
# Extract vibration measurements from CSV files
V_reference = parse_vibration_measurements(reference_file)
# Convert to complex vectors: V = magnitude × e^(i×phase_rad)
V_ref_complex = magnitude * exp(1j * phase_in_radians)
```

#### Step 2: Calculate Influence Coefficients

For each correction run with trial weight W_trial:

```python
# Measure vibration after adding trial weight
V_corrected = parse_vibration_measurements(correction_file)

# Calculate influence coefficient
IC = (V_corrected - V_reference) / W_trial

# Where W_trial is a complex number:
W_trial = mass_grams × e^(i×angle_radians)

# Result: IC represents mm/s per gram
# Example: IC = 0.0064∠-81.5° means 1g causes 0.0064 mm/s at -81.5°
```

#### Step 3: Build Influence Matrix

Create matrix A where each element a_ij represents:
- i = measurement plane (P1, P2, SVX1, SVY1, SVX2, SVY2)
- j = correction plane (1, 2, 3, ..., N)

```
     Plane 1      Plane 2      Plane 3
P1   IC_11        IC_12        IC_13
P2   IC_21        IC_22        IC_23
SVX1 IC_31        IC_32        IC_33
...
```

#### Step 4: Calculate Optimal Correction Weights

Solve the linear system to minimize vibration:

```python
# For each correction plane j:
# Average the influence coefficients across target planes (typically P1, P2)
IC_avg_j = mean([IC_1j, IC_2j])  # Average for plane j

# Average current vibration at target planes
V_current = mean([V_ref_P1, V_ref_P2])

# Optimal weight to cancel vibration
W_optimal_j = -V_current / IC_avg_j

# Extract magnitude and phase
mass_g = abs(W_optimal_j)
angle_deg = angle(W_optimal_j) % 360  # Normalize to 0-360°
```

#### Step 5: Predict Expected Vibration

Calculate expected vibration after applying all recommended weights:

```python
# For each measurement plane i:
V_expected_i = V_reference_i + sum(IC_ij × W_optimal_j for all j)

# Where:
# - V_reference_i = current vibration at plane i
# - IC_ij = influence coefficient (plane j → measurement i)
# - W_optimal_j = recommended weight at correction plane j

# Example calculation for P1:
V_expected_P1 = V_ref_P1 + (IC_11×W_1 + IC_12×W_2 + IC_13×W_3 + ...)
```

#### Step 6: Calculate Vibration Reduction

Compare predicted vibration to current vibration:

```python
# For each measurement plane:
V_before = abs(V_reference_i)  # Magnitude before correction
V_after = abs(V_expected_i)     # Magnitude after correction

# Reduction percentage
reduction_percent = ((V_before - V_after) / V_before) × 100%

# Example:
# P1 before: 1.046 mm/s
# P1 after:  0.569 mm/s
# Reduction: (1.046 - 0.569) / 1.046 × 100% = 45.6%
```

#### Step 7: Statistical Analysis

Compute statistics across all measurements:

```python
# For each measurement field (p1_amount, p2_amount, etc.):
measurements = [m.field_value for m in run.measurements]

stats = {
    'mean': numpy.mean(measurements),
    'std': numpy.std(measurements),
    'min': numpy.min(measurements),
    'max': numpy.max(measurements),
    'median': numpy.median(measurements)
}
```

### Complete Algorithm Flow

```
Input: Reference Run + N Correction Runs
│
├─► Parse CSV files → Extract measurements
│
├─► Convert to complex vectors → V = magnitude∠phase
│
├─► Calculate N×M influence coefficients
│   (N correction planes × M measurement planes)
│
├─► Build influence matrix A[M×N]
│
├─► Solve for optimal weights: W = -A⁻¹ × V_current
│
├─► Predict expected vibration: V_new = V_ref + A×W
│
├─► Calculate reduction: (V_ref - V_new) / V_ref × 100%
│
└─► Output: {
      influence_coefficients: [...],
      recommended_weights: [...],
      vibration_reduction: {...},
      vibration_stats: {...}
    }
```

### Mathematical Properties

**Linearity Assumption:**
The algorithm assumes the rotor behaves as a linear system:
```
V_total = V_unbalance + IC_1×W_1 + IC_2×W_2 + ... + IC_N×W_N
```

**Superposition Principle:**
Effects of multiple weights can be added:
```
ΔV_total = Σ(IC_i × W_i)
```

**Optimization Goal:**
Minimize the objective function:
```
minimize: ||V_reference + A×W||²
```

Where || || represents the Euclidean norm (magnitude) of the vibration vector.

## API Response Example

```json
{
  "order_id": "10009",
  "reference_file": "Ref_Run.csv",
  "correction_files": ["Corr_1.csv", "Corr_2.csv"],
  "influence_coefficients": [
    {
      "correction_plane": 2,
      "measurement_plane": "P1",
      "magnitude": 0.0234,
      "phase_deg": 156.7
    }
  ],
  "recommended_weights": [
    {
      "plane": 2,
      "mass_g": 15.43,
      "angle_deg": 285.2
    }
  ],
  "vibration_reduction": {
    "p1_amount": 45.6,
    "p2_amount": 52.3
  },
  "vibration_stats": {
    "p1_amount": {
      "mean": 1.045,
      "std": 0.002,
      "min": 1.041,
      "max": 1.049
    }
  }
}
```

## Directory Structure

```
hackenza-2025/
├── models.py              # Data models
├── csv_parser.py          # CSV parsing logic
├── analyzer.py            # Analysis algorithms
├── api.py                 # REST API
├── example_usage.py       # Usage examples
├── requirements.txt       # Dependencies
├── README.md             # Documentation
└── Order/                # Data directory
    ├── 10000/
    ├── 10001/
    ├── ...
    └── 10009/
        ├── Ref_Run.csv
        ├── Run_1.csv
        ├── Run_2.csv
        ├── Corr_1.csv
        └── Corr_2.csv
```

## Key Concepts

### Rotor Balancing
The process of correcting mass distribution in rotating machinery to minimize vibration.

### Influence Coefficients
Mathematical representation of how adding weight at one location affects vibration at measurement points.

### Correction Planes
Specific angular locations on the rotor where correction weights can be applied.

### Measurement Planes
Locations where vibration sensors (P1, P2, SVX, SVY) measure rotor motion.

## Error Handling

The system includes comprehensive error handling:
- File validation
- Missing data detection
- Invalid format warnings
- API error responses with detailed messages

## Performance Considerations

- Large CSV files are handled efficiently
- Parallel processing support for multiple orders
- Streaming responses for large datasets
- Caching of parsed data

## Future Enhancements

- Real-time monitoring dashboard
- Machine learning for predictive balancing
- Multi-rotor system analysis
- 3D visualization of vibration patterns
- Historical trend analysis
- Automated report generation

## Contributing

This is a specialized system for rotor dynamics analysis. For modifications:
1. Understand the physics of rotor balancing
2. Maintain numerical precision in complex calculations
3. Validate against known test cases
4. Document algorithm changes

## License

Proprietary - Internal use only

## Support

For questions or issues:
- Check example_usage.py for common workflows
- Review API documentation at http://localhost:8000/docs
- Consult rotor dynamics literature for theoretical background

## Technical Notes

### Coordinate Systems
- Angles are measured in degrees (0-360)
- Phase angles follow standard rotor dynamics conventions
- Complex notation: magnitude∠phase°

### Units
- Vibration: mm/s rms or μm pp
- Mass: grams
- Speed: RPM
- Angle: degrees

### Numerical Stability
- Small influence coefficients (< 1e-10) are filtered
- Angle normalization to [0, 360)
- Robust handling of near-zero denominators
