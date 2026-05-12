// src/components/GrowthChart.jsx — Line chart showing weekly growth trends using Chart.js
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function GrowthChart({ history = [], theme }) {
  const isDark = theme !== 'light';
  const textColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';

  const labels = history.length > 0
    ? history.map((h) => h.weekLabel)
    : ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'];

  const resumeData = history.length > 0 ? history.map((h) => h.resumeScore) : [0];
  const riskData = history.length > 0 ? history.map((h) => h.riskScore) : [0];
  const consistencyData = history.length > 0 ? history.map((h) => h.consistencyScore) : [0];
  const probabilityData = history.length > 0 ? history.map((h) => h.placementProbability) : [0];

  const data = {
    labels,
    datasets: [
      {
        label: 'Resume Score',
        data: resumeData,
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99,102,241,0.08)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#6366f1',
        pointRadius: 4,
        pointHoverRadius: 7,
        borderWidth: 2.5,
      },
      {
        label: 'Consistency',
        data: consistencyData,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16,185,129,0.05)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#10b981',
        pointRadius: 4,
        pointHoverRadius: 7,
        borderWidth: 2.5,
      },
      {
        label: 'Placement Probability',
        data: probabilityData,
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6,182,212,0.05)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#06b6d4',
        pointRadius: 4,
        pointHoverRadius: 7,
        borderWidth: 2.5,
      },
      {
        label: 'Risk Score',
        data: riskData,
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239,68,68,0.04)',
        fill: false,
        tension: 0.4,
        pointBackgroundColor: '#ef4444',
        pointRadius: 4,
        pointHoverRadius: 7,
        borderWidth: 2,
        borderDash: [5, 5],
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 1000, easing: 'easeInOutQuart' },
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: textColor,
          padding: 20,
          usePointStyle: true,
          pointStyleWidth: 10,
          font: { family: 'Inter', size: 11 },
        },
      },
      tooltip: {
        backgroundColor: isDark ? '#1a1b2e' : '#fff',
        titleColor: isDark ? '#f1f5f9' : '#0f172a',
        bodyColor: textColor,
        borderColor: '#6366f1',
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: (ctx) => ` ${ctx.dataset.label}: ${ctx.raw}%`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: gridColor, drawBorder: false },
        ticks: { color: textColor, font: { size: 11 } },
      },
      y: {
        min: 0,
        max: 100,
        grid: { color: gridColor, drawBorder: false },
        ticks: {
          color: textColor,
          font: { size: 11 },
          callback: (v) => v + '%',
          stepSize: 20,
        },
      },
    },
  };

  return (
    <div style={{ height: '280px', position: 'relative' }}>
      {history.length === 0 && (
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
          justifyContent: 'center', flexDirection: 'column', gap: '0.5rem',
          color: 'var(--text-muted)', zIndex: 1, pointerEvents: 'none',
        }}>
          <span style={{ fontSize: '2rem' }}>📈</span>
          <p style={{ fontSize: '0.85rem' }}>Growth data will appear after your first dashboard visit</p>
        </div>
      )}
      <Line data={data} options={options} />
    </div>
  );
}
