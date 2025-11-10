import React from 'react';
import { AnalysisResult } from '../types';

interface AnalysisResultsProps {
  analysis: AnalysisResult;
}

const AnalysisResults: React.FC<AnalysisResultsProps> = ({ analysis }) => {
  return (
    <div style={{
      backgroundColor: 'white',
      padding: '20px',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      marginTop: '20px'
    }}>
      <h2 style={{ color: '#2c3e50', marginBottom: '20px' }}>Analysis Results</h2>

      {/* Order Info */}
      <div style={{
        backgroundColor: '#f8f9fa',
        padding: '15px',
        borderRadius: '4px',
        marginBottom: '20px'
      }}>
        <h3 style={{ marginTop: 0 }}>Order Information</h3>
        <p><strong>Order ID:</strong> {analysis.order_id}</p>
        <p><strong>Reference File:</strong> {analysis.reference_file}</p>
        <p><strong>Correction Files:</strong> {analysis.correction_files.join(', ')}</p>
      </div>

      {/* Recommended Weights */}
      <div style={{
        backgroundColor: '#e8f5e9',
        padding: '15px',
        borderRadius: '4px',
        marginBottom: '20px'
      }}>
        <h3 style={{ marginTop: 0, color: '#2e7d32' }}>Recommended Correction Weights</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
          {analysis.recommended_weights.map((weight) => (
            <div key={weight.plane} style={{
              backgroundColor: 'white',
              padding: '15px',
              borderRadius: '4px',
              border: '2px solid #4caf50'
            }}>
              <h4 style={{ margin: '0 0 10px 0', color: '#2e7d32' }}>Plane {weight.plane}</h4>
              <p style={{ margin: '5px 0', fontSize: '18px', fontWeight: 'bold' }}>
                {weight.mass_g.toFixed(2)} g
              </p>
              <p style={{ margin: '5px 0', fontSize: '18px', fontWeight: 'bold' }}>
                @ {weight.angle_deg.toFixed(1)}°
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Vibration Reduction */}
      {Object.keys(analysis.vibration_reduction).length > 0 && (
        <div style={{
          backgroundColor: '#e3f2fd',
          padding: '15px',
          borderRadius: '4px',
          marginBottom: '20px'
        }}>
          <h3 style={{ marginTop: 0, color: '#1976d2' }}>Expected Vibration Reduction (Predicted)</h3>
          <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
            Based on applying recommended correction weights
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', marginTop: '15px' }}>
            {Object.entries(analysis.vibration_reduction).map(([key, value]) => {
              const isPositive = value >= 0;
              const displayColor = isPositive ? '#1976d2' : '#d32f2f';
              const backgroundColor = isPositive ? 'white' : '#ffebee';

              return (
                <div key={key} style={{
                  backgroundColor: backgroundColor,
                  padding: '10px',
                  borderRadius: '4px',
                  textAlign: 'center',
                  border: isPositive ? '1px solid #e3f2fd' : '1px solid #ffcdd2'
                }}>
                  <div style={{ fontSize: '12px', color: '#666', textTransform: 'uppercase' }}>
                    {key.replace('_', ' ')}
                  </div>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: displayColor }}>
                    {isPositive ? '+' : ''}{value.toFixed(1)}%
                  </div>
                  <div style={{ fontSize: '10px', color: '#999', marginTop: '2px' }}>
                    {isPositive ? 'Reduction' : 'Increase'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Influence Coefficients */}
      <div style={{
        backgroundColor: '#fff3e0',
        padding: '15px',
        borderRadius: '4px',
        marginBottom: '20px'
      }}>
        <h3 style={{ marginTop: 0, color: '#f57c00' }}>Influence Coefficients</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            backgroundColor: 'white',
            fontSize: '13px'
          }}>
            <thead>
              <tr style={{ backgroundColor: '#ff9800', color: 'white' }}>
                <th style={tableHeaderStyle}>Correction Plane</th>
                <th style={tableHeaderStyle}>Measurement Plane</th>
                <th style={tableHeaderStyle}>Magnitude</th>
                <th style={tableHeaderStyle}>Phase (deg)</th>
                <th style={tableHeaderStyle}>Complex Notation</th>
              </tr>
            </thead>
            <tbody>
              {analysis.influence_coefficients.map((ic, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={tableCellStyle}>{ic.correction_plane}</td>
                  <td style={tableCellStyle}>{ic.measurement_plane}</td>
                  <td style={tableCellStyle}>{ic.magnitude.toFixed(4)}</td>
                  <td style={tableCellStyle}>{ic.phase_deg.toFixed(1)}°</td>
                  <td style={tableCellStyle}>
                    {ic.magnitude.toFixed(4)}∠{ic.phase_deg.toFixed(1)}°
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Vibration Statistics */}
      <div style={{
        backgroundColor: '#f3e5f5',
        padding: '15px',
        borderRadius: '4px'
      }}>
        <h3 style={{ marginTop: 0, color: '#7b1fa2' }}>Vibration Statistics</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '15px' }}>
          {Object.entries(analysis.vibration_stats).map(([key, stats]) => (
            <div key={key} style={{
              backgroundColor: 'white',
              padding: '15px',
              borderRadius: '4px'
            }}>
              <h4 style={{ margin: '0 0 10px 0', textTransform: 'uppercase' }}>{key.replace('_', ' ')}</h4>
              <div style={{ fontSize: '12px' }}>
                <p><strong>Mean:</strong> {stats.mean.toFixed(4)}</p>
                <p><strong>Std Dev:</strong> {stats.std.toFixed(4)}</p>
                <p><strong>Min:</strong> {stats.min.toFixed(4)}</p>
                <p><strong>Max:</strong> {stats.max.toFixed(4)}</p>
                <p><strong>Median:</strong> {stats.median.toFixed(4)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const tableHeaderStyle: React.CSSProperties = {
  padding: '12px',
  textAlign: 'left',
  fontWeight: 'bold'
};

const tableCellStyle: React.CSSProperties = {
  padding: '10px',
  textAlign: 'center'
};

export default AnalysisResults;
