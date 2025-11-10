# Rotor Frontend - Troubleshooting Guide

## Common Issues and Solutions

### 1. NetworkError when attempting to fetch resource

**Symptoms:**
- Error message in browser console: `NetworkError when attempting to fetch resource`
- "Analysis failed" alert in the UI
- Backend API calls fail from frontend

**Cause:**
The backend doesn't have CORS (Cross-Origin Resource Sharing) configured, or the backend isn't running.

**Solution:**

#### Step 1: Verify Backend is Running
```bash
curl http://localhost:8000/health
```

Expected output:
```json
{"status":"healthy"}
```

If this fails, start the backend:
```bash
cd rotor-backend
source .venv/bin/activate
uvicorn api:app --reload --host 0.0.0.0 --port 8000
```

#### Step 2: Check CORS Configuration
The backend API at `rotor-backend/api.py` should have CORS middleware configured:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

#### Step 3: Test CORS Headers
```bash
curl -X OPTIONS http://localhost:8000/api/analyze/files \
  -H "Origin: http://localhost:3000" \
  -H "Access-Control-Request-Method: POST" \
  -v 2>&1 | grep -i "access-control"
```

Expected output should include:
```
< access-control-allow-origin: http://localhost:3000
< access-control-allow-methods: DELETE, GET, HEAD, OPTIONS, PATCH, POST, PUT
```

#### Step 4: Restart Backend (if CORS was added)
If you added CORS configuration, restart the backend server. If running with `--reload`, it should auto-reload.

---

### 2. Frontend Not Loading

**Symptoms:**
- Blank page at http://localhost:3000
- "Connection refused" error

**Solution:**

Check if the frontend dev server is running:
```bash
cd rotor-frontend
npm run serve
```

Expected output:
```
VITE v5.x.x  ready in XXX ms
➜  Local:   http://localhost:3000/
➜  Network: http://YOUR_IP:3000/
```

---

### 3. CSV Parsing Errors

**Symptoms:**
- "Error parsing CSV file" alert
- No data displayed after upload

**Causes & Solutions:**

#### Wrong Delimiter
CSV files should be semicolon-delimited (`;`), not comma-delimited.

**Check file format:**
```bash
head -1 Order/10009/Ref_Run.csv
```

Should show: `Speed [rpm];Time [s];P1 Amount [mm/s rms];...`

#### Missing Headers
The CSV must have proper headers matching expected column names.

**Required headers:**
- Speed [rpm]
- Time [s]
- P1 Amount [mm/s rms]
- P1 Angle [°]
- ... (see full list in API documentation)

#### Encoding Issues
Files should be UTF-8 encoded.

**Convert if needed:**
```bash
iconv -f ISO-8859-1 -t UTF-8 input.csv > output.csv
```

---

### 4. Analysis Button Not Appearing

**Symptoms:**
- Green "Analyze with Backend API" button doesn't show

**Cause:**
Both reference and correction files must be uploaded.

**Solution:**
1. Upload a reference file (Corr.csv or Ref_Run.csv)
2. Upload at least one correction file (Run.csv)
3. Button should appear automatically

---

### 5. Backend Returns 422 Validation Error

**Symptoms:**
```json
{"detail": "Unprocessable Entity"}
```

**Causes:**
- Missing required files
- Invalid file format
- Files not properly uploaded as multipart/form-data

**Solution:**

Test backend directly:
```bash
curl -X POST http://localhost:8000/api/analyze/files \
  -F "reference_file=@Order/10009/Ref_Run.csv" \
  -F "correction_files=@Order/10009/Run_1.csv"
```

Check file paths are correct and files exist.

---

### 6. Build Errors

**Symptoms:**
```
error TS6133: 'React' is declared but its value is never read
```

**Solution:**
Already fixed in the codebase. If you see this:
1. Check that imports use `{ useState }` instead of `React, { useState }`
2. Run: `npm run build`

---

### 7. Tests Failing

**Symptoms:**
Tests fail with various errors

**Solutions:**

#### Missing Dependencies
```bash
npm install
```

#### Stale Test Cache
```bash
npm test -- --clearCache
npm test
```

#### Node Version Issues
Ensure Node.js v16+ is installed:
```bash
node --version
```

---

### 8. Port Already in Use

**Symptoms:**
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solution:**

Find and kill the process:
```bash
lsof -ti:3000 | xargs kill -9
```

Or use a different port:
```bash
npm run dev -- --port 3001
```

---

### 9. Large File Upload Failures

**Symptoms:**
- Upload hangs or fails with large CSV files
- Timeout errors

**Solutions:**

#### Check File Size
```bash
ls -lh Order/10009/Ref_Run.csv
```

#### Increase Timeouts (if needed)
In `src/services/api.ts`, add timeout configuration:
```typescript
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 60000); // 60s timeout

const response = await fetch(url, {
  signal: controller.signal,
  ...
});
```

---

### 10. No Data Displayed After Analysis

**Symptoms:**
- Analysis completes successfully
- "Analysis Results" tab appears but is empty

**Cause:**
Backend returned incomplete data or frontend component error.

**Solution:**

Check browser console for errors:
1. Open DevTools (F12)
2. Go to Console tab
3. Look for red error messages

Check backend response format:
```bash
curl -X POST http://localhost:8000/api/analyze/files \
  -F "reference_file=@Order/10009/Ref_Run.csv" \
  -F "correction_files=@Order/10009/Run_1.csv" \
  -s | python3 -m json.tool | head -50
```

Verify response has:
- `influence_coefficients`
- `recommended_weights`
- `vibration_reduction`
- `vibration_stats`

---

## Browser Compatibility

**Supported Browsers:**
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**Not Supported:**
- Internet Explorer (any version)
- Very old mobile browsers

---

## Performance Issues

### Slow Chart Rendering

**Solution:**
1. Limit data points displayed (already limited to first 50 rows in tables)
2. Use Chrome for best performance
3. Close unused browser tabs

### Memory Issues

**Solution:**
1. Refresh page after processing multiple large files
2. Close browser DevTools when not debugging
3. Use production build for better performance:
   ```bash
   npm run build
   npm run preview
   ```

---

## Development Tips

### Hot Reload Not Working

**Solution:**
```bash
# Kill dev server
# Clear node_modules
rm -rf node_modules package-lock.json
npm install
npm run serve
```

### TypeScript Errors

**Solution:**
```bash
# Check for errors
npm run build

# Fix common issues
# - Check all imports
# - Verify type definitions
# - Ensure no circular dependencies
```

### VS Code Integration

For best development experience:
1. Install extensions:
   - ESLint
   - Prettier
   - TypeScript and JavaScript Language Features
2. Configure auto-format on save

---

## Getting Help

### Debugging Steps

1. **Check Browser Console**
   - F12 → Console tab
   - Look for red error messages

2. **Check Network Tab**
   - F12 → Network tab
   - Click on failed requests
   - Check Response tab for error details

3. **Check Backend Logs**
   - Look at terminal where backend is running
   - Check for Python errors or warnings

4. **Verify File Formats**
   - Open CSV in text editor
   - Check delimiter is semicolon
   - Verify headers match expected format

### Test Backend Independently

```bash
# Test health
curl http://localhost:8000/health

# Test analysis endpoint
curl -X POST http://localhost:8000/api/analyze/files \
  -F "reference_file=@Order/10009/Ref_Run.csv" \
  -F "correction_files=@Order/10009/Run_1.csv"
```

### Test Frontend Independently

```bash
# Run tests
npm test

# Check build
npm run build

# Preview production build
npm run preview
```

---

## Additional Resources

- **Frontend Documentation**: [README.md](README.md)
- **Integration Guide**: [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md)
- **Backend API Docs**: [../rotor-backend/API_DOCUMENTATION.md](../rotor-backend/API_DOCUMENTATION.md)
- **Backend Testing**: [../rotor-backend/API_TESTING_GUIDE.md](../rotor-backend/API_TESTING_GUIDE.md)

---

## Quick Reference

### Start Everything

```bash
# Terminal 1 - Backend
cd rotor-backend
source .venv/bin/activate
uvicorn api:app --reload --host 0.0.0.0 --port 8000

# Terminal 2 - Frontend
cd rotor-frontend
npm run serve
```

### Stop Everything

```bash
# Stop frontend (Ctrl+C in Terminal 2)
# Stop backend (Ctrl+C in Terminal 1)

# Or kill by port
lsof -ti:3000 | xargs kill -9  # Frontend
lsof -ti:8000 | xargs kill -9  # Backend
```

### Health Check URLs

- Frontend: http://localhost:3000/
- Backend Health: http://localhost:8000/health
- Backend API Docs: http://localhost:8000/docs

---

## Contact & Support

For additional help:
1. Check all documentation files
2. Review test files for usage examples
3. Check GitHub issues (if applicable)
4. Contact development team
