import React from 'react';
import { RotorDataPoint } from '../types';

interface DataTableProps {
  data: RotorDataPoint[];
}

const DataTable: React.FC<DataTableProps> = ({ data }) => {
  if (data.length === 0) return null;

  const displayData = data.slice(0, 50);

  return (
    <div style={{ overflowX: 'auto', marginTop: '20px' }}>
      <h3>Data Preview (First 50 rows)</h3>
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        fontSize: '12px',
        backgroundColor: 'white'
      }}>
        <thead>
          <tr style={{ backgroundColor: '#f4f4f4' }}>
            <th style={cellStyle}>Speed (rpm)</th>
            <th style={cellStyle}>Time (s)</th>
            <th style={cellStyle}>P1 Amount</th>
            <th style={cellStyle}>P1 Angle</th>
            <th style={cellStyle}>P2 Amount</th>
            <th style={cellStyle}>P2 Angle</th>
            <th style={cellStyle}>SVX1 Amount</th>
            <th style={cellStyle}>SVY1 Amount</th>
            <th style={cellStyle}>SVX2 Amount</th>
            <th style={cellStyle}>SVY2 Amount</th>
          </tr>
        </thead>
        <tbody>
          {displayData.map((row, idx) => (
            <tr key={idx} style={{ borderBottom: '1px solid #ddd' }}>
              <td style={cellStyle}>{row.speed.toFixed(0)}</td>
              <td style={cellStyle}>{row.time.toFixed(1)}</td>
              <td style={cellStyle}>{row.p1Amount.toFixed(4)}</td>
              <td style={cellStyle}>{row.p1Angle.toFixed(1)}</td>
              <td style={cellStyle}>{row.p2Amount.toFixed(4)}</td>
              <td style={cellStyle}>{row.p2Angle.toFixed(1)}</td>
              <td style={cellStyle}>{row.svx1Amount.toFixed(2)}</td>
              <td style={cellStyle}>{row.svy1Amount.toFixed(2)}</td>
              <td style={cellStyle}>{row.svx2Amount.toFixed(2)}</td>
              <td style={cellStyle}>{row.svy2Amount.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {data.length > 50 && (
        <p style={{ marginTop: '10px', color: '#666' }}>
          Showing 50 of {data.length} rows
        </p>
      )}
    </div>
  );
};

const cellStyle: React.CSSProperties = {
  padding: '8px',
  textAlign: 'center',
  border: '1px solid #ddd'
};

export default DataTable;
