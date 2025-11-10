# Documentation Index

Complete guide to all documentation for the Rotor Plane Influence Analyzer.

## 🚀 Getting Started

Start here if you're new to the system:

1. **[QUICKSTART.md](QUICKSTART.md)** - Get up and running in 5 minutes
   - Installation instructions
   - First analysis example
   - API server setup
   - Basic usage patterns

## 📖 Core Documentation

### User Documentation

- **[README.md](README.md)** - Main documentation
  - System overview
  - Features and capabilities
  - Installation and setup
  - Usage examples
  - Data format specifications
  - Algorithm explanations

- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - Technical overview
  - Architecture and design
  - Component descriptions
  - Algorithm details
  - Test results
  - Performance characteristics
  - Future enhancements

### API Documentation

- **[API_DOCUMENTATION.md](API_DOCUMENTATION.md)** - Complete REST API reference
  - All endpoint specifications
  - Request/response formats
  - Data models
  - Error handling
  - Usage examples in multiple languages
  - Interactive documentation links

- **[API_TESTING_GUIDE.md](API_TESTING_GUIDE.md)** - Testing guide
  - Manual testing procedures
  - Automated testing examples
  - Test cases and scenarios
  - Performance testing
  - Debugging tips
  - CI/CD integration

## 💻 Code Examples

### Python Examples

- **[example_usage.py](example_usage.py)** - Complete workflow examples
  - Parsing CSV files
  - Calculating influence coefficients
  - Generating reports
  - Full order analysis

- **[api_client.py](api_client.py)** - Python client library
  - High-level API wrapper
  - All endpoint methods
  - Error handling
  - Batch processing utilities
  - Export functions

### Shell Examples

- **[example_requests.sh](example_requests.sh)** - cURL examples
  - All API endpoints
  - Request formatting
  - Response parsing with jq

### API Testing Tools

- **[postman_collection.json](postman_collection.json)** - Postman collection
  - Pre-configured requests
  - Environment variables
  - Example payloads

## 📂 Source Code Documentation

### Core Modules

#### [models.py](models.py)
Data models and structures

**Key Classes:**
- `VibrationMeasurement` - Single measurement data point
- `CorrectionWeight` - Mass and angle for corrections
- `RunData` - Complete run with measurements
- `InfluenceCoefficient` - Influence relationship
- `BalancingAnalysis` - Complete analysis results

**Key Features:**
- Statistical methods
- Complex number conversions
- Data validation

#### [csv_parser.py](csv_parser.py)
CSV file parsing

**Key Classes:**
- `RotorDataParser` - Main parser class

**Key Methods:**
- `parse_file()` - Parse single CSV file
- `parse_order_directory()` - Parse entire order
- `parse_correction_weight_line()` - Extract weight info
- `parse_measurement_line()` - Extract measurements

**Handles:**
- Multiple file formats
- Missing data
- Malformed CSV

#### [analyzer.py](analyzer.py)
Analysis algorithms

**Key Classes:**
- `RotorPlaneAnalyzer` - Main analyzer

**Key Methods:**
- `calculate_influence_coefficient()` - Single IC calculation
- `calculate_all_influence_coefficients()` - Full IC matrix
- `calculate_optimal_correction_weights()` - Weight optimization
- `calculate_vibration_reduction()` - Reduction percentage
- `analyze_order()` - Complete analysis workflow

**Algorithms:**
- Complex vector mathematics
- Least squares optimization
- Statistical analysis

#### [api.py](api.py)
REST API server

**Key Endpoints:**
- `POST /api/analyze/order` - Order analysis
- `POST /api/analyze/files` - File upload analysis
- `GET /api/orders/{id}/summary` - Order summary
- `POST /api/calculate/influence-coefficients` - IC calculation
- `GET /health` - Health check

**Features:**
- FastAPI framework
- Automatic validation
- OpenAPI documentation
- Error handling
- File upload support

## 🎯 Use Case Guides

### Research & Development
**Start with:** [QUICKSTART.md](QUICKSTART.md) → [example_usage.py](example_usage.py)
- Study influence coefficients
- Validate algorithms
- Generate reports

### Production Integration
**Start with:** [API_DOCUMENTATION.md](API_DOCUMENTATION.md) → [api_client.py](api_client.py)
- Integrate with existing systems
- Batch processing
- Automated workflows

### Quality Control
**Start with:** [README.md](README.md) → [API_TESTING_GUIDE.md](API_TESTING_GUIDE.md)
- Validate measurements
- Track quality metrics
- Generate compliance reports

### Training & Education
**Start with:** [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) → [example_usage.py](example_usage.py)
- Understand rotor dynamics
- Learn influence coefficients
- Interactive demonstrations

## 🔧 Development Guides

### Setting Up Development Environment

```bash
# Clone repository
git clone <repository>
cd rotor-backend

# Install dependencies
uv sync

# Run tests
uv run pytest

# Start development server
uv run uvicorn api:app --reload
```

### Running Examples

```bash
# Python examples
uv run python example_usage.py
uv run python api_client.py

# Shell examples
./example_requests.sh
```

### Testing

```bash
# Run all tests
uv run pytest -v

# Test specific module
uv run pytest test_api.py -v

# Run with coverage
uv run pytest --cov=. --cov-report=html
```

## 📊 Data Format Reference

### CSV File Structure

See [README.md](README.md) for complete column definitions.

**Reference Run Format:**
```csv
Speed [rpm];Time [s];P1 Amount;P1 Angle;...
```

**Correction Run Format:**
```csv
Applied weights
Correction plane;Mass [g];Angle [°]
Plane 1;45.15;230
###
Speed [rpm];Time [s];P1 Amount;P1 Angle;...
```

### API Response Format

See [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for complete schemas.

## 🧮 Algorithm Reference

### Influence Coefficient Calculation

```
IC = (V_corrected - V_reference) / W_correction
```

Where vibrations are complex vectors:
```
V = magnitude × e^(i×phase)
```

Detailed explanation in [README.md](README.md#algorithm-details)

### Optimal Weight Calculation

Uses least squares to solve:
```
[Influence Matrix] × [Weights] = -[Current Vibration]
```

Implementation in [analyzer.py](analyzer.py#calculate_optimal_correction_weights)

## 🐛 Troubleshooting

### Common Issues

**Issue: API won't start**
- Check port 8000 is available
- Verify dependencies installed: `uv sync`
- See [QUICKSTART.md](QUICKSTART.md#troubleshooting)

**Issue: File parsing errors**
- Verify CSV format matches specification
- Check file encoding (UTF-8)
- See [README.md](README.md#csv-file-structure)

**Issue: Incorrect results**
- Validate input data quality
- Check correction weight headers
- See [API_TESTING_GUIDE.md](API_TESTING_GUIDE.md#debugging-tips)

### Getting Help

1. Check relevant documentation above
2. Review example code
3. Run test suite to isolate issues
4. Check API server logs

## 📋 Quick Reference

### Command Cheat Sheet

```bash
# Start API server
uv run uvicorn api:app --reload

# Run examples
uv run python example_usage.py

# Test API
curl http://localhost:8000/health

# Analyze order
curl -X POST http://localhost:8000/api/analyze/order \
  -H "Content-Type: application/json" \
  -d '{"order_path": "../Order/10009"}'
```

### File Structure

```
rotor-backend/
├── DOCUMENTATION_INDEX.md     ← You are here
├── README.md                  ← Main documentation
├── QUICKSTART.md              ← Get started quickly
├── API_DOCUMENTATION.md       ← API reference
├── API_TESTING_GUIDE.md       ← Testing guide
├── PROJECT_SUMMARY.md         ← Technical overview
│
├── models.py                  ← Data models
├── csv_parser.py              ← CSV parsing
├── analyzer.py                ← Analysis algorithms
├── api.py                     ← REST API
│
├── example_usage.py           ← Usage examples
├── api_client.py              ← Python client
├── example_requests.sh        ← Shell examples
├── postman_collection.json    ← Postman tests
│
├── pyproject.toml             ← Project config
└── uv.lock                    ← Locked dependencies
```

## 🎓 Learning Path

### Beginner

1. Read [QUICKSTART.md](QUICKSTART.md)
2. Run [example_usage.py](example_usage.py)
3. Try [example_requests.sh](example_requests.sh)
4. Explore http://localhost:8000/docs

### Intermediate

1. Read [README.md](README.md) completely
2. Study [models.py](models.py) and [csv_parser.py](csv_parser.py)
3. Review [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
4. Use [api_client.py](api_client.py) for integration

### Advanced

1. Read [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)
2. Study [analyzer.py](analyzer.py) algorithms
3. Read [API_TESTING_GUIDE.md](API_TESTING_GUIDE.md)
4. Implement custom extensions

## 📝 Documentation Standards

All documentation follows these standards:

- **Markdown format** for readability
- **Code examples** tested and working
- **Clear structure** with table of contents
- **Cross-references** between documents
- **Practical examples** over theory
- **Version information** where relevant

## 🔄 Keeping Documentation Updated

When making changes:

1. Update relevant documentation
2. Update code examples
3. Test all examples
4. Update this index if needed
5. Update version numbers

## 📞 Support Resources

- **Technical Questions**: See [README.md](README.md)
- **API Issues**: See [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
- **Testing Problems**: See [API_TESTING_GUIDE.md](API_TESTING_GUIDE.md)
- **Algorithm Questions**: See [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)

---

**Last Updated**: 2025-11-06
**Version**: 1.0.0
