import { defineStore } from "pinia";
import { ref } from "vue";
import axiosInstance from "../lib/axios";

export const useUserStore = defineStore("user", () => {
    // --- STATE ---
    const token = ref(null);
    const user = ref(null);

    // --- ACTIONS ---
    const setAuth = (newToken, newUser) => {
        token.value = newToken;
        user.value = newUser;
    };

    const clearAuth = () => {
        token.value = null;
        user.value = null;
    };

    const verifyOtp = async (phone, otp_code) => {
        const response = await axiosInstance.post("/auth/verify-otp", { phone, otp_code });
        const { token: newToken, user: newUser } = response.data;
        setAuth(newToken, newUser);
         // grava o token para o axiosInstance encontrar
        // localStorage.setItem("user_token", newToken);
        return true;
    };

    return {
        token,
        user,
        setAuth,
        clearAuth,
        verifyOtp,
    };
},
{
    persist: {
        enabled: true,
        strategies: [
            {
                key: "user_store",
                storage: localStorage,
            },
        ],
    },
});
