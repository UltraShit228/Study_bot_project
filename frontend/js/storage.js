const Storage = {
    getToken() {
        return localStorage.getItem("studybot_token");
    },
    setToken(token) {
        localStorage.setItem("studybot_token", token);
    },
    removeToken() {
        localStorage.removeItem("studybot_token");
    }
};
