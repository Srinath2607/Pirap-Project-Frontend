// src/components/ResumeGauge.jsx — Doughnut gauge chart for resume score
import { Chart as ChartJS, ArcElement, Tooltip } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip);

const getScoreColor = (score) => {
  if (score >= 71) return ['#10b981', '#10b98130'];
  if (score >= 41) return ['#f59e0b', '#f59e0b30'];
  return ['#ef4444', '#ef444430'];
};

export default function ResumeGauge({ score = 0, classification = 'Weak' }) {
  const [fillColor, emptyColor] = getScoreColor(score);
  const remaining = 100 - score;

  const data = {
    datasets: [
      {
        data: [score, remaining],
        backgroundColor: [fillColor, emptyColor],
        borderColor: 'transparent',
        borderWidth: 0,
        circumference: 270,
        rotation: 225,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    plugins: { tooltip: { enabled: false }, legend: { display: false } },
    animation: { animateRotate: true, duration: 1200 },
  };

  return (
    <div style={{ position: 'relative', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Doughnut data={data} options={options} />
      <div style={{
        position: 'absolute',
        textAlign: 'center',
        pointerEvents: 'none',
      }}>
        <div style={{
          fontFamily: 'Outfit, sans-serif',
          fontSize: '2.4rem',
          fontWeight: 800,
          color: fillColor,
          lineHeight: 1,
        }}>
          {score}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          / 100
        </div>
        <div style={{
          fontSize: '0.8rem',
          fontWeight: 600,
          color: fillColor,
          marginTop: '0.15rem',
          padding: '0.15rem 0.6rem',
          background: `${fillColor}20`,
          borderRadius: '999px',
          display: 'inline-block',
        }}>
          {classification}
        </div>
      </div>
    </div>
  );
}
