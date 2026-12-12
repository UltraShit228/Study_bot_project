def generate_response(message: str) -> str:
    text = message.lower()

    if any(word in text for word in ["привет", "здравствуй"]):
        return "Привет! Чем могу помочь?"

    if "python" in text:
        return "Python — язык программирования."

    if "html" in text:
        return "HTML используется для создания структуры веб-страниц."

    if "экзамен" in text:
        return "Составь план подготовки и раздели материал на небольшие части."

    return "К сожалению, я не знаю ответа на этот вопрос."