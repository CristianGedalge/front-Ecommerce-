export const BACKEND_BASE = import.meta.env.VITE_API_URL;

export const getBitacoraLogs = async (password: string) => {
  const response = await fetch(
    `${BACKEND_BASE}/api/v1/bitacora?password=${encodeURIComponent(password)}`,
    { method: "GET" }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`Error ${response.status}: ${errorData.message || response.statusText}`);
  }

  return response.json();
};
