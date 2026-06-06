import { Bar, Line, Scatter, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, LineChart, ScatterChart, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#5c6ac4', '#8b97ff', '#7ad9ff', '#ffd166', '#ff7a6c'];

function DashboardChart({ chartType, rows, profile }) {
  if (!rows.length || !profile) {
    return <div className="chart-empty">Upload a dataset to generate charts.</div>;
  }

  const numeric = profile.columns.filter((col) => col.type === 'numeric');
  const categorical = profile.columns.filter((col) => col.type === 'categorical');
  const dateCol = profile.columns.find((col) => col.type === 'date');

  const data = rows.slice(0, 20).map((row) => ({
    ...row,
    __value__: numeric[0] ? Number(row[numeric[0].name]) : 0,
    __category__: categorical[0] ? `${row[categorical[0].name]}` : 'Value',
    __x__: dateCol ? new Date(row[dateCol.name]).toLocaleDateString() : categorical[0] ? `${row[categorical[0].name]}` : Object.keys(row)[0]
  }));

  switch (chartType) {
    case 'Line':
      return (
        <ResponsiveContainer width="100%" height={360}>
          <LineChart data={data} margin={{ top: 10, right: 24, left: 0, bottom: 10 }}>
            <CartesianGrid strokeDasharray="4 4" strokeOpacity={0.2} />
            <XAxis dataKey="__x__" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="__value__" stroke="#5c6ac4" strokeWidth={3} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      );
    case 'Scatter':
      return (
        <ResponsiveContainer width="100%" height={360}>
          <ScatterChart margin={{ top: 10, right: 24, left: 0, bottom: 10 }}>
            <CartesianGrid strokeDasharray="4 4" strokeOpacity={0.2} />
            <XAxis dataKey="__x__" name="Category" />
            <YAxis dataKey="__value__" name="Value" />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
            <Scatter name="Data" data={data} fill="#5c6ac4" />
          </ScatterChart>
        </ResponsiveContainer>
      );
    case 'Pie':
      return (
        <ResponsiveContainer width="100%" height={360}>
          <PieChart>
            <Pie data={data} dataKey="__value__" nameKey="__category__" cx="50%" cy="50%" outerRadius={120} label>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      );
    case 'Histogram':
      return (
        <ResponsiveContainer width="100%" height={360}>
          <BarChart data={data} margin={{ top: 10, right: 24, left: 0, bottom: 10 }}>
            <CartesianGrid strokeDasharray="4 4" strokeOpacity={0.2} />
            <XAxis dataKey="__x__" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="__value__" fill="#5c6ac4" />
          </BarChart>
        </ResponsiveContainer>
      );
    default:
      return (
        <ResponsiveContainer width="100%" height={360}>
          <BarChart data={data} margin={{ top: 10, right: 24, left: 0, bottom: 10 }}>
            <CartesianGrid strokeDasharray="4 4" strokeOpacity={0.2} />
            <XAxis dataKey="__x__" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="__value__" fill="#5c6ac4" />
          </BarChart>
        </ResponsiveContainer>
      );
  }
}

export default DashboardChart;
