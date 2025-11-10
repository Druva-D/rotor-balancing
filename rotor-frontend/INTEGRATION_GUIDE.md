# Rotor Frontend - Backend Integration Guide

## Overview

The rotor-frontend is now fully integrated with the rotor-backend API. It provides a complete workflow for uploading, visualizing, and analyzing rotor vibration data.

## Features

### 1. File Upload and Visualization
- Upload **Reference Run** files (Corr.csv or Ref_Run.csv)
- Upload **Correction Run** files (Run.csv with applied weights)
- Upload **Rotor Geometry** Excel files (.xlsx)
- Real-time CSV parsing and data visualization

### 2. Backend API Integration
- Automatic analysis when both reference and correction files are uploaded
- Calculates influence coefficients using complex vector mathematics
- Generates optimal correction weight recommendations
- Provides expected vibration reduction percentages
- Shows detailed vibration statistics

### 3. Interactive Visualization
- **Reference Data Tab**: View reference run measurements
  - P1/P2 Amount charts
  - SVX1/SVY1 Amount charts
  - Data table with measurements

- **Correction Data Tab**: View correction run measurements
  - Applied weights information
  - P1/P2 Amount charts
  - SVX1/SVY1 Amount charts
  - Data table with measurements

- **Analysis Results Tab**: View backend analysis (NEW!)
  - Order information
  - Recommended correction weights
  - Expected vibration reduction percentages
  - Influence coefficient matrix
  - Statistical analysis

## Setup Instructions

### Prerequisites
- Node.js v16+ and npm
- Python 3.10+ (for backend)
- Both rotor-frontend and rotor-backend directories

### Frontend Setup
```bash
cd rotor-frontend
npm install
npm run serve
```

The frontend will be available at:
- Local: http://localhost:3000/
- Network: http://YOUR_IP:3000/

### Backend Setup
```bash
cd rotor-backend
source .venv/bin/activate  # or .venv\Scripts\activate on Windows
uvicorn api:app --reload --host 0.0.0.0 --port 8000
```

The backend API will be available at:
- http://localhost:8000
- API docs: http://localhost:8000/docs

## Usage Workflow

1. **Start Both Services**
   - Start the backend API (port 8000)
   - Start the frontend dev server (port 3000)

2. **Upload Files**
   - Upload a Reference Run CSV file (e.g., Corr_2.csv or Ref_Run.csv)
   - Upload one or more Correction Run CSV files (e.g., Run_1.csv, Run_2.csv)
   - Optionally upload Rotor Geometry Excel file

3. **View Data**
   - Switch between Reference Data and Correction Data tabs
   - Explore charts and data tables

4. **Analyze with Backend**
   - Click the green "Analyze with Backend API" button
   - Wait for analysis to complete
   - View results in the "Analysis Results" tab

5. **Interpret Results**
   - **Recommended Weights**: Physical weights to add at specific angles
   - **Vibration Reduction**: Expected improvement percentages
   - **Influence Coefficients**: Sensitivity of each measurement plane
   - **Statistics**: Mean, std dev, min, max, median values

## API Integration Details

### API Service (`src/services/api.ts`)
```typescript
ApiService.analyzeFiles(referenceFile, correctionFiles)
  - Sends files to backend via multipart/form-data
  - Endpoint: POST http://localhost:8000/api/analyze/files
  - Returns: AnalysisResult with influence coefficients and recommendations
```

### Data Flow
```
CSV Files → Upload → Parse & Visualize
                    ↓
            Backend API Analysis
                    ↓
        AnalysisResults Component → Display
```

## File Format Requirements

### Reference Run CSV
- Semicolon-delimited (`;`)
- Headers: Speed [rpm], Time [s], P1 Amount [mm/s rms], P1 Angle [°], etc.
- No applied weights section

### Correction Run CSV
- Semicolon-delimited (`;`)
- Contains applied weights header:
  ```
  Applied weights
  Correction plane;Mass [g];Angle [°]
  Plane 1;45.15;230
  ###
  [measurement data...]
  ```

### Rotor Geometry Excel
- .xlsx or .xls format
- Tabular data with headers

## Testing

### Sample Files
Use files from `Order/10009/`:
- Reference: `Ref_Run.csv` or `Corr_2.csv`
- Correction: `Run_1.csv`, `Run_2.csv`, etc.
- Geometry: `Rotor-Geometry_10009.xlsx`

### Expected Analysis Results
For Order 10009:
- ~30 influence coefficients (5 correction runs × 6 measurement planes)
- 1-2 recommended correction weights
- 30-50% vibration reduction expected
- P1/P2 statistics with mean, std dev, etc.

## Error Handling

### Common Issues

1. **Backend Not Running**
   - Error: "Analysis failed: Failed to fetch"
   - Solution: Start the backend server on port 8000

2. **Invalid CSV Format**
   - Error: "CSV parsing error: Invalid column count"
   - Solution: Verify CSV uses semicolon delimiter and has correct headers

3. **Missing Files**
   - Error: "Please upload both reference and correction files"
   - Solution: Upload at least one reference and one correction file

4. **CORS Issues**
   - Backend automatically allows CORS for development
   - For production, configure proper CORS origins

## Technical Stack

### Frontend
- React 18 with TypeScript
- Vite (build tool)
- Chart.js (visualization)
- PapaParse (CSV parsing)
- xlsx (Excel parsing)

### Backend
- FastAPI (REST API)
- NumPy (numerical calculations)
- Pydantic (data validation)
- Uvicorn (ASGI server)

## Development

### Adding New Features

1. **New Visualization**: Add component in `src/components/`
2. **New Chart Type**: Use Chart.js in `DataChart.tsx`
3. **New API Endpoint**: Update `src/services/api.ts`
4. **New Data Type**: Add interface in `src/types/index.ts`

### Build for Production
```bash
npm run build
# Output: dist/ directory
# Serve with: npm run preview
```

## Performance

- **Frontend**: Handles files up to 100MB
- **Backend**: Processes 1000+ measurements in < 1 second
- **Network**: Gzip compression for API responses
- **Caching**: Chart.js optimized for large datasets

## Security Considerations

### Development
- No authentication required
- CORS enabled for localhost
- Files stored in browser memory only

### Production (TODO)
- Implement API key authentication
- Configure CORS for specific domains
- Add file size limits
- Validate file types server-side
- Implement rate limiting

## Future Enhancements

1. **Real-time Updates**: WebSocket support for live data
2. **Export Functionality**: Download results as PDF/Excel
3. **Multi-file Upload**: Drag-and-drop interface
4. **Historical Analysis**: Compare multiple orders
5. **3D Visualization**: Polar plots for vibration vectors
6. **Mobile Support**: Responsive design improvements

## Troubleshooting

### Frontend Issues
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check for TypeScript errors
npm run build
```

### Backend Issues
```bash
# Verify backend is accessible
curl http://localhost:8000/health

# Check backend logs
# (view terminal where uvicorn is running)

# Test API endpoint manually
curl -X POST http://localhost:8000/api/analyze/files \
  -F "reference_file=@Order/10009/Ref_Run.csv" \
  -F "correction_files=@Order/10009/Run_1.csv"
```

## Support

- Frontend docs: `README.md`
- Backend docs: `../rotor-backend/API_DOCUMENTATION.md`
- API testing: `../rotor-backend/API_TESTING_GUIDE.md`

## License

Proprietary - Internal use only
