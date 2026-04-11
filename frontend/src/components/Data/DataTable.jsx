import React, { useState } from "react";

const PAGE_SIZE = 50;

export default function DataTable({ data }) {
  const [page, setPage] = useState(0);

  if (!data || !data.length)
    return <div className="text-muted">No data to display.</div>;

  const cols = Object.keys(data[0]);
  const totalPages = Math.ceil(data.length / PAGE_SIZE);
  const pageData = data.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <div>
      {/* FIX: Added pagination so large datasets don't freeze the browser */}
      <div style={{ overflowX: "auto" }}>
        <table
          style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}
        >
          <thead>
            <tr style={{ background: "var(--bs-light, #f8f9fa)" }}>
              {cols.map((c) => (
                <th
                  key={c}
                  style={{
                    padding: "8px 10px",
                    textAlign: "left",
                    borderBottom: "1px solid #dee2e6",
                    whiteSpace: "nowrap",
                  }}
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.map((r, i) => (
              <tr key={i} style={{ borderBottom: "1px solid #f0f0f0" }}>
                {cols.map((c) => (
                  <td
                    key={c}
                    style={{
                      padding: "6px 10px",
                      maxWidth: 200,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {r[c]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div
          style={{
            display: "flex",
            gap: 8,
            alignItems: "center",
            marginTop: 10,
            fontSize: 13,
          }}
        >
          <button
            className="btn btn-sm btn-outline-secondary"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
          >
            ← Prev
          </button>
          <span style={{ color: "var(--bs-secondary-color, #6c757d)" }}>
            Page {page + 1} of {totalPages} ({data.length} rows)
          </span>
          <button
            className="btn btn-sm btn-outline-secondary"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page === totalPages - 1}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
