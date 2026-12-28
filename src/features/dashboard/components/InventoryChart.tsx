
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type { InventoryCategory } from "../type";
import "../styles/inventoryChart.css";

type InventoryChartProps = {
  data: InventoryCategory[];
}

const InventoryChart = ({ data }: InventoryChartProps) => {
  return (
    <section className="inventory-chart">
      

      <div className="inventory-chart-header">
        <h2>Inventory Overview</h2>

        <p>Number of comics available in each category</p>
      </div>
      

      {data.length > 0 ? (
        <div className="inventory-chart-container">

          <ResponsiveContainer width="100%" height="100%">

            <BarChart
              data={data}
              margin={{
                top: 10,
                right: 15,
                left: 0,
                bottom: 5,
              }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e5e7eb"
              />

              <XAxis
                dataKey="category"
                tick={{ fontSize: 12, fill: "#111827" }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "#111827" }}
              />

              <Tooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid #e5e7eb",
                }}
              />

              <Bar
                dataKey="comics"
                name="Comics"
                fill="#3B82F6"
                radius={[6, 6, 0, 0]}
                maxBarSize={55}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>
      ) : (
       

        <div className="inventory-empty-state">
          <p>No inventory information available.</p>
        </div>

      )}

    </section>
  );
};

export default InventoryChart;
