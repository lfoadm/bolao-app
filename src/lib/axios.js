import axios from "axios";
import { useUserStore } from "@/stores/user";

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1/api",
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
});

// Adiciona o token automaticamente em cada requisição
axiosInstance.interceptors.request.use((config) => {
    const userStore = useUserStore();
    const token = userStore.token || localStorage.getItem("user_token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            console.warn("⚠️ Usuário não autenticado!");
        }
        return Promise.reject(error);
    }
);


export default axiosInstance;
