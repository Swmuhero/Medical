import Chart from "chart.js/auto";
import { useEffect, useMemo, useRef, useState } from "react";

const MAX_ENTRIES = 10;
const diseaseSuggestions = ["fever", "cold", "cough", "malaria", "dengue", "typhoid", "asthma", "diabetes"];

function getCurrentTimeLabel() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function buildDiseaseCounts(entries) {
  return entries.reduce((counts, entry) => {
    counts[entry.disease] = (counts[entry.disease] || 0) + 1;
    return counts;
  }, {});
}

function ToastStack({ toasts }) {
  if (!toasts.length) return null;

  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <div className={`toast ${toast.type}`} key={toast.id}>
          {toast.message}
        </div>
      ))}
    </div>
  );
}

function SurveyChart({ chartType, labels, data }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!chartType || !canvasRef.current) return undefined;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, "#2563eb");
    gradient.addColorStop(1, "#7c3aed");

    chartRef.current = new Chart(ctx, {
      type: chartType,
      data: {
        labels,
        datasets: [
          {
            data,
            backgroundColor:
              chartType === "pie"
                ? ["#2563eb", "#7c3aed", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#84cc16"]
                : gradient,
            borderRadius: chartType === "bar" ? 10 : 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: chartType === "pie",
            labels: {
              color: "#e2e8f0"
            }
          }
        },
        scales:
          chartType === "bar"
            ? {
                x: {
                  ticks: { color: "#cbd5e1" },
                  grid: { color: "rgba(255,255,255,0.08)" }
                },
                y: {
                  beginAtZero: true,
                  ticks: { color: "#cbd5e1", precision: 0 },
                  grid: { color: "rgba(255,255,255,0.08)" }
                }
              }
            : undefined
      }
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [chartType, data, labels]);

  return <canvas id="diseaseChart" ref={canvasRef} />;
}

export default function Dashboard() {
  const [location, setLocation] = useState("");
  const [prescription, setPrescription] = useState("");
  const [entries, setEntries] = useState([]);
  const [invalidField, setInvalidField] = useState("");
  const [chartType, setChartType] = useState("");
  const [surveyTimestamp, setSurveyTimestamp] = useState(() => new Date().toISOString());
  const [toasts, setToasts] = useState([]);
  const toastTimeouts = useRef([]);

  const diseaseCounts = useMemo(() => buildDiseaseCounts(entries), [entries]);
  const countRows = useMemo(() => Object.entries(diseaseCounts), [diseaseCounts]);
  const total = entries.length;
  const uniqueTotal = countRows.length;
  const progressPercent = Math.round((total / MAX_ENTRIES) * 100);
  const isComplete = total === MAX_ENTRIES;
  const labels = countRows.map(([disease]) => disease);
  const data = countRows.map(([, count]) => count);

  useEffect(() => {
    return () => {
      toastTimeouts.current.forEach(window.clearTimeout);
    };
  }, []);

  const showToast = (message, type = "info") => {
    const id = crypto.randomUUID();

    setToasts((current) => [...current, { id, message, type }]);

    const timeoutId = window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 2800);

    toastTimeouts.current.push(timeoutId);
  };

  const markInputInvalid = (field, message) => {
    setInvalidField("");
    requestAnimationFrame(() => setInvalidField(field));
    showToast(message, "error");
  };

  const addEntry = () => {
    if (!location.trim()) {
      markInputInvalid("location", "Enter a location before adding entries.");
      return;
    }

    const disease = prescription.trim().toLowerCase();
    if (!disease) {
      markInputInvalid("prescription", "Enter a disease name first.");
      return;
    }

    if (entries.length === MAX_ENTRIES) {
      showToast("Maximum entries reached.", "error");
      return;
    }

    const nextEntries = [
      ...entries,
      {
        disease,
        timeLabel: getCurrentTimeLabel()
      }
    ];

    setEntries(nextEntries);
    setPrescription("");
    setInvalidField("");

    if (nextEntries.length === MAX_ENTRIES) {
      showToast("Survey complete. Charts and download are ready.", "success");
    } else {
      showToast(`Added ${disease} to the survey.`, "success");
    }
  };

  const downloadJSON = () => {
    const safeLocation = location.trim().replace(/[^a-z0-9]/gi, "_") || "survey";
    const surveyData = {
      location: location.trim(),
      timestamp: surveyTimestamp,
      prescriptions: entries.map((entry) => entry.disease)
    };
    const blob = new Blob([JSON.stringify(surveyData, null, 2)], {
      type: "application/json"
    });
    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = `survey_${safeLocation}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
    showToast("JSON download started.", "success");
  };

  const resetSurvey = () => {
    setLocation("");
    setPrescription("");
    setEntries([]);
    setInvalidField("");
    setChartType("");
    setSurveyTimestamp(new Date().toISOString());
    showToast("Survey reset.", "success");
  };

  return (
    <>
      <h1 className="text-balance">Medical Survey Dashboard</h1>

      <section className="summary-grid" aria-label="Survey summary">
        <div className="summary-card">
          <span>Entries</span>
          <strong id="entryTotal">{total}</strong>
        </div>
        <div className="summary-card">
          <span>Unique</span>
          <strong id="uniqueTotal">{uniqueTotal}</strong>
        </div>
        <div className="summary-card">
          <span>Complete</span>
          <strong id="progressPercent">{progressPercent}%</strong>
        </div>
      </section>

      <section className="container">
        <label htmlFor="location">
          <strong>1. Choose Location:</strong>
        </label>
        <input
          className={invalidField === "location" ? "invalid" : ""}
          disabled={total > 0}
          id="location"
          onChange={(event) => {
            setLocation(event.target.value);
            setInvalidField("");
          }}
          placeholder="e.g., Springfield Heights"
          value={location}
        />

        <div className="input-group">
          <label htmlFor="prescriptionInput">
            <strong>
              2. Add Prescription (<span id="count">{Math.min(total, MAX_ENTRIES)}</span>/{MAX_ENTRIES}):
            </strong>
          </label>
          <input
            className={invalidField === "prescription" ? "invalid" : ""}
            disabled={isComplete}
            id="prescriptionInput"
            list="diseaseSuggestions"
            onChange={(event) => {
              setPrescription(event.target.value);
              setInvalidField("");
            }}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              addEntry();
            }}
            placeholder="Enter disease name"
            value={prescription}
          />
          <datalist id="diseaseSuggestions">
            {diseaseSuggestions.map((disease) => (
              <option key={disease} value={disease} />
            ))}
          </datalist>

          <button className="btn-primary" disabled={isComplete} id="addBtn" onClick={addEntry} type="button">
            Add to Survey
          </button>
          <button
            className="btn-success"
            id="downloadBtn"
            onClick={downloadJSON}
            style={{ display: isComplete ? "block" : undefined }}
            type="button"
          >
            Download JSON
          </button>
          <button className="btn-danger" id="resetBtn" onClick={resetSurvey} type="button">
            Reset
          </button>
        </div>

        <div className="survey-progress" aria-label="Survey completion">
          <div className="survey-progress-header">
            <span>Progress</span>
            <strong id="progressText">
              {total} of {MAX_ENTRIES} entries
            </strong>
          </div>
          <div className="progress-track">
            <span id="entryProgress" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>

        <div id="log" className="activity-log" aria-live="polite">
          <div className="activity-log-header">
            <div>
              <span className="activity-label">Activity Log</span>
              <span className="activity-subtitle">Recent survey entries</span>
            </div>
            <span id="logCount" className="activity-count">
              {Math.min(total, MAX_ENTRIES)}/{MAX_ENTRIES}
            </span>
          </div>
          <div id="logEntries" className="activity-log-entries">
            {entries.length ? (
              entries.map((entry, index) => (
                <div className="activity-entry" key={`${entry.disease}-${entry.timeLabel}-${index}`}>
                  <span className="activity-marker" />
                  <span className="activity-entry-content">
                    <strong>{entry.disease}</strong>
                    <small>
                      Entry {String(index + 1).padStart(2, "0")} of {MAX_ENTRIES} - {entry.timeLabel}
                    </small>
                  </span>
                </div>
              ))
            ) : (
              <div className="activity-empty">No entries yet</div>
            )}
          </div>
        </div>

        <div className={`chart-controls ${isComplete ? "reveal-item is-visible" : "hidden"}`} id="chartControls">
          <button className="btn-primary" id="barBtn" onClick={() => setChartType("bar")} type="button">
            Bar Graph
          </button>
          <button className="btn-success" id="pieBtn" onClick={() => setChartType("pie")} type="button">
            Pie Chart
          </button>
          <button
            className={`btn-secondary ${chartType ? "" : "hidden"}`}
            id="backChartBtn"
            onClick={() => setChartType("")}
            type="button"
          >
            Back
          </button>
        </div>
      </section>

      <section className="results-section">
        <div className={`table-container ${chartType ? "reveal-item is-visible" : "hidden"}`} id="tableBox">
          <h3>Live Ratios</h3>
          <table id="ratioTable">
            <thead>
              <tr>
                <th>Disease</th>
                <th>Count</th>
                <th>Ratio</th>
              </tr>
            </thead>
            <tbody>
              {countRows.length ? (
                countRows.map(([disease, count]) => (
                  <tr key={disease}>
                    <td>{disease}</td>
                    <td>{count}</td>
                    <td>{((count / total) * 100).toFixed(1)}%</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3">No data yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className={`chart-container ${chartType ? "reveal-item is-visible" : "hidden"}`} id="chartBox">
          <h3 id="chartTitle">{chartType === "bar" ? "Bar Graph" : "Pie Chart"}</h3>
          {chartType && <SurveyChart chartType={chartType} data={data} labels={labels} />}
        </div>
      </section>

      <ToastStack toasts={toasts} />
    </>
  );
}
