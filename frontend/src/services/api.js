const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!response.ok) {
    let detail = "Erro inesperado";
    try {
      const body = await response.json();
      detail = Array.isArray(body.detail)
        ? body.detail.map((e) => e.msg).join("; ")
        : (body.detail ?? detail);
    } catch {
      /* keep default */
    }
    throw new Error(detail);
  }
  if (response.status === 204) return null;
  return response.json();
}
