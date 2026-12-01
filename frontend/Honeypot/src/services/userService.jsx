
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

const pageLoadedAt = performance.now();

function getSessionId() {
  let id = sessionStorage.getItem("sid");
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem("sid", id);
  }
  return id;
}

export async function sendLoginAttempt(data) {
 console.log(data)
    try {
   const response = await fetch(`${API_URL}/ingest/login`, {
     method: "POST",
     headers: {
       "Content-Type": "application/json",
     },
     body: JSON.stringify(data),
   });

 if (!response.ok) {
      console.error("Server rejected the login attempt:", response.status);
      return { success: false, message: "Invalid username or password" };
    }

    return await response.json();   // {"success": false, "message": "..."}
  } catch (error) {
    console.error("Could not reach the backend:", error);
    return { success: false, message: "Invalid username or password" };
 }
}
