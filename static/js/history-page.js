// history-page.js
// Only used by history.html. Fetches saved sessions and builds table rows.

async function loadHistory() {
  const sessions = await fetchSessionHistory();
  const tableBody = document.getElementById("historyBody");
  tableBody.innerHTML = "";

  if (sessions.length === 0) {
    tableBody.innerHTML = "<tr><td colspan='6'>No sessions saved yet.</td></tr>";
    return;
  }

  sessions.forEach((session) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${new Date(session.created_at).toLocaleString()}</td>
      <td>${session.exercise}</td>
      <td>${session.total_reps}</td>
      <td>${session.depth_errors}</td>
      <td>${session.valgus_errors}</td>
      <td>${session.duration_seconds}</td>
    `;
    tableBody.appendChild(row);
  });
}

loadHistory();
