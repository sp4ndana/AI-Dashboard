function InsightPanel({ insights, loading }) {
  return (
    <div>
      <h2>AI Insight Generation</h2>
      {loading ? (
        <p>Generating insights...</p>
      ) : (
        <div className="insight-list">
          {insights.length ? insights.map((insight, index) => (
            <div key={index} className="insight-card">
              <p>{insight}</p>
            </div>
          )) : <p>Insights will appear after uploading a dataset.</p>}
        </div>
      )}
    </div>
  );
}

export default InsightPanel;
