import { Bar } from "react-chartjs-2";
import { THEME } from "./ChartSetup";

export default function MonthlyBarChart({ monthly }) {
  const data = {
    labels: monthly.map((m) => m.month),
    datasets: [
      { label: "Goals", data: monthly.map((m) => m.goals), backgroundColor: THEME.lime },
      { label: "Assists", data: monthly.map((m) => m.assists), backgroundColor: THEME.turf },
    ],
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { boxWidth: 12 } } },
    scales: {
      x: { grid: { display: false } },
      y: { grid: { color: THEME.grid }, beginAtZero: true },
    },
  };
  return (
    <div className="h-64">
      <Bar data={data} options={options} />
    </div>
  );
}
