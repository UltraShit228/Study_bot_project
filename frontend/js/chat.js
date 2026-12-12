if (!Storage.getToken()) {
    window.location.href = "login.html";
}

let currentSessionId = null;

const sessionsList = document.getElementById("sessions-list");
const messagesBox = document.getElementById("messages-box");
const messageForm = document.getElementById("message-form");
const messageInput = document.getElementById("message-input");

function appendMessage(sender, text) {
    const hint = messagesBox.querySelector(".empty-hint");
    if (hint) hint.remove();

    const div = document.createElement("div");
    div.className = `message ${sender}`;
    div.textContent = text;
    messagesBox.appendChild(div);
    messagesBox.scrollTop = messagesBox.scrollHeight;
}

async function loadSessions() {
    const sessions = await apiRequest("/chat/sessions");
    sessionsList.innerHTML = "";

    sessions.forEach((session) => {
        const item = document.createElement("div");
        item.className = `session-item ${session.id === currentSessionId ? "active" : ""}`;
        item.innerHTML = `
            <span>Диалог #${session.id}</span>
            <button class="delete-btn" title="Удалить">✕</button>
        `;

        item.addEventListener("click", (e) => {
            if (e.target.classList.contains("delete-btn")) return;
            selectSession(session.id);
        });

        item.querySelector(".delete-btn").addEventListener("click", async () => {
            await apiRequest(`/chat/session/${session.id}`, "DELETE");
            if (currentSessionId === session.id) {
                currentSessionId = null;
                messagesBox.innerHTML = '<div class="empty-hint">Диалог удалён</div>';
            }
            loadSessions();
        });

        sessionsList.appendChild(item);
    });
}

async function selectSession(sessionId) {
    currentSessionId = sessionId;
    await loadSessions();

    const history = await apiRequest(`/chat/history/${sessionId}`);
    messagesBox.innerHTML = "";
    if (history.length === 0) {
        messagesBox.innerHTML = '<div class="empty-hint">Напишите первое сообщение!</div>';
    } else {
        history.forEach((msg) => appendMessage(msg.sender, msg.content));
    }
}

document.getElementById("new-chat-btn").addEventListener("click", async () => {
    const newSession = await apiRequest("/chat/session", "POST");
    await selectSession(newSession.id);
});

messageForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = messageInput.value.trim();
    if (!text) return;

    if (!currentSessionId) {
        const newSession = await apiRequest("/chat/session", "POST");
        currentSessionId = newSession.id;
        await loadSessions();
    }

    messageInput.value = "";
    appendMessage("user", text);

    try {
        const botMsg = await apiRequest("/chat/message", "POST", {
            session_id: currentSessionId,
            text: text
        });
        appendMessage("bot", botMsg.content);
    } catch (err) {
        appendMessage("bot", `Ошибка: ${err.message}`);
    }
});

document.getElementById("logout-btn").addEventListener("click", () => {
    Storage.removeToken();
    window.location.href = "login.html";
});

loadSessions();
