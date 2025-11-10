import React, { useState } from 'react';
import * as XLSX from 'xlsx';

interface RotorGeometryProps {
  onFileSelect: (file: File) => void;
}

const RotorGeometry: React.FC<RotorGeometryProps> = ({ onFileSelect }) => {
  const [geometryData, setGeometryData] = useState<any[]>([]);
  const [fileName, setFileName] = useState<string>('');

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFileName(file.name);
      onFileSelect(file);

      const reader = new FileReader();
      reader.onload = (e) => {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(sheet);
        setGeometryData(jsonData);
      };
      reader.readAsBinaryString(file);
    }
  };

  return (
    <div style={{ marginBottom: '20px' }}>
      <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
        Rotor Geometry (Excel)
      </label>
      <input
        type="file"
        accept=".xlsx,.xls"
        onChange={handleFileChange}
        style={{
          padding: '10px',
          border: '2px solid #ddd',
          borderRadius: '4px',
          cursor: 'pointer',
          width: '100%'
        }}
      />
      {fileName && (
        <p style={{ marginTop: '8px', color: '#666', fontSize: '14px' }}>
          Selected: {fileName}
        </p>
      )}
      {geometryData.length > 0 && (
        <div style={{ marginTop: '20px', overflowX: 'auto' }}>
          <h4>Rotor Geometry Data</h4>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '12px',
            backgroundColor: 'white'
          }}>
            <thead>
              <tr style={{ backgroundColor: '#f4f4f4' }}>
                {Object.keys(geometryData[0]).map((key) => (
                  <th key={key} style={{
                    padding: '8px',
                    textAlign: 'left',
                    border: '1px solid #ddd'
                  }}>
                    {key}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {geometryData.slice(0, 20).map((row, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #ddd' }}>
                  {Object.values(row).map((val: any, cellIdx) => (
                    <td key={cellIdx} style={{
                      padding: '8px',
                      border: '1px solid #ddd'
                    }}>
                      {typeof val === 'number' ? val.toFixed(2) : val}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {geometryData.length > 20 && (
            <p style={{ marginTop: '10px', color: '#666' }}>
              Showing 20 of {geometryData.length} rows
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default RotorGeometry;
