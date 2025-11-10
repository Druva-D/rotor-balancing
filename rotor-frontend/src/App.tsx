import { useState } from 'react';
import FileUpload from './components/FileUpload';
import DataChart from './components/DataChart';
import DataTable from './components/DataTable';
import RotorGeometry from './components/RotorGeometry';
import AnalysisResults from './components/AnalysisResults';
import { RotorDataPoint, RunData, AnalysisResult } from './types';
import { parseRotorCSV, parseRunCSV, readFileAsText } from './utils/csvParser';
import { ApiService } from './services/api';

function App() {
  const [corrData, setCorrData] = useState<RotorDataPoint[]>([]);
  const [runData, setRunData] = useState<RunData | null>(null);
  const [activeTab, setActiveTab] = useState<'corr' | 'run' | 'analysis'>('corr');

  // For backend analysis
  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const [correctionFiles, setCorrectionFiles] = useState<File[]>([]);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const handleCorrFileSelect = async (file: File) => {
    try {
      const content = await readFileAsText(file);
      const data = parseRotorCSV(content);
      setCorrData(data);
      setReferenceFile(file);
    } catch (error) {
      console.error('Error parsing Corr CSV:', error);
      alert('Error parsing Corr CSV file. Please check the file format.');
    }
  };

  const handleRunFileSelect = async (file: File) => {
    try {
      const content = await readFileAsText(file);
      const data = parseRunCSV(content);
      setRunData(data);
      setCorrectionFiles(prev => [...prev, file]);
    } catch (error) {
      console.error('Error parsing Run CSV:', error);
      alert('Error parsing Run CSV file. Please check the file format.');
    }
  };

  const handleAnalyze = async () => {
    if (!referenceFile || correctionFiles.length === 0) {
      alert('Please upload both reference (Corr) and correction (Run) files first.');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const result = await ApiService.analyzeFiles(referenceFile, correctionFiles);
      setAnalysisResult(result);
      setActiveTab('analysis');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setAnalysisError(errorMessage);
      console.error('Analysis error:', error);
      alert(`Analysis failed: ${errorMessage}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGeometryFileSelect = (file: File) => {
    console.log('Rotor Geometry file selected:', file.name);
  };

  return (
    <div style={{
      maxWidth: '1400px',
      margin: '0 auto',
      padding: '20px',
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#f9f9f9',
      minHeight: '100vh'
    }}>
      <header style={{
        backgroundColor: '#2c3e50',
        color: 'white',
        padding: '20px',
        borderRadius: '8px',
        marginBottom: '30px'
      }}>
        <h1 style={{ margin: 0 }}>Rotor Data Visualization</h1>
        <p style={{ margin: '8px 0 0 0', opacity: 0.9 }}>
          Upload and analyze rotor vibration data
        </p>
      </header>

      <div style={{
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        marginBottom: '20px'
      }}>
        <h2>Upload Files</h2>
        <FileUpload
          label="Reference Run (Corr.csv or Ref_Run.csv)"
          accept=".csv"
          onFileSelect={handleCorrFileSelect}
        />
        <FileUpload
          label="Correction Run (Run.csv with applied weights)"
          accept=".csv"
          onFileSelect={handleRunFileSelect}
        />
        <RotorGeometry onFileSelect={handleGeometryFileSelect} />

        {referenceFile && correctionFiles.length > 0 && (
          <div style={{ marginTop: '20px' }}>
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              style={{
                padding: '12px 30px',
                backgroundColor: isAnalyzing ? '#95a5a6' : '#27ae60',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: isAnalyzing ? 'not-allowed' : 'pointer',
                fontWeight: 'bold',
                fontSize: '16px',
                width: '100%'
              }}
            >
              {isAnalyzing ? 'Analyzing...' : `Analyze with Backend API (${correctionFiles.length} correction file${correctionFiles.length > 1 ? 's' : ''})`}
            </button>
            {analysisError && (
              <p style={{ color: '#e74c3c', marginTop: '10px' }}>
                Error: {analysisError}
              </p>
            )}
          </div>
        )}
      </div>

      {(corrData.length > 0 || runData || analysisResult) && (
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <div style={{ marginBottom: '20px' }}>
            <button
              onClick={() => setActiveTab('corr')}
              style={{
                padding: '10px 20px',
                marginRight: '10px',
                backgroundColor: activeTab === 'corr' ? '#3498db' : '#ecf0f1',
                color: activeTab === 'corr' ? 'white' : '#2c3e50',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Reference Data
            </button>
            <button
              onClick={() => setActiveTab('run')}
              style={{
                padding: '10px 20px',
                marginRight: '10px',
                backgroundColor: activeTab === 'run' ? '#3498db' : '#ecf0f1',
                color: activeTab === 'run' ? 'white' : '#2c3e50',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Correction Data
            </button>
            {analysisResult && (
              <button
                onClick={() => setActiveTab('analysis')}
                style={{
                  padding: '10px 20px',
                  backgroundColor: activeTab === 'analysis' ? '#27ae60' : '#ecf0f1',
                  color: activeTab === 'analysis' ? 'white' : '#2c3e50',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Analysis Results
              </button>
            )}
          </div>

          {activeTab === 'analysis' && analysisResult && (
            <AnalysisResults analysis={analysisResult} />
          )}

          {activeTab === 'corr' && corrData.length > 0 && (
            <>
              <h2>Reference Data Visualization</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
                <DataChart
                  data={corrData}
                  title="P1 Amount over Time"
                  dataKey="p1Amount"
                  color="#e74c3c"
                />
                <DataChart
                  data={corrData}
                  title="P2 Amount over Time"
                  dataKey="p2Amount"
                  color="#3498db"
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
                <DataChart
                  data={corrData}
                  title="SVX1 Amount over Time"
                  dataKey="svx1Amount"
                  color="#2ecc71"
                />
                <DataChart
                  data={corrData}
                  title="SVY1 Amount over Time"
                  dataKey="svy1Amount"
                  color="#f39c12"
                />
              </div>
              <DataTable data={corrData} />
            </>
          )}

          {activeTab === 'run' && runData && (
            <>
              <h2>Correction Run Data Visualization</h2>
              {runData.appliedWeights.length > 0 && (
                <div style={{
                  backgroundColor: '#f0f8ff',
                  padding: '15px',
                  borderRadius: '4px',
                  marginBottom: '20px'
                }}>
                  <h3>Applied Weights</h3>
                  {runData.appliedWeights.map((weight, idx) => (
                    <div key={idx} style={{ marginBottom: '5px' }}>
                      <strong>{weight.plane}:</strong> {weight.mass}g at {weight.angle}°
                    </div>
                  ))}
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
                <DataChart
                  data={runData.measurements}
                  title="P1 Amount over Time"
                  dataKey="p1Amount"
                  color="#e74c3c"
                />
                <DataChart
                  data={runData.measurements}
                  title="P2 Amount over Time"
                  dataKey="p2Amount"
                  color="#3498db"
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
                <DataChart
                  data={runData.measurements}
                  title="SVX1 Amount over Time"
                  dataKey="svx1Amount"
                  color="#2ecc71"
                />
                <DataChart
                  data={runData.measurements}
                  title="SVY1 Amount over Time"
                  dataKey="svy1Amount"
                  color="#f39c12"
                />
              </div>
              <DataTable data={runData.measurements} />
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
