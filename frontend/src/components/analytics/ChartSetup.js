// Registers only the Chart.js pieces we actually use (tree-shaking friendly)
// and sets global defaults to match the dark theme. Import this once before
// rendering any chart.
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
);

ChartJS.defaults.color = "#8B9893";
ChartJS.defaults.borderColor = "#28332F";
ChartJS.defaults.font.family = "Inter, system-ui, sans-serif";

export const THEME = {
  lime: "#C8FF4D",
  turf: "#3DDC97",
  warn: "#FF6B4A",
  grid: "rgba(242,245,241,0.08)",
};
