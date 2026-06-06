function SummaryPanel({ profile, rows }) {
  if (!profile) {
    return (
      <div>
        <h2>Data Profiling</h2>
        <p>Upload a dataset to inspect row counts, columns, data types, and statistics.</p>
      </div>
    );
  }

  return (
    <div>
      <h2>Data Profiling</h2>
      <div className="profile-grid">
        <div className="profile-card">
          <span>Rows</span>
          <strong>{profile.rowCount}</strong>
        </div>
        <div className="profile-card">
          <span>Columns</span>
          <strong>{profile.columnCount}</strong>
        </div>
        <div className="profile-card">
          <span>Missing Values</span>
          <strong>{profile.missingValues.total}</strong>
        </div>
        <div className="profile-card">
          <span>Preview Rows</span>
          <strong>{Math.min(rows.length, 10)}</strong>
        </div>
      </div>

      <div className="type-table">
        <div className="type-row header">
          <span>Column</span>
          <span>Type</span>
          <span>Missing</span>
          <span>Min</span>
          <span>Max</span>
        </div>
        {profile.columns.map((column) => (
          <div key={column.name} className="type-row">
            <span>{column.name}</span>
            <span>{column.type}</span>
            <span>{column.missing}</span>
            <span>{column.stats.min ?? '-'}</span>
            <span>{column.stats.max ?? '-'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SummaryPanel;
