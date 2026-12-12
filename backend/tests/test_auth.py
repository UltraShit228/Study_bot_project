def test_register_user(client):
    response = client.post(
        "/auth/register",
        json={"username": "testuser", "email": "test@example.com", "password": "secretpassword"}
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "test@example.com"
    assert data["username"] == "testuser"
    assert "id" in data

def test_register_duplicate_email(client):
    payload = {"username": "user1", "email": "dup@example.com", "password": "secretpassword"}
    client.post("/auth/register", json=payload)
    
    # Пытаемся зарегистрировать второго пользователя с тем же email
    response = client.post(
        "/auth/register",
        json={"username": "user2", "email": "dup@example.com", "password": "secretpassword"}
    )
    assert response.status_code == 400

def test_login_success_and_fail(client):
    client.post(
        "/auth/register",
        json={"username": "loginuser", "email": "login@example.com", "password": "mypassword"}
    )

    # Успешный вход
    res_ok = client.post("/auth/login", json={"email": "login@example.com", "password": "mypassword"})
    assert res_ok.status_code == 200
    assert "access_token" in res_ok.json()

    # Неверный пароль
    res_fail = client.post("/auth/login", json={"email": "login@example.com", "password": "wrongpassword"})
    assert res_fail.status_code == 401
