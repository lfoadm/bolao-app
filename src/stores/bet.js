import { defineStore } from "pinia";
import { ref } from "vue";
import axiosInstance from "@/lib/axios";

export const useBetStore = defineStore("bet", () => {
    // ---------------------------------------------------------
    // 🔵 STATE
    // ---------------------------------------------------------
    const pool = ref(null);
    const bets = ref([]);
    const loading = ref(false);
    const error = ref(null);

    // ---------------------------------------------------------
    // 🔵 HELPERS
    // ---------------------------------------------------------
    const setLoading = (value) => (loading.value = value);
    const setError = (message = null) => (error.value = message);


    // ---------------------------------------------------------
    // 🔵 1. Buscar dados do bolão para montar o formulário
    // ---------------------------------------------------------
    const fetchPool = async (poolId) => {
        try {
            setLoading(true);
            setError();

            const { data } = await axiosInstance.get(`/pools/${poolId}`);
            pool.value = data;

            return { success: true, data };
        } catch (err) {
            setError("Não foi possível carregar este bolão.");
            return { success: false };
        } finally {
            setLoading(false);
        }
    };


    // ---------------------------------------------------------
    // 🔵 2. Criar aposta + receber PIX para pagamento
    // ---------------------------------------------------------
    const createBet = async (poolId, form) => {
        try {
            setLoading(true);
            setError();

            const { data } = await axiosInstance.post(`/pools/${poolId}/bets`, {
                bet_team_a: Number(form.home_score),
                bet_team_b: Number(form.away_score),
            });

            // backend precisa retornar: { bet_id, pix_code }
            return {
                success: true,
                bet_id: data.bet_id,
                pix_code: data.pix_code,
            };
        } catch (err) {
            const message =
                err.response?.data?.message ||
                "Erro ao enviar seu palpite.";

            setError(message);

            return { success: false, message };
        } finally {
            setLoading(false);
        }
    };


    // ---------------------------------------------------------
    // 🔵 3. Consultar status de uma aposta (para o modal PIX)
    // ---------------------------------------------------------
    const fetchBetStatus = async (betId) => {
        try {
            const { data } = await axiosInstance.get(`/bets/${betId}`);
            return { success: true, bet: data };
        } catch (err) {
            return { success: false };
        }
    };


    // ---------------------------------------------------------
    // 🔵 4. Listar apostas do usuário
    // ---------------------------------------------------------
    const fetchMyBets = async () => {
        try {
            setLoading(true);
            setError();

            const { data } = await axiosInstance.get("/my-bets");
            bets.value = data.data;

            return { success: true };
        } catch (err) {
            setError("Erro ao carregar seus palpites.");
            return { success: false };
        } finally {
            setLoading(false);
        }
    };


    // ---------------------------------------------------------
    // FINAL EXPORT
    // ---------------------------------------------------------
    return {
        // state
        pool,
        bets,
        loading,
        error,

        // actions
        fetchPool,
        createBet,
        fetchBetStatus,
        fetchMyBets,
    };
});
