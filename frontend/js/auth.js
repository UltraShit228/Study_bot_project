if (Storage.getToken()) {
    window.location.href = "index.html";
}

const errorDiv = document.getElementById("error-msg");

const loginForm = document.getElementById("login-form");
if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        errorDiv.textContent = "";
        try {
            const data = await apiRequest("/auth/login", "POST", {
                email: document.getElementById("email").value,
                password: document.getElementById("password").value
            });
            Storage.setToken(data.access_token);
            window.location.href = "index.html";
        } catch (err) {
            errorDiv.textContent = err.message;
        }
    });
}

const registerForm = document.getElementById("register-form");
if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        errorDiv.textContent = "";
        try {
            await apiRequest("/auth/register", "POST", {
                username: document.getElementById("username").value,
                email: document.getElementById("email").value,
                password: document.getElementById("password").value
            });
            window.location.href = "login.html";
        } catch (err) {
            errorDiv.textContent = err.message;
        }
    });
}
