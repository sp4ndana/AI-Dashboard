import { useRef, useState } from 'react';
import Papa from 'papaparse';

function DataUpload({ onDataParsed }) {
  const inputRef = useRef(null);
  const [status, setStatus] = useState('Drop a CSV file or click to select one.');

  const handleFile = (file) => {
    setStatus(`Parsing ${file.name}...`);
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data;
        onDataParsed(file.name, rows);
        setStatus(`Loaded ${rows.length} rows from ${file.name}`);
      },
      error: () => {
        setStatus('Unable to read the file. Please upload a valid CSV.');
      }
    });
  };

  const handleChange = (event) => {
    const file = event.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="upload-card" onDrop={handleDrop} onDragOver={(e) => e.preventDefault()}>
      <h2>Dataset Upload</h2>
      <p>{status}</p>
      <input ref={inputRef} type="file" accept=".csv" onChange={handleChange} style={{ display: 'none' }} />
      <button onClick={() => inputRef.current?.click()}>Choose CSV</button>
    </div>
  );
}

export default DataUpload;
