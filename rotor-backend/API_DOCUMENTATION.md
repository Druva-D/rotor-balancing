# Rotor Plane Influence Analyzer - API Documentation

## Table of Contents

- [Overview](#overview)
- [Base URL](#base-url)
- [Authentication](#authentication)
- [Common Response Formats](#common-response-formats)
- [Error Handling](#error-handling)
- [Endpoints](#endpoints)
  - [Root & Health](#root--health)
  - [Order Analysis](#order-analysis)
  - [File Upload Analysis](#file-upload-analysis)
  - [Order Summary](#order-summary)
  - [Influence Coefficients](#influence-coefficients)
- [Data Models](#data-models)
- [Usage Examples](#usage-examples)
- [Rate Limits](#rate-limits)
- [Changelog](#changelog)

---

## Overview

The Rotor Plane Influence Analyzer API provides endpoints for analyzing vibration data from rotating machinery. It calculates influence coefficients, recommends optimal correction weights, and provides statistical analysis of rotor dynamics.

**Version:** 1.0.0
**API Type:** REST
**Data Format:** JSON
**File Upload Format:** multipart/form-data

---

## Base URL

```
http://localhost:8000
```

For production deployments, replace with your actual domain.

---

## Authentication

**Current Version:** No authentication required.

**Future Versions:** May implement API key authentication or OAuth2.

---

## Common Response Formats

### Success Response

```json
{
  "status": "success",
  "data": { ... }
}
```

### Error Response

```json
{
  "detail": "Error message description"
}
```

---

## Error Handling

### HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 400 | Bad Request - Invalid input data |
| 404 | Not Found - Resource doesn't exist |
| 422 | Unprocessable Entity - Validation error |
| 500 | Internal Server Error |

### Common Error Scenarios

1. **Missing Reference File**
   ```json
   {
     "detail": "No reference run file found. Expected Ref_run.csv or similar."
   }
   ```

2. **Invalid File Format**
   ```json
   {
     "detail": "CSV parsing error: Invalid column count"
   }
   ```

3. **Order Not Found**
   ```json
   {
     "detail": "Order 10009 not found"
   }
   ```

---

## Endpoints

### Root & Health

#### GET `/`

Get API information and available endpoints.

**Response:**

```json
{
  "message": "Rotor Plane Influence Analyzer API",
  "version": "1.0.0",
  "endpoints": {
    "analyze_order": "/api/analyze/order",
    "analyze_files": "/api/analyze/files",
    "upload": "/api/upload",
    "health": "/health"
  }
}
```

#### GET `/health`

Health check endpoint for monitoring.

**Response:**

```json
{
  "status": "healthy"
}
```

---

### Order Analysis

#### POST `/api/analyze/order`

Analyze all files in an order directory and calculate influence coefficients.

**Request Body:**

```json
{
  "order_path": "Order/10009"
}
```

**Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| order_path | string | Yes | Path to order directory containing CSV files |

**Response:** `AnalysisResultResponse`

```json
{
  "order_id": "10009",
  "reference_file": "Ref_Run.csv",
  "correction_files": [
    "Run_1.csv",
    "Run_2.csv",
    "Run_3.csv",
    "Run_4.csv",
    "Run_5.csv"
  ],
  "influence_coefficients": [
    {
      "correction_plane": 1,
      "measurement_plane": "P1",
      "magnitude": 0.0064,
      "phase_deg": -81.5
    },
    {
      "correction_plane": 1,
      "measurement_plane": "P2",
      "magnitude": 0.0335,
      "phase_deg": -84.1
    }
  ],
  "recommended_weights": [
    {
      "plane": 1,
      "mass_g": 8.36,
      "angle_deg": 224.7
    },
    {
      "plane": 2,
      "mass_g": 6.14,
      "angle_deg": 269.1
    }
  ],
  "vibration_reduction": {
    "p1_amount": 45.6,
    "p2_amount": 52.3,
    "svx1_amount": 38.2,
    "svy1_amount": 41.7,
    "svx2_amount": 35.9,
    "svy2_amount": 39.4
  },
  "vibration_stats": {
    "p1_amount": {
      "mean": 0.2738,
      "std": 0.3904,
      "min": 0.0871,
      "max": 1.7720,
      "median": 0.1045
    },
    "p2_amount": {
      "mean": 0.5661,
      "std": 0.7260,
      "min": 0.1220,
      "max": 2.8840,
      "median": 0.1800
    }
  }
}
```

**Example cURL:**

```bash
curl -X POST "http://localhost:8000/api/analyze/order" \
  -H "Content-Type: application/json" \
  -d '{"order_path": "Order/10009"}'
```

**Example Python:**

```python
import requests

response = requests.post(
    "http://localhost:8000/api/analyze/order",
    json={"order_path": "Order/10009"}
)
data = response.json()
print(f"Found {len(data['influence_coefficients'])} influence coefficients")
```

---

### File Upload Analysis

#### POST `/api/analyze/files`

Upload CSV files and perform analysis without requiring a directory structure.

**Request:** `multipart/form-data`

**Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| reference_file | file | Yes | Reference run CSV file |
| correction_files | file[] | Yes | One or more correction run CSV files |

**Response:** `AnalysisResultResponse` (same format as `/api/analyze/order`)

**Example cURL:**

```bash
curl -X POST "http://localhost:8000/api/analyze/files" \
  -F "reference_file=@Order/10009/Ref_Run.csv" \
  -F "correction_files=@Order/10009/Run_1.csv" \
  -F "correction_files=@Order/10009/Run_2.csv" \
  -F "correction_files=@Order/10009/Run_3.csv"
```

**Example Python:**

```python
import requests

files = {
    'reference_file': open('Order/10009/Ref_Run.csv', 'rb'),
    'correction_files': [
        open('Order/10009/Run_1.csv', 'rb'),
        open('Order/10009/Run_2.csv', 'rb'),
    ]
}

response = requests.post(
    "http://localhost:8000/api/analyze/files",
    files=files
)
data = response.json()
```

**Example JavaScript (fetch):**

```javascript
const formData = new FormData();
formData.append('reference_file', referenceFile);
formData.append('correction_files', correctionFile1);
formData.append('correction_files', correctionFile2);

const response = await fetch('http://localhost:8000/api/analyze/files', {
  method: 'POST',
  body: formData
});

const data = await response.json();
```

---

### Order Summary

#### GET `/api/orders/{order_id}/summary`

Get summary statistics for an order without performing full analysis.

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| order_id | string | Yes | Order identifier (e.g., "10009") |

**Query Parameters:**

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| base_path | string | No | "Order" | Base directory path containing orders |

**Response:**

```json
{
  "order_id": "10009",
  "has_reference": true,
  "num_correction_runs": 2,
  "num_run_files": 5,
  "reference_stats": {
    "p1_amount": {
      "mean": 0.2738,
      "std": 0.3904,
      "min": 0.0871,
      "max": 1.7720,
      "median": 0.1045
    }
  },
  "reference_avg_speed": 4433.74,
  "files": [
    {
      "name": "Ref_Run.csv",
      "type": "reference",
      "num_measurements": 1439
    },
    {
      "name": "Run_1.csv",
      "type": "run",
      "num_measurements": 1353,
      "correction_weights": [
        {
          "plane": 1,
          "mass_g": 45.15,
          "angle_deg": 230
        }
      ]
    }
  ]
}
```

**Example cURL:**

```bash
curl "http://localhost:8000/api/orders/10009/summary?base_path=Order"
```

**Example Python:**

```python
import requests

response = requests.get(
    "http://localhost:8000/api/orders/10009/summary",
    params={"base_path": "Order"}
)
summary = response.json()
print(f"Order has {summary['num_run_files']} run files")
```

---

### Influence Coefficients

#### POST `/api/calculate/influence-coefficients`

Calculate influence coefficients between a reference and corrected run.

**Request:** `multipart/form-data`

**Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| reference_file | file | Yes | Reference run CSV file |
| corrected_file | file | Yes | Corrected run CSV file |

**Response:**

```json
{
  "reference_file": "Ref_Run.csv",
  "corrected_file": "Run_1.csv",
  "influence_coefficients": [
    {
      "correction_plane": 1,
      "measurement_plane": "P1",
      "magnitude": 0.0064,
      "phase_deg": -81.5,
      "complex_notation": "0.0064∠-81.5°"
    },
    {
      "correction_plane": 1,
      "measurement_plane": "P2",
      "magnitude": 0.0335,
      "phase_deg": -84.1,
      "complex_notation": "0.0335∠-84.1°"
    },
    {
      "correction_plane": 1,
      "measurement_plane": "SVX1",
      "magnitude": 0.2973,
      "phase_deg": -51.5,
      "complex_notation": "0.2973∠-51.5°"
    },
    {
      "correction_plane": 1,
      "measurement_plane": "SVY1",
      "magnitude": 0.2261,
      "phase_deg": -71.2,
      "complex_notation": "0.2261∠-71.2°"
    },
    {
      "correction_plane": 1,
      "measurement_plane": "SVX2",
      "magnitude": 0.1511,
      "phase_deg": -18.3,
      "complex_notation": "0.1511∠-18.3°"
    },
    {
      "correction_plane": 1,
      "measurement_plane": "SVY2",
      "magnitude": 0.1263,
      "phase_deg": -81.4,
      "complex_notation": "0.1263∠-81.4°"
    }
  ]
}
```

**Example cURL:**

```bash
curl -X POST "http://localhost:8000/api/calculate/influence-coefficients" \
  -F "reference_file=@Order/10009/Ref_Run.csv" \
  -F "corrected_file=@Order/10009/Run_1.csv"
```

---

## Data Models

### AnalysisResultResponse

Complete analysis result including influence coefficients and recommendations.

| Field | Type | Description |
|-------|------|-------------|
| order_id | string | Order identifier |
| reference_file | string | Reference file name |
| correction_files | string[] | List of correction file names |
| influence_coefficients | InfluenceCoefficientResponse[] | Calculated influence coefficients |
| recommended_weights | CorrectionWeightResponse[] | Optimal correction weights |
| vibration_reduction | object | Percentage reduction per measurement plane |
| vibration_stats | object | Statistical summary of vibrations |

### InfluenceCoefficientResponse

Represents the influence of a correction weight on vibration.

| Field | Type | Description |
|-------|------|-------------|
| correction_plane | integer | Correction plane number (1-N) |
| measurement_plane | string | Measurement location (P1, P2, SVX1, etc.) |
| magnitude | float | Influence magnitude (vibration per gram) |
| phase_deg | float | Phase angle in degrees (-180 to 180) |

**Interpretation:**
- `magnitude`: How much vibration changes per gram of weight added
- `phase_deg`: Angular relationship between weight and vibration

**Example:**
```
IC = 0.0064∠-81.5°
```
Adding 1g at 0° causes 0.0064 mm/s vibration at -81.5°.

### CorrectionWeightResponse

Recommended correction weight to minimize vibration.

| Field | Type | Description |
|-------|------|-------------|
| plane | integer | Correction plane number |
| mass_g | float | Mass in grams |
| angle_deg | float | Angle in degrees (0-360) |

**Example:**
```json
{
  "plane": 2,
  "mass_g": 15.43,
  "angle_deg": 285.2
}
```
Add 15.43 grams at 285.2 degrees on correction plane 2.

### VibrationStatsResponse

Statistical summary of vibration measurements.

| Field | Type | Description |
|-------|------|-------------|
| field | string | Measurement field name |
| mean | float | Average value |
| std | float | Standard deviation |
| min | float | Minimum value |
| max | float | Maximum value |
| median | float | Median value |

---

## Usage Examples

### Complete Workflow Example

```python
import requests
import json

BASE_URL = "http://localhost:8000"

# 1. Check API health
health = requests.get(f"{BASE_URL}/health").json()
print(f"API Status: {health['status']}")

# 2. Get order summary
summary = requests.get(
    f"{BASE_URL}/api/orders/10009/summary",
    params={"base_path": "Order"}
).json()

print(f"Order {summary['order_id']}:")
print(f"  - Reference speed: {summary['reference_avg_speed']:.2f} RPM")
print(f"  - Run files: {summary['num_run_files']}")

# 3. Perform complete analysis
analysis = requests.post(
    f"{BASE_URL}/api/analyze/order",
    json={"order_path": "Order/10009"}
).json()

print(f"\nAnalysis Results:")
print(f"  - Influence coefficients: {len(analysis['influence_coefficients'])}")
print(f"  - Recommended weights: {len(analysis['recommended_weights'])}")

# 4. Display recommendations
print("\nRecommended Correction Weights:")
for weight in analysis['recommended_weights']:
    print(f"  Plane {weight['plane']}: {weight['mass_g']:.2f}g @ {weight['angle_deg']:.1f}°")

# 5. Display vibration reduction
print("\nExpected Vibration Reduction:")
for field, reduction in analysis['vibration_reduction'].items():
    print(f"  {field}: {reduction:.1f}%")

# 6. Save results
with open('analysis_results.json', 'w') as f:
    json.dump(analysis, f, indent=2)
```

### Batch Processing Multiple Orders

```python
import requests
from pathlib import Path

BASE_URL = "http://localhost:8000"
order_dir = Path("Order")

results = {}
for order_path in order_dir.glob("*"):
    if order_path.is_dir():
        order_id = order_path.name

        try:
            response = requests.post(
                f"{BASE_URL}/api/analyze/order",
                json={"order_path": str(order_path)}
            )
            response.raise_for_status()
            results[order_id] = response.json()
            print(f"✓ Analyzed order {order_id}")
        except Exception as e:
            print(f"✗ Failed order {order_id}: {e}")

print(f"\nSuccessfully analyzed {len(results)} orders")
```

### Real-time Upload and Analysis

```python
import requests
from pathlib import Path

def analyze_uploaded_files(ref_path, corr_paths):
    """Upload files and get immediate analysis"""

    files = {
        'reference_file': open(ref_path, 'rb'),
        'correction_files': [open(p, 'rb') for p in corr_paths]
    }

    response = requests.post(
        "http://localhost:8000/api/analyze/files",
        files=files
    )

    # Close file handles
    files['reference_file'].close()
    for f in files['correction_files']:
        f.close()

    return response.json()

# Usage
ref = "Order/10009/Ref_Run.csv"
corr = ["Order/10009/Run_1.csv", "Order/10009/Run_2.csv"]

results = analyze_uploaded_files(ref, corr)
print(f"Calculated {len(results['influence_coefficients'])} coefficients")
```

---

## Rate Limits

**Current Version:** No rate limits implemented.

**Recommended Production Limits:**
- 100 requests per minute per IP
- 1000 requests per hour per IP
- File upload size limit: 100MB per file

---

## CSV File Format

### Expected Structure

#### Reference Run File (Ref_Run.csv)

```csv
Speed [rpm];Time [s];P1 Amount [mm/s rms];P1 Angle [°];...
7854;545;1.046;45;1.070;1.801;220;1.823;...
7854;546;1.045;45;1.069;1.802;219;1.824;...
```

#### Correction Run File (Run_1.csv)

```csv
Applied weights
Correction plane;Mass [g];Angle [°]
Plane 1;45.15;230
###
Speed [rpm];Time [s];P1 Amount [mm/s rms];P1 Angle [°];...
7472;435;1.865;340;1.877;3.348;151;3.372;...
```

### Column Definitions

| Column | Unit | Description |
|--------|------|-------------|
| Speed [rpm] | RPM | Rotational speed |
| Time [s] | seconds | Measurement time |
| P1 Amount | mm/s rms | Probe 1 vibration magnitude |
| P1 Angle | degrees | Probe 1 phase angle |
| P1 (Overall Shaft) | mm/s rms | Probe 1 overall vibration |
| P2 Amount | mm/s rms | Probe 2 vibration magnitude |
| P2 Angle | degrees | Probe 2 phase angle |
| SVX1 Amount | μm pp | Shaft vibration X1 magnitude |
| SVX1 Angle | degrees | Shaft vibration X1 phase |
| SVX1 (DC) | μm | X1 DC offset |
| SVY1 Amount | μm pp | Shaft vibration Y1 magnitude |
| SVY1 Angle | degrees | Shaft vibration Y1 phase |
| SVY1 (DC) | μm | Y1 DC offset |
| SVX2 Amount | μm pp | Shaft vibration X2 magnitude |
| SVX2 Angle | degrees | Shaft vibration X2 phase |
| SVX2 (DC) | μm | X2 DC offset |
| SVY2 Amount | μm pp | Shaft vibration Y2 magnitude |
| SVY2 Angle | degrees | Shaft vibration Y2 phase |
| SVY2 (DC) | μm | Y2 DC offset |

---

## Interactive API Documentation

FastAPI provides automatic interactive documentation:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **OpenAPI JSON**: http://localhost:8000/openapi.json

These interfaces allow you to:
- Test endpoints directly in the browser
- View detailed request/response schemas
- Download OpenAPI specification

---

## WebSocket Support (Future)

Planned for v2.0:

```javascript
// Future implementation
const ws = new WebSocket('ws://localhost:8000/ws/analyze');

ws.onmessage = (event) => {
  const progress = JSON.parse(event.data);
  console.log(`Analysis ${progress.percent}% complete`);
};
```

---

## Changelog

### Version 1.0.0 (Current)
- Initial release
- Order directory analysis
- File upload analysis
- Influence coefficient calculation
- Optimal weight recommendations
- Statistical analysis
- REST API endpoints

### Planned for 1.1.0
- Batch order processing endpoint
- Historical trend analysis
- Export to PDF/Excel
- WebSocket progress updates

### Planned for 2.0.0
- Real-time data ingestion
- Machine learning predictions
- Multi-speed balancing
- Advanced visualization endpoints

---

## Support & Contact

For API issues or questions:
- Check the [README](README.md) for detailed documentation
- Review [QUICKSTART.md](QUICKSTART.md) for usage examples
- Run [example_usage.py](example_usage.py) for working code samples

---

## License

Proprietary - Internal use only
