# Complete Backend API Guide
## Rotor Plane Influence Analyzer

**Version:** 1.0.0
**Last Updated:** 2025-11-06

---

## 📋 Table of Contents

1. [System Overview](#system-overview)
2. [Quick Start](#quick-start)
3. [API Endpoints](#api-endpoints)
4. [Data Models](#data-models)
5. [Usage Examples](#usage-examples)
6. [Integration Guide](#integration-guide)
7. [Error Handling](#error-handling)
8. [Performance & Optimization](#performance--optimization)
9. [Security](#security)
10. [Deployment](#deployment)

---

## System Overview

### What is This System?

The Rotor Plane Influence Analyzer is a specialized backend system for analyzing vibration data from rotating machinery. It calculates **influence coefficients** that describe how adding correction weights affects rotor vibration.

### Key Capabilities

✅ **Parse CSV Files** - Process large vibration measurement files
✅ **Calculate Influence Coefficients** - Determine weight-to-vibration relationships
✅ **Optimize Balancing** - Recommend optimal correction weights
✅ **Statistical Analysis** - Comprehensive vibration statistics
✅ **REST API** - Easy integration with any system
✅ **Batch Processing** - Analyze multiple orders efficiently

### Technology Stack

- **Framework**: FastAPI (Python 3.10+)
- **Math Engine**: NumPy
- **Server**: Uvicorn (ASGI)
- **Validation**: Pydantic
- **Package Manager**: UV

---

## Quick Start

### Installation

```bash
# Navigate to project
cd rotor-backend

# Install dependencies with UV
uv sync

# Start the server
uv run uvicorn api:app --reload --host 0.0.0.0 --port 8000
```

### First API Call

```bash
# Test health endpoint
curl http://localhost:8000/health

# Expected response:
# {"status":"healthy"}
```

### First Analysis

```bash
curl -X POST http://localhost:8000/api/analyze/order \
  -H "Content-Type: application/json" \
  -d '{"order_path": "../Order/10009"}'
```

### Interactive Documentation

Visit http://localhost:8000/docs for Swagger UI with interactive testing.

---

## API Endpoints

### Overview Table

| Method | Endpoint | Purpose | Auth Required |
|--------|----------|---------|---------------|
| GET | `/` | API information | No |
| GET | `/health` | Health check | No |
| POST | `/api/analyze/order` | Analyze order directory | No |
| POST | `/api/analyze/files` | Upload & analyze files | No |
| GET | `/api/orders/{id}/summary` | Get order summary | No |
| POST | `/api/calculate/influence-coefficients` | Calculate ICs | No |

### Detailed Endpoint Specifications

#### 1. Health Check

```
GET /health
```

**Purpose**: Check if API is operational

**Response**: 200 OK
```json
{
  "status": "healthy"
}
```

**Use Case**: Monitoring, health checks, load balancer probes

---

#### 2. Get API Information

```
GET /
```

**Purpose**: Get API version and available endpoints

**Response**: 200 OK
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

---

#### 3. Analyze Order Directory

```
POST /api/analyze/order
```

**Purpose**: Analyze all CSV files in an order directory

**Request Body**:
```json
{
  "order_path": "Order/10009"
}
```

**Response**: 200 OK
```json
{
  "order_id": "10009",
  "reference_file": "Ref_Run.csv",
  "correction_files": ["Run_1.csv", "Run_2.csv", ...],
  "influence_coefficients": [
    {
      "correction_plane": 1,
      "measurement_plane": "P1",
      "magnitude": 0.0064,
      "phase_deg": -81.5
    }
  ],
  "recommended_weights": [
    {
      "plane": 1,
      "mass_g": 8.36,
      "angle_deg": 224.7
    }
  ],
  "vibration_reduction": {
    "p1_amount": 45.6,
    "p2_amount": 52.3
  },
  "vibration_stats": {
    "p1_amount": {
      "mean": 0.2738,
      "std": 0.3904,
      "min": 0.0871,
      "max": 1.7720,
      "median": 0.1045
    }
  }
}
```

**Error Responses**:
- 404: Order path not found
- 400: No reference file found
- 500: Internal processing error

---

#### 4. Upload and Analyze Files

```
POST /api/analyze/files
```

**Purpose**: Upload CSV files and perform analysis

**Request**: `multipart/form-data`
- `reference_file`: Reference run CSV (required)
- `correction_files`: Array of correction run CSVs (required)

**Response**: Same as `/api/analyze/order`

**Example cURL**:
```bash
curl -X POST http://localhost:8000/api/analyze/files \
  -F "reference_file=@Ref_Run.csv" \
  -F "correction_files=@Run_1.csv" \
  -F "correction_files=@Run_2.csv"
```

---

#### 5. Get Order Summary

```
GET /api/orders/{order_id}/summary
```

**Purpose**: Get order statistics without full analysis

**Parameters**:
- `order_id` (path): Order identifier
- `base_path` (query): Base directory (default: "Order")

**Response**: 200 OK
```json
{
  "order_id": "10009",
  "has_reference": true,
  "num_correction_runs": 2,
  "num_run_files": 5,
  "reference_stats": { ... },
  "reference_avg_speed": 4433.74,
  "files": [
    {
      "name": "Ref_Run.csv",
      "type": "reference",
      "num_measurements": 1439
    }
  ]
}
```

---

#### 6. Calculate Influence Coefficients

```
POST /api/calculate/influence-coefficients
```

**Purpose**: Calculate ICs between two runs

**Request**: `multipart/form-data`
- `reference_file`: Reference run CSV
- `corrected_file`: Corrected run CSV

**Response**: 200 OK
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
    }
  ]
}
```

---

## Data Models

### InfluenceCoefficientResponse

Represents how a correction weight affects vibration.

```typescript
interface InfluenceCoefficientResponse {
  correction_plane: number;    // Plane where weight is added (1-N)
  measurement_plane: string;   // Where vibration is measured ("P1", "P2", etc.)
  magnitude: number;           // Effect strength (vibration per gram)
  phase_deg: number;           // Angular relationship (-180 to 180)
}
```

**Interpretation**:
- `magnitude = 0.0064`: Adding 1g causes 0.0064 mm/s vibration change
- `phase_deg = -81.5`: The vibration occurs at -81.5° relative to weight

### CorrectionWeightResponse

Recommended correction weight.

```typescript
interface CorrectionWeightResponse {
  plane: number;        // Correction plane number
  mass_g: number;       // Mass in grams
  angle_deg: number;    // Angle in degrees (0-360)
}
```

### VibrationStatsResponse

Statistical summary of measurements.

```typescript
interface VibrationStats {
  mean: number;
  std: number;
  min: number;
  max: number;
  median: number;
}
```

### Complete Analysis Response

```typescript
interface AnalysisResultResponse {
  order_id: string;
  reference_file: string;
  correction_files: string[];
  influence_coefficients: InfluenceCoefficientResponse[];
  recommended_weights: CorrectionWeightResponse[];
  vibration_reduction: Record<string, number>;  // Field -> percentage
  vibration_stats: Record<string, VibrationStats>;
}
```

---

## Usage Examples

### Python with Requests

```python
import requests

BASE_URL = "http://localhost:8000"

# Analyze order
response = requests.post(
    f"{BASE_URL}/api/analyze/order",
    json={"order_path": "Order/10009"}
)
analysis = response.json()

# Display results
print(f"Order: {analysis['order_id']}")
print(f"Influence Coefficients: {len(analysis['influence_coefficients'])}")

for weight in analysis['recommended_weights']:
    print(f"Plane {weight['plane']}: {weight['mass_g']:.2f}g @ {weight['angle_deg']:.1f}°")
```

### Python with Client Library

```python
from api_client import RotorAnalyzerClient

with RotorAnalyzerClient("http://localhost:8000") as client:
    # Analyze order
    analysis = client.analyze_order("Order/10009")

    # Export results
    client.export_results(analysis, "results.json")

    # Get recommendations
    for rec in client.get_recommended_weights_summary(analysis):
        print(rec)
```

### JavaScript (Node.js)

```javascript
const axios = require('axios');

const BASE_URL = 'http://localhost:8000';

async function analyzeOrder(orderPath) {
  const response = await axios.post(
    `${BASE_URL}/api/analyze/order`,
    { order_path: orderPath }
  );

  return response.data;
}

// Usage
analyzeOrder('Order/10009').then(analysis => {
  console.log(`Found ${analysis.influence_coefficients.length} coefficients`);
});
```

### JavaScript (Browser)

```javascript
async function analyzeFiles(referenceFile, correctionFiles) {
  const formData = new FormData();
  formData.append('reference_file', referenceFile);

  correctionFiles.forEach(file => {
    formData.append('correction_files', file);
  });

  const response = await fetch('http://localhost:8000/api/analyze/files', {
    method: 'POST',
    body: formData
  });

  return await response.json();
}

// Usage with file inputs
const refFile = document.getElementById('refFile').files[0];
const corrFiles = Array.from(document.getElementById('corrFiles').files);

analyzeFiles(refFile, corrFiles).then(analysis => {
  displayResults(analysis);
});
```

### cURL

```bash
# Analyze order
curl -X POST http://localhost:8000/api/analyze/order \
  -H "Content-Type: application/json" \
  -d '{"order_path": "Order/10009"}'

# Get summary
curl http://localhost:8000/api/orders/10009/summary?base_path=Order

# Upload files
curl -X POST http://localhost:8000/api/analyze/files \
  -F "reference_file=@Ref_Run.csv" \
  -F "correction_files=@Run_1.csv"
```

---

## Integration Guide

### System Integration Patterns

#### Pattern 1: Direct API Calls

Best for: Simple integrations, prototyping

```python
import requests

def analyze_rotor(order_id):
    response = requests.post(
        "http://api-server:8000/api/analyze/order",
        json={"order_path": f"orders/{order_id}"}
    )
    return response.json()
```

#### Pattern 2: Client Library

Best for: Python applications, complex workflows

```python
from api_client import RotorAnalyzerClient

client = RotorAnalyzerClient("http://api-server:8000")
analysis = client.analyze_order(order_path)
```

#### Pattern 3: Microservice Architecture

Best for: Large systems, scalability

```
[Your App] → [Load Balancer] → [API Server 1]
                              → [API Server 2]
                              → [API Server 3]
```

### Authentication (Future)

Currently no authentication. Future versions may implement:

```python
# Future API
headers = {
    "Authorization": f"Bearer {api_key}"
}
response = requests.post(url, headers=headers, json=data)
```

---

## Error Handling

### HTTP Status Codes

| Code | Meaning | Action |
|------|---------|--------|
| 200 | Success | Process response |
| 400 | Bad Request | Check request format |
| 404 | Not Found | Verify path/ID |
| 422 | Validation Error | Fix request data |
| 500 | Server Error | Retry or contact support |

### Error Response Format

```json
{
  "detail": "Descriptive error message"
}
```

### Handling Errors in Python

```python
import requests

try:
    response = requests.post(url, json=data)
    response.raise_for_status()
    result = response.json()
except requests.exceptions.HTTPError as e:
    if e.response.status_code == 404:
        print("Order not found")
    elif e.response.status_code == 400:
        print(f"Bad request: {e.response.json()['detail']}")
    else:
        print(f"Error: {e}")
except requests.exceptions.ConnectionError:
    print("Cannot connect to API server")
```

---

## Performance & Optimization

### Response Times

Expected performance on standard hardware:

| Endpoint | Avg Response | Max Response |
|----------|--------------|--------------|
| /health | < 10ms | < 50ms |
| /api/orders/*/summary | < 500ms | < 1s |
| /api/analyze/order | < 3s | < 5s |

### Optimization Tips

1. **Cache Results**: Store analysis results to avoid recomputation
2. **Batch Processing**: Analyze multiple orders in parallel
3. **File Size**: Larger files take longer (linear relationship)
4. **Connection Pooling**: Reuse HTTP connections

```python
# Use session for connection pooling
session = requests.Session()
response1 = session.post(url1, json=data1)
response2 = session.post(url2, json=data2)
```

### Load Testing

```bash
# Install Apache Bench
sudo apt install apache2-utils

# Test load
ab -n 1000 -c 10 http://localhost:8000/health
```

---

## Security

### Current Status

- ✅ Input validation with Pydantic
- ✅ Error handling without data leaks
- ✅ Temporary file cleanup
- ⚠️ No authentication (planned)
- ⚠️ No rate limiting (planned)

### Recommendations for Production

1. **Add Authentication**: API keys or OAuth2
2. **Enable HTTPS**: Use TLS certificates
3. **Rate Limiting**: Prevent abuse
4. **Input Validation**: Already implemented
5. **CORS Configuration**: Restrict origins

```python
# Future CORS configuration
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-domain.com"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"]
)
```

---

## Deployment

### Development

```bash
uv run uvicorn api:app --reload
```

### Production

```bash
uv run uvicorn api:app \
  --host 0.0.0.0 \
  --port 8000 \
  --workers 4 \
  --log-level info
```

### Docker Deployment

```dockerfile
FROM python:3.10-slim

WORKDIR /app

# Install UV
RUN pip install uv

# Copy files
COPY . .

# Install dependencies
RUN uv sync

# Expose port
EXPOSE 8000

# Run server
CMD ["uv", "run", "uvicorn", "api:app", "--host", "0.0.0.0", "--port", "8000"]
```

Build and run:
```bash
docker build -t rotor-analyzer .
docker run -p 8000:8000 -v ./Order:/app/Order rotor-analyzer
```

### Systemd Service

```ini
[Unit]
Description=Rotor Analyzer API
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/rotor-backend
ExecStart=/usr/local/bin/uv run uvicorn api:app --host 0.0.0.0 --port 8000
Restart=always

[Install]
WantedBy=multi-user.target
```

---

## Additional Resources

- **Full API Reference**: [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
- **Testing Guide**: [API_TESTING_GUIDE.md](API_TESTING_GUIDE.md)
- **Quick Start**: [QUICKSTART.md](QUICKSTART.md)
- **Technical Details**: [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)
- **All Documentation**: [DOCUMENTATION_INDEX.md](DOCUMENTATION_INDEX.md)

---

## Support

For issues or questions:
1. Check the documentation
2. Review example code
3. Test with interactive docs at `/docs`
4. Check server logs for errors

---

**Version**: 1.0.0
**Last Updated**: 2025-11-06
**License**: Proprietary - Internal use only
