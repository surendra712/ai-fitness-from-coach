// api-client.js
// Every fetch() call to our own Flask backend lives here.

async function saveSessionToServer(sessionSummary) {
  try {
    const response = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sessionSummary),
    });
    if (!response.ok) {
      console.error("Failed to save session:", await response.text());
    }
  } catch (error) {
    console.error("Network error while saving session:", error);
  }
}

async function fetchSessionHistory() {
  try {
    const response = await fetch("/api/sessions");
    if (!response.ok) {
      console.error("Failed to fetch session history");
      return [];
    }
    return await response.json();
  } catch (error) {
    console.error("Network error while fetching history:", error);
    return [];
  }
}
