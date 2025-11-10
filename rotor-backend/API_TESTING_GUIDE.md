# API Testing Guide

Complete guide for testing the Rotor Plane Influence Analyzer API.

## Table of Contents

- [Setup](#setup)
- [Manual Testing](#manual-testing)
- [Automated Testing](#automated-testing)
- [Testing with Different Tools](#testing-with-different-tools)
- [Test Cases](#test-cases)
- [Performance Testing](#performance-testing)

---

## Setup

### 1. Start the API Server

```bash
cd rotor-backend
uv run uvicorn api:app --reload --host 0.0.0.0 --port 8000
```

The server will be available at: http://localhost:8000

### 2. Access Interactive Documentation

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

These provide interactive interfaces for testing all endpoints.

---

## Manual Testing

### Using cURL

#### Test 1: Health Check

```bash
curl http://localhost:8000/health
```

Expected output:
```json
{"status":"healthy"}
```

#### Test 2: Get API Info

```bash
curl http://localhost:8000/
```

#### Test 3: Analyze Order

```bash
curl -X POST http://localhost:8000/api/analyze/order \
  -H "Content-Type: application/json" \
  -d '{"order_path": "../Order/10009"}'
```

#### Test 4: Get Order Summary

```bash
curl "http://localhost:8000/api/orders/10009/summary?base_path=../Order"
```

#### Test 5: Upload Files

```bash
curl -X POST http://localhost:8000/api/analyze/files \
  -F "reference_file=@../Order/10009/Ref_Run.csv" \
  -F "correction_files=@../Order/10009/Run_1.csv" \
  -F "correction_files=@../Order/10009/Run_2.csv"
```

### Using the Example Script

Run all examples at once:

```bash
cd rotor-backend
./example_requests.sh
```

---

## Automated Testing

### Using the Python Client

```python
from api_client import RotorAnalyzerClient

# Initialize client
client = RotorAnalyzerClient("http://localhost:8000")

# Test health
assert client.health_check()['status'] == 'healthy'

# Test order analysis
analysis = client.analyze_order("../Order/10009")
assert len(analysis['influence_coefficients']) > 0
assert len(analysis['recommended_weights']) > 0

print("✓ All tests passed!")
```

### Using pytest

Create a test file `test_api.py`:

```python
import pytest
from api_client import RotorAnalyzerClient


@pytest.fixture
def client():
    """Create API client for testing"""
    return RotorAnalyzerClient("http://localhost:8000")


def test_health_check(client):
    """Test health endpoint"""
    response = client.health_check()
    assert response['status'] == 'healthy'


def test_api_info(client):
    """Test API info endpoint"""
    response = client.get_api_info()
    assert 'version' in response
    assert 'endpoints' in response


def test_order_summary(client):
    """Test order summary endpoint"""
    summary = client.get_order_summary("10009", base_path="../Order")
    assert summary['order_id'] == "10009"
    assert summary['has_reference'] is True
    assert summary['num_run_files'] > 0


def test_analyze_order(client):
    """Test full order analysis"""
    analysis = client.analyze_order("../Order/10009")

    # Check required fields
    assert 'order_id' in analysis
    assert 'influence_coefficients' in analysis
    assert 'recommended_weights' in analysis

    # Validate data
    assert len(analysis['influence_coefficients']) > 0
    assert len(analysis['recommended_weights']) > 0

    # Check coefficient structure
    for ic in analysis['influence_coefficients']:
        assert 'correction_plane' in ic
        assert 'measurement_plane' in ic
        assert 'magnitude' in ic
        assert 'phase_deg' in ic

    # Check weight structure
    for weight in analysis['recommended_weights']:
        assert 'plane' in weight
        assert 'mass_g' in weight
        assert 'angle_deg' in weight
        assert 0 <= weight['angle_deg'] <= 360


def test_influence_coefficients(client):
    """Test influence coefficient calculation"""
    result = client.calculate_influence_coefficients(
        "../Order/10009/Ref_Run.csv",
        "../Order/10009/Run_1.csv"
    )

    assert len(result['influence_coefficients']) == 6  # 6 measurement planes
    assert result['reference_file'] == "Ref_Run.csv"
    assert result['corrected_file'] == "Run_1.csv"


def test_invalid_order(client):
    """Test error handling for invalid order"""
    with pytest.raises(Exception):
        client.analyze_order("../Order/99999")


def test_file_upload(client):
    """Test file upload analysis"""
    analysis = client.analyze_files(
        "../Order/10009/Ref_Run.csv",
        ["../Order/10009/Run_1.csv"]
    )

    assert 'influence_coefficients' in analysis
    assert len(analysis['influence_coefficients']) > 0
```

Run tests:

```bash
uv add --dev pytest
uv run pytest test_api.py -v
```

---

## Testing with Different Tools

### 1. Postman

Import the Postman collection:

1. Open Postman
2. Click "Import"
3. Select `postman_collection.json`
4. Run the collection

### 2. Insomnia

Create requests in Insomnia:

```
GET http://localhost:8000/health
POST http://localhost:8000/api/analyze/order
  Body (JSON): {"order_path": "../Order/10009"}
```

### 3. HTTPie

Install HTTPie: `pip install httpie`

```bash
# Health check
http GET localhost:8000/health

# Analyze order
http POST localhost:8000/api/analyze/order order_path="../Order/10009"

# Get summary
http GET localhost:8000/api/orders/10009/summary base_path=="../Order"
```

### 4. Python Requests

```python
import requests

# Health check
response = requests.get("http://localhost:8000/health")
print(response.json())

# Analyze order
response = requests.post(
    "http://localhost:8000/api/analyze/order",
    json={"order_path": "../Order/10009"}
)
analysis = response.json()
```

---

## Test Cases

### Test Case 1: Valid Order Analysis

**Objective**: Verify complete order analysis works correctly

**Steps**:
1. POST to `/api/analyze/order` with valid order path
2. Verify response contains all required fields
3. Check influence coefficients are calculated
4. Verify recommended weights are provided

**Expected Result**:
- HTTP 200 status
- Valid JSON response
- Non-empty influence coefficients list
- Non-empty recommended weights list

### Test Case 2: Order Summary

**Objective**: Verify order summary endpoint

**Steps**:
1. GET `/api/orders/10009/summary`
2. Check response structure

**Expected Result**:
- HTTP 200 status
- Contains file information
- Contains statistics
- Correct number of files reported

### Test Case 3: File Upload

**Objective**: Test file upload functionality

**Steps**:
1. POST files to `/api/analyze/files`
2. Upload reference file
3. Upload multiple correction files
4. Verify analysis results

**Expected Result**:
- HTTP 200 status
- Files processed correctly
- Analysis completed

### Test Case 4: Invalid Order Path

**Objective**: Test error handling

**Steps**:
1. POST to `/api/analyze/order` with non-existent path
2. Check error response

**Expected Result**:
- HTTP 404 status
- Error message in response

### Test Case 5: Missing Reference File

**Objective**: Test missing file handling

**Steps**:
1. Analyze order without reference file
2. Check error response

**Expected Result**:
- HTTP 400 status
- Clear error message about missing reference

### Test Case 6: Influence Coefficient Calculation

**Objective**: Verify IC calculation

**Steps**:
1. POST two files to `/api/calculate/influence-coefficients`
2. Check all measurement planes have coefficients
3. Verify magnitude and phase values

**Expected Result**:
- 6 coefficients (one per measurement plane)
- Valid magnitude and phase values
- Complex notation provided

### Test Case 7: Large File Handling

**Objective**: Test performance with large files

**Steps**:
1. Upload files with 1000+ measurements
2. Measure response time
3. Verify accuracy

**Expected Result**:
- Completes within reasonable time (< 5s)
- Correct results
- No memory issues

### Test Case 8: Multiple Correction Runs

**Objective**: Test with multiple correction files

**Steps**:
1. Analyze order with 5+ correction runs
2. Verify all runs processed
3. Check influence matrix

**Expected Result**:
- All runs included in analysis
- Complete influence coefficient matrix
- Optimal weights calculated

---

## Performance Testing

### Load Testing with Apache Bench

Install: `sudo apt install apache2-utils`

Test health endpoint:
```bash
ab -n 1000 -c 10 http://localhost:8000/health
```

### Load Testing with Locust

Create `locustfile.py`:

```python
from locust import HttpUser, task, between

class RotorAnalyzerUser(HttpUser):
    wait_time = between(1, 3)

    @task(3)
    def health_check(self):
        self.client.get("/health")

    @task(1)
    def get_api_info(self):
        self.client.get("/")

    @task(1)
    def order_summary(self):
        self.client.get(
            "/api/orders/10009/summary",
            params={"base_path": "../Order"}
        )
```

Run: `locust -f locustfile.py`

### Performance Benchmarks

Expected performance on standard hardware:

| Endpoint | Measurements | Avg Response Time | Max Response Time |
|----------|--------------|-------------------|-------------------|
| /health | - | < 10ms | < 50ms |
| /api/orders/*/summary | 1500 | < 500ms | < 1s |
| /api/analyze/order | 7000 | < 3s | < 5s |
| /api/calculate/influence-coefficients | 1400 | < 1s | < 2s |

---

## Validation Checklist

Use this checklist to validate the API:

- [ ] Health endpoint returns 200
- [ ] API info endpoint provides version and endpoints
- [ ] Order summary returns correct file count
- [ ] Order analysis calculates influence coefficients
- [ ] Recommended weights are within reasonable ranges (1-100g)
- [ ] Phase angles are in valid range (-180 to 180 or 0 to 360)
- [ ] File upload works with multiple files
- [ ] Error handling works for invalid inputs
- [ ] Response times are acceptable
- [ ] Large files are processed without errors
- [ ] Temporary files are cleaned up after upload
- [ ] API documentation is accessible
- [ ] All endpoints return valid JSON

---

## Debugging Tips

### Enable Debug Logging

```python
# In api.py
import logging
logging.basicConfig(level=logging.DEBUG)
```

### Check Server Logs

Server logs show:
- Request details
- Processing time
- Errors and stack traces

### Test Individual Components

Test parser separately:
```python
from csv_parser import RotorDataParser
parser = RotorDataParser()
run = parser.parse_file("../Order/10009/Ref_Run.csv")
print(f"Parsed {len(run.measurements)} measurements")
```

Test analyzer separately:
```python
from analyzer import RotorPlaneAnalyzer
analyzer = RotorPlaneAnalyzer()
# Test with parsed data
```

---

## Continuous Integration

### GitHub Actions Example

```yaml
name: API Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v2

    - name: Set up Python
      uses: actions/setup-python@v2
      with:
        python-version: '3.10'

    - name: Install dependencies
      run: |
        pip install uv
        uv sync

    - name: Start API server
      run: |
        uv run uvicorn api:app &
        sleep 5

    - name: Run tests
      run: |
        uv run pytest test_api.py -v

    - name: Run example
      run: |
        uv run python example_usage.py
```

---

## Troubleshooting

### Issue: Connection Refused

**Solution**: Ensure server is running:
```bash
uv run uvicorn api:app --reload
```

### Issue: File Not Found

**Solution**: Check file paths are correct relative to where you're running from:
```bash
cd rotor-backend
# Now paths like ../Order/10009 will work
```

### Issue: Import Errors

**Solution**: Ensure dependencies are installed:
```bash
uv sync
```

### Issue: Slow Response Times

**Solution**:
- Check file sizes
- Monitor CPU/memory usage
- Consider caching parsed results

---

## Summary

This guide covered:
- ✓ Manual testing with various tools
- ✓ Automated testing with pytest
- ✓ Performance testing strategies
- ✓ Complete test cases
- ✓ Debugging tips
- ✓ CI/CD integration

For more information, see:
- [API_DOCUMENTATION.md](API_DOCUMENTATION.md) - Complete API reference
- [QUICKSTART.md](QUICKSTART.md) - Quick start guide
- [README.md](README.md) - Full documentation
