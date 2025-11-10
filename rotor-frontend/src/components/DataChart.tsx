import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { RotorDataPoint } from '../types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface DataChartProps {
  data: RotorDataPoint[];
  title: string;
  dataKey: keyof RotorDataPoint;
  color: string;
}

const DataChart: React.FC<DataChartProps> = ({ data, title, dataKey, color }) => {
  const chartData = {
    labels: data.map(d => d.time.toFixed(1)),
    datasets: [
      {
        label: title,
        data: data.map(d => d[dataKey]),
        borderColor: color,
        backgroundColor: `${color}33`,
        tension: 0.1,
      }
    ]
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: title,
      },
    },
    scales: {
      y: {
        beginAtZero: false,
      }
    }
  };

  return <Line options={options} data={chartData} />;
};

export default DataChart;
