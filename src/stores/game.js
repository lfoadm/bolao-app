import { defineStore } from "pinia";
import { ref } from "vue";
import axiosInstance from "../lib/axios";

export const useGameStore = defineStore("game", () => {

    // --- STATE ---
    const games = ref([]);      // jogos criados manualmente
    const allGames = ref([]);   // lista geral (admin/painel)
    const loading = ref(false);
    const error = ref(null);


    // --- ACTIONS ---

    /** Criar vários jogos */
    const createGames = async (gamesArray) => {
        loading.value = true;
        error.value = null;

        try {
            const response = await axiosInstance.post("/games", gamesArray);
            games.value = response.data.data;
            return response.data.data;
        } catch (err) {
            error.value = err.response?.data?.message || "Erro ao criar jogos";
            throw err;
        } finally {
            loading.value = false;
        }
    };


    /** Buscar lista simples de jogos */
    const fetchGames = async () => {
        loading.value = true;
        error.value = null;

        try {
            const response = await axiosInstance.get("/games");
            games.value = response.data.data;
            return games.value;
        } catch (err) {
            error.value = err.response?.data?.message || "Erro ao carregar jogos";
        } finally {
            loading.value = false;
        }
    };


    /** Buscar lista completa com pools_count + status */
    const fetchAllGames = async () => {
        loading.value = true;
        error.value = null;

        try {
            const response = await axiosInstance.get("/get-games");
            allGames.value = response.data;
            return allGames.value;
        } catch (err) {
            error.value = err.response?.data?.message || "Erro ao carregar jogos";
        } finally {
            loading.value = false;
        }
    };

    async function finalizeGame(id, payload) {
        const { data } = await axiosInstance.post(`/games/${id}/finalize`, payload);
        return data;
    }

    async function getGame(id) {
        const { data } = await axiosInstance.get(`/games/${id}`);
        return data;
    }


    // --- EXPORTAR ---
    return {
        games,
        allGames,
        loading,
        error,
        createGames,
        fetchGames,
        fetchAllGames,
        finalizeGame,
        getGame,
    };
});
