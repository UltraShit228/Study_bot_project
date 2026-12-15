def generate_response(message: str) -> str:
    text = message.lower()

    bot_answer = ""

    if any(word in text for word in ["привет", "здравствуй"]):
        bot_answer += "Привет! Я - бот помощник, который даст тебе ответ на интересующий вопрос по программированию"

    if "python" in text:
        bot_answer += "\nPython — это интерпретируемый язык программирования."

    if "java" in text:
        bot_answer += "\nJava — это компилируемый язык программирования."

    if "html" in text:
        bot_answer += "\nHTML используется для создания структуры веб-страниц."

    if "экзамен" in text:
        bot_answer += "\nЧтобы подготовиться к экзамену, составьте план подготовки."

    if bot_answer == "":
        return "К сожалению, я не знаю ответа на этот вопрос."
    else:
        return bot_answer