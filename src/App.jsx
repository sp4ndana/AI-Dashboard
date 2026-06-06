import { useEffect, useMemo, useState } from 'react';
import Papa from 'papaparse';
import axios from 'axios';
import DataUpload from './components/DataUpload.jsx';
import SummaryPanel from './components/SummaryPanel.jsx';
import RecommendationCard from './components/RecommendationCard.jsx';
import DashboardChart from './components/DashboardChart.jsx';
import InsightPanel from './components/InsightPanel.jsx';
import SuggestionsPanel from './components/SuggestionsPanel.jsx';

const CHART_TYPES = ['Bar', 'Line', 'Scatter', 'Pie', 'Histogram'];

function inferType(values) {
  const parsedNumbers = values.filter((value) => value !== null && value !== undefined && value !== '').map(Number);
  const numberFraction = parsedNumbers.length / Math.max(values.length, 1);
  if (numberFraction > 0.8) return 'numeric';
  const dateValues = values.filter((value) => !isNaN(Date.parse(value)));
  if (dateValues.length / Math.max(values.length, 1) > 0.7) return 'date';
  return 'categorical';
}

function summarizeColumn(name, values) {
  const cleaned = values.filter((value) => value !== null && value !== undefined && value !== '');
  const missing = values.length - cleaned.length;
  const type = inferType(cleaned);
  const parsedNumbers = type === 'numeric' ? cleaned.map(Number).filter((v) => !isNaN(v)) : [];

  const stats = {
    count: cleaned.length,
    missing,
    unique: new Set(cleaned).size,
    min: parsedNumbers.length ? Math.min(...parsedNumbers) : null,
    max: parsedNumbers.length ? Math.max(...parsedNumbers) : null,
    mean: parsedNumbers.length ? parsedNumbers.reduce((sum, value) => sum + value, 0) / parsedNumbers.length : null,
    median: parsedNumbers.length
      ? parsedNumbers.sort((a, b) => a - b)[Math.floor(parsedNumbers.length / 2)]
      : null
  };

  return { name, type, stats, missing };
}

function buildDatasetProfile(rows) {
  const columns = Object.keys(rows[0] || {});
  const columnDetails = columns.map((column) => summarizeColumn(column, rows.map((row) => row[column])));
  const missingValues = {
    total: columnDetails.reduce((acc, col) => acc + col.missing, 0),
    columnsWithMissing: columnDetails.filter((col) => col.missing > 0).map((col) => col.name)
  };
  return {
    rowCount: rows.length,
    columnCount: columns.length,
    columns: columnDetails,
    missingValues
  };
}

function buildRecommendations(profile) {
  const numeric = profile.columns.filter((col) => col.type === 'numeric');
  const categorical = profile.columns.filter((col) => col.type === 'categorical');
  const dates = profile.columns.filter((col) => col.type === 'date');
  const recs = [];

  if (categorical.length && numeric.length) {
    recs.push({
      chart: 'Bar',
      reason: `Compare ${categorical[0].name} and ${numeric[0].name} with a bar chart to highlight category performance.`
    });
    recs.push({
      chart: 'Pie',
      reason: `Visualize share with ${categorical[0].name} for distribution and contribution.`
    });
  }

  if (dates.length && numeric.length) {
    recs.push({
      chart: 'Line',
      reason: `Use ${dates[0].name} with ${numeric[0].name} to show trends over time.`
    });
  }

  if (numeric.length >= 2) {
    recs.push({
      chart: 'Scatter',
      reason: `Plot relationships between ${numeric[0].name} and ${numeric[1].name} to detect correlation.`
    });
    recs.push({
      chart: 'Histogram',
      reason: `Display the distribution of ${numeric[0].name} to understand spread and outliers.`
    });
  }

  return recs.length ? recs : [{ chart: 'Bar', reason: 'This dataset works well with bar charts to explore categories and metrics.' }];
}

function App() {
  const [rows, setRows] = useState([]);
  const [profile, setProfile] = useState(null);
  const [selectedChart, setSelectedChart] = useState('Bar');
  const [recommendations, setRecommendations] = useState([]);
  const [insights, setInsights] = useState([]);
  const [suggestions, setSuggestions] = useState({ pages: [], kpis: [], filters: [], questions: [] });
  const [history, setHistory] = useState([]);
  const [datasetName, setDatasetName] = useState('Untitled Dataset');
  const [darkMode, setDarkMode] = useState(false);
  const [loadingInsights, setLoadingInsights] = useState(false);

  useEffect(() => {
    async function fetchHistory() {
      try {
        const response = await axios.get('/api/history');
        setHistory(response.data);
      } catch (error) {
        console.warn('Unable to fetch history', error);
      }
    }
    fetchHistory();
  }, []);

  const previewRows = useMemo(() => rows.slice(0, 10), [rows]);

  const handleParsedData = async (fileName, parsedRows) => {
    setDatasetName(fileName || 'Uploaded Dataset');
    setRows(parsedRows);
    const builtProfile = buildDatasetProfile(parsedRows);
    setProfile(builtProfile);
    setRecommendations(buildRecommendations(builtProfile));
    setSelectedChart(buildRecommendations(builtProfile)[0]?.chart || 'Bar');

    const payload = {
      profile: builtProfile,
      sampleRows: parsedRows.slice(0, 20)
    };

    setLoadingInsights(true);
    try {
      const response = await axios.post('/api/ai-insights', payload);
      setInsights(response.data.insights || []);
      setSuggestions(response.data.suggestions || {});
    } catch (error) {
      console.warn('Insight generation failed, using fallback.', error);
      setInsights(['Unable to generate AI insights. Please check the backend or API key.']);
      setSuggestions({ pages: [], kpis: [], filters: [], questions: [] });
    } finally {
      setLoadingInsights(false);
    }

    try {
      await axios.post('/api/history', {
        datasetName: fileName || 'Uploaded Dataset',
        summary: `${parsedRows.length} rows, ${Object.keys(parsedRows[0] || {}).length} columns`
      });
      const response = await axios.get('/api/history');
      setHistory(response.data);
    } catch (saveError) {
      console.warn('History save failed', saveError);
    }
  };

  const handleChartSelection = (chart) => {
    setSelectedChart(chart);
  };

  const downloadInsightsText = () => {
    const content = `Insights for ${datasetName}\n\n${insights.join('\n')}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'dashboard-insights.txt';
    link.click();
  };

  return (
    <div className={darkMode ? 'app theme-dark' : 'app'}>
      <header className="topbar">
        <div>
          <h1>AI Dashboard Recommendation System</h1>
          <p>Upload CSV data, inspect profiles, and generate dashboard-ready insights.</p>
        </div>
        <button className="theme-toggle" onClick={() => setDarkMode((prev) => !prev)}>
          {darkMode ? 'Switch to Light' : 'Switch to Dark'}
        </button>
      </header>

      <main className="page-grid">
        <section className="panel upload-panel">
          <DataUpload onDataParsed={handleParsedData} />
        </section>

        <section className="panel summary-panel">
          <SummaryPanel profile={profile} rows={rows} />
        </section>

        <section className="panel recommendation-panel">
          <h2>Visualization Recommendations</h2>
          <div className="recommendation-grid">
            {recommendations.map((item, index) => (
              <RecommendationCard key={`${item.chart}-${index}`} item={item} onSelect={() => handleChartSelection(item.chart)} selected={selectedChart === item.chart} />
            ))}
          </div>
        </section>

        <section className="panel dashboard-panel">
          <div className="dashboard-header">
            <h2>Interactive Dashboard</h2>
            <div className="chart-selector">
              {CHART_TYPES.map((chartType) => (
                <button key={chartType} className={selectedChart === chartType ? 'active' : ''} onClick={() => handleChartSelection(chartType)}>
                  {chartType}
                </button>
              ))}
            </div>
          </div>
          <DashboardChart chartType={selectedChart} rows={previewRows} profile={profile} />
        </section>

        <section className="panel insight-panel">
          <InsightPanel insights={insights} loading={loadingInsights} />
          <button className="download-button" onClick={downloadInsightsText}>Download Insights</button>
        </section>

        <section className="panel suggestions-panel">
          <SuggestionsPanel suggestions={suggestions} />
        </section>

        <section className="panel history-panel">
          <h2>Dataset History</h2>
          <div className="history-list">
            {history.length ? history.map((entry) => (
              <div key={entry.id} className="history-card">
                <strong>{entry.datasetName}</strong>
                <span>{entry.summary}</span>
                <small>{new Date(entry.createdAt).toLocaleString()}</small>
              </div>
            )) : <p>No dataset history yet.</p>}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
