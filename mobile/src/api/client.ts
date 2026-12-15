import { API_BASE_URL } from "../constants/config";
import { getItem } from "../utils/storage";

async function parseBody(response: Response) {
  try {
    return await response.json();
  } catch {
    return null; // server sent non-JSON (e.g. a Render 502 page)
  }
}

export async function apiPost(
  endpoint: string,
  data: object,
  { auth = false } = {}
) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (auth) {
    const token = await getItem("access_token");
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "POST",
    headers,
    body: JSON.stringify(data),
  });
  const result = await parseBody(response);
  if (!response.ok) throw { status: response.status, data: result };
  return result;
}

export async function apiGet(endpoint: string) {
  const token = await getItem("access_token");
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const result = await parseBody(response);
  if (!response.ok) throw { status: response.status, data: result };
  return result;
}