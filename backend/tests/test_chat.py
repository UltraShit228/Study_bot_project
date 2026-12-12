def get_auth_headers(client, username="chatuser", email="chat@example.com"):
    client.post("/auth/register", json={"username": username, "email": email, "password": "password123"})
    res = client.post("/auth/login", json={"email": email, "password": "password123"})
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

def test_chat_full_flow(client):
    headers = get_auth_headers(client)

    # 1. Создаем диалог
    res_session = client.post("/chat/session", headers=headers)
    assert res_session.status_code == 201
    session_id = res_session.json()["id"]

    # 2. Проверяем, что диалог появился в списке сессий
    res_list = client.get("/chat/sessions", headers=headers)
    assert res_list.status_code == 200
    assert len(res_list.json()) == 1

    # 3. Отправляем сообщение
    res_msg = client.post(
        "/chat/message",
        json={"session_id": session_id, "text": "Привет, бот!"},
        headers=headers
    )
    assert res_msg.status_code == 200
    assert res_msg.json()["sender"] == "bot"

    # 4. Проверяем историю (должно быть 2 сообщения: от юзера и от бота)
    res_hist = client.get(f"/chat/history/{session_id}", headers=headers)
    assert res_hist.status_code == 200
    messages = res_hist.json()
    assert len(messages) == 2
    assert messages[0]["sender"] == "user"
    assert messages[1]["sender"] == "bot"

    # 5. Удаляем диалог
    res_del = client.delete(f"/chat/session/{session_id}", headers=headers)
    assert res_del.status_code == 204

    # Проверяем, что список сессий снова пуст
    assert len(client.get("/chat/sessions", headers=headers).json()) == 0

def test_access_another_user_session_forbidden(client):
    user1_headers = get_auth_headers(client, "user1", "u1@example.com")
    user2_headers = get_auth_headers(client, "user2", "u2@example.com")

    # Первый пользователь создает чат
    session_id = client.post("/chat/session", headers=user1_headers).json()["id"]

    # Второй пользователь пытается прочитать историю или удалить чужой чат
    res_hist = client.get(f"/chat/history/{session_id}", headers=user2_headers)
    assert res_hist.status_code == 404

    res_del = client.delete(f"/chat/session/{session_id}", headers=user2_headers)
    assert res_del.status_code == 404
