
if (!Storage.getToken()) {
    window.location.href = "login.html";
}

const ACTIVE_SESSION_KEY = "studybot_active_session";

let currentSessionId = sessionStorage.getItem(ACTIVE_SESSION_KEY);

if (currentSessionId !== null) {
    currentSessionId = Number(currentSessionId);
}

const sessionsList = document.getElementById("sessions-list");
const messagesBox = document.getElementById("messages-box");
const messageForm = document.getElementById("message-form");
const messageInput = document.getElementById("message-input");
const sendButton = messageForm.querySelector('button[type="submit"]');

function saveCurrentSession() {
    if (currentSessionId !== null) {
        sessionStorage.setItem(
            ACTIVE_SESSION_KEY,
            String(currentSessionId)
        );
    } else {
        sessionStorage.removeItem(ACTIVE_SESSION_KEY);
    }
}

function showHint(text) {
    messagesBox.replaceChildren();

    const hint = document.createElement("div");
    hint.className = "empty-hint";
    hint.textContent = text;

    messagesBox.appendChild(hint);
}

function appendMessage(sender, text) {
    const hint = messagesBox.querySelector(".empty-hint");

    if (hint) {
        hint.remove();
    }

    const div = document.createElement("div");
    div.className = `message ${sender}`;
    div.textContent = text;

    messagesBox.appendChild(div);
    messagesBox.scrollTop = messagesBox.scrollHeight;
}

async function loadSessions() {
    const sessions = await apiRequest("/chat/sessions");

    sessionsList.replaceChildren();

    // Проверяем, существует ли выбранный диалог.
    const activeSessionExists = sessions.some(
        session => Number(session.id) === Number(currentSessionId)
    );

    if (!activeSessionExists) {
        currentSessionId = null;
        saveCurrentSession();
    }

    sessions.forEach((session) => {
        const item = document.createElement("div");

        item.className =
            `session-item ${
                Number(session.id) === Number(currentSessionId)
                    ? "active"
                    : ""
            }`;

        const title = document.createElement("span");
        title.textContent = `Диалог #${session.id}`;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";
        deleteButton.textContent = "✕";
        deleteButton.title = "Удалить";

        item.append(title, deleteButton);

        item.addEventListener("click", () => {
            selectSession(session.id).catch(error => {
                alert(error.message);
            });
        });

        deleteButton.addEventListener("click", async (event) => {
            event.stopPropagation();

            try {
                await apiRequest(
                    `/chat/session/${session.id}`,
                    "DELETE"
                );

                if (Number(currentSessionId) === Number(session.id)) {
                    currentSessionId = null;
                    saveCurrentSession();
                    showHint("Диалог удалён.");
                }

                await loadSessions();

            } catch (error) {
                alert(error.message);
            }
        });

        sessionsList.appendChild(item);
    });
}

async function selectSession(sessionId) {
    currentSessionId = Number(sessionId);
    saveCurrentSession();

    await loadSessions();

    const history = await apiRequest(
        `/chat/history/${currentSessionId}`
    );

    messagesBox.replaceChildren();

    if (history.length === 0) {
        showHint("Напишите первое сообщение!");
    } else {
        history.forEach(msg => {
            appendMessage(msg.sender, msg.content);
        });
    }
}

// Создание нового диалога
document.getElementById("new-chat-btn").addEventListener(
    "click",
    async () => {
        try {
            const newSession = await apiRequest(
                "/chat/session",
                "POST"
            );

            await selectSession(newSession.id);

        } catch (error) {
            alert(error.message);
        }
    }
);

// Отправка сообщения
messageForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const text = messageInput.value.trim();

    if (!text || sendButton.disabled) {
        return;
    }

    sendButton.disabled = true;
    messageInput.disabled = true;

    try {
        // Если диалог не выбран, создаём новый.
        if (currentSessionId === null) {
            const newSession = await apiRequest(
                "/chat/session",
                "POST"
            );

            currentSessionId = Number(newSession.id);
            saveCurrentSession();

            await loadSessions();
        }

        // Сохраняем ID перед отправкой сообщения.
        const sessionIdForMessage = currentSessionId;
        saveCurrentSession();

        messageInput.value = "";
        appendMessage("user", text);

        const botMsg = await apiRequest(
            "/chat/message",
            "POST",
            {
                session_id: sessionIdForMessage,
                text: text
            }
        );

        appendMessage("bot", botMsg.content);

        // Проверяем, что текущий диалог не изменился.
        if (currentSessionId === sessionIdForMessage) {
            saveCurrentSession();
        }

    } catch (error) {
        appendMessage(
            "bot",
            `Не удалось отправить сообщение: ${error.message}`
        );
    } finally {
        sendButton.disabled = false;
        messageInput.disabled = false;
        messageInput.focus();
    }
});

// Выход из аккаунта
document.getElementById("logout-btn").addEventListener("click", () => {
    sessionStorage.removeItem(ACTIVE_SESSION_KEY);
    Storage.removeToken();
    window.location.href = "login.html";
});

// Первоначальная загрузка и восстановление открытого диалога
async function initializeChat() {
    await loadSessions();

    if (currentSessionId !== null) {
        await selectSession(currentSessionId);
    }
}

initializeChat().catch(error => {
    showHint(`Не удалось загрузить диалоги: ${error.message}`);
});
