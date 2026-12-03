import { collectClientInfo, getSessionId } from "./collector";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export async function sendLoginAttempt({ username, password, trap }) {
  try {
    const response = await fetch(`${API_URL}/ingest/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username,
        password,
        session_id: getSessionId(),
        client: collectClientInfo(trap),
      }),
    });
    if (!response.ok) {
      console.error("Server rejected the login attempt:", response.status);
      return { success: false, message: "Invalid username or password" };
    }
    return await response.json();
  } catch (error) {
    console.error("Could not reach the backend:", error);
    return { success: false, message: "Invalid username or password" };
  }
}