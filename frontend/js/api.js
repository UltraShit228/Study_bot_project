const API_URL = "http://127.0.0.1:8000";

async function apiRequest(endpoint, method = "GET", body = null) {
    const headers = {};
    const token = Storage.getToken();

    if (body !== null) {
        headers["Content-Type"] = "application/json";
    }
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const config = { method, headers };
    if (body !== null) {
        config.body = JSON.stringify(body);
    }

    let response;
    try {
        response = await fetch(`${API_URL}${endpoint}`, config);
    } catch (error) {
        throw new Error("Не удалось связаться с сервером. Проверьте, запущен ли backend.");
    }

    if (response.status === 401 && !endpoint.startsWith("/auth/")) {
        Storage.removeToken();
        window.location.href = "login.html";
        throw new Error("Сессия авторизации истекла. Войдите снова.");
    }

    if (response.status === 204) return null;

    const responseText = await response.text();
    let data = {};
    if (responseText) {
        try {
            data = JSON.parse(responseText);
        } catch {
            data = { detail: responseText };
        }
    }

    if (!response.ok) {
        const detail = data.detail;
        const message = Array.isArray(detail)
            ? detail.map((item) => item.msg || "Некорректные данные").join("; ")
            : (detail || "Ошибка запроса к серверу");
        throw new Error(message);
    }

    return data;
}
