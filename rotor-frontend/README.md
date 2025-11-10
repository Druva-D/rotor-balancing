# Rotor Frontend

A React-based frontend application for visualizing rotor vibration data from CSV files and rotor geometry from Excel files.

## Features

- Upload and parse Correction CSV files (Corr.csv)
- Upload and parse Run CSV files (Run.csv) with applied weights
- Upload and display Rotor Geometry from Excel files (.xlsx)
- Interactive charts for vibration measurements:
  - P1/P2 Amount over Time
  - SVX1/SVY1 Amount over Time
  - Additional sensor data
- Data table view with detailed measurements
- Responsive design with tab-based navigation

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

### Development

Run the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Build

Build for production:
```bash
npm run build
```

### Serve Locally

Preview the production build:
```bash
npm run preview
```

Or serve the development version with host access:
```bash
npm run serve
```

## Usage

1. Upload a Correction CSV file (Corr.csv) - contains vibration measurements
2. Upload a Run CSV file (Run.csv) - contains applied weights and measurements
3. Upload a Rotor Geometry Excel file (Rotor-Geometry.xlsx) - contains rotor specifications
4. View the visualizations and data tables
5. Switch between Correction Data and Run Data tabs

## Data Format

### CSV Files
CSV files should be semicolon-delimited with headers for:
- Speed [rpm]
- Time [s]
- P1/P2 Amount and Angle measurements
- SVX/SVY measurements

### Run CSV
Run CSV files can optionally include applied weights section:
```
Applied weights
Correction plane;Mass [g];Angle [°]
Plane 1;45.15;230
###
[measurement data...]
```

## Technologies

- React 18
- TypeScript
- Vite
- Chart.js & react-chartjs-2
- PapaParse (CSV parsing)
- xlsx (Excel parsing)
