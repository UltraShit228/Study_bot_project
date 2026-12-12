const API_URL = "http://127.0.0.1:8000";

async function apiRequest(endpoint, method = "GET", body = null) {
    const headers = { "Content-Type": "application/json" };
    const token = Storage.getToken();

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const config = { method, headers };
    if (body) {
        config.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_URL}${endpoint}`, config);

    if (response.status === 401 && !endpoint.startsWith("/auth/")) {
        Storage.removeToken();
        window.location.href = "login.html";
        return;
    }

    if (response.status === 204) return null;

    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.detail || "Ошибка запроса к серверу");
    }
    return data;
}
