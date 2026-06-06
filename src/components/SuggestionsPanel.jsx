function SuggestionsPanel({ suggestions }) {
  if (!suggestions || !suggestions.pages?.length) {
    return (
      <div>
        <h2>Dashboard Suggestions</h2>
        <p>AI-driven suggestions will appear here after you upload a dataset.</p>
      </div>
    );
  }

  return (
    <div>
      <h2>Dashboard Suggestions</h2>
      <div className="suggestion-block">
        <h3>Pages</h3>
        <ul>{suggestions.pages.map((page, index) => <li key={index}>{page}</li>)}</ul>
      </div>
      <div className="suggestion-block">
        <h3>KPIs</h3>
        <ul>{suggestions.kpis.map((kpi, index) => <li key={index}>{kpi}</li>)}</ul>
      </div>
      <div className="suggestion-block">
        <h3>Filters</h3>
        <ul>{suggestions.filters.map((filter, index) => <li key={index}>{filter}</li>)}</ul>
      </div>
      <div className="suggestion-block">
        <h3>Business Questions</h3>
        <ul>{suggestions.questions.map((question, index) => <li key={index}>{question}</li>)}</ul>
      </div>
    </div>
  );
}

export default SuggestionsPanel;
