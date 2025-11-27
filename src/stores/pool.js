// src/stores/pool.js
import { defineStore } from "pinia";
import { ref } from "vue";
import axiosInstance from "@/lib/axios";
import { useUserStore } from "./user";

export const usePoolStore = defineStore("pool", () => {
  // ------------------------------------
  // STATE
  // ------------------------------------
  const pools = ref([]);
  const pool = ref(null);

  const loading = ref(false);
  const errors = ref({});
  const successMessage = ref("");

  const poolData = ref({
    game_id: "",
    commission: 10,
    entry_value: "",
    rules: "",
  });

  // ------------------------------------
  // HELPERS
  // ------------------------------------
  const getToken = () => {
    const userStore = useUserStore();
    return userStore.token || localStorage.getItem("token");
  };

  const resetPoolData = () => {
    poolData.value = {
      game_id: "",
      commission: 10,
      entry_value: "",
      rules: "",
    };
  };

  const handleError = (error, fallbackMessage) => {
    console.error("POOL STORE ERROR:", error);

    errors.value =
      error.response?.data?.errors ||
      {};

    return {
      success: false,
      message:
        error.response?.data?.message ||
        fallbackMessage ||
        "Erro inesperado.",
      errors: errors.value,
    };
  };

  // ------------------------------------
  // VALIDATION
  // ------------------------------------
  const validatePoolData = () => {
    errors.value = {};
    const data = poolData.value;

    if (!data.game_id) errors.value.game_id = "Selecione um jogo.";

    if (isNaN(data.entry_value) || Number(data.entry_value) <= 0)
      errors.value.entry_value = "O valor da cota deve ser maior que zero.";

    if (
      isNaN(data.commission) ||
      data.commission < 0 ||
      data.commission > 30
    ) {
      errors.value.commission =
        "A comissão deve estar entre 0% e 30% (limite da plataforma).";
    }

    return Object.keys(errors.value).length === 0;
  };

  // ------------------------------------
  // ACTIONS
  // ------------------------------------

  /** ✅ Criar bolão */
  const createPool = async (formData = null) => {
    if (formData) poolData.value = { ...poolData.value, ...formData };

    if (!validatePoolData()) {
      return {
        success: false,
        message: "Dados inválidos.",
        errors: errors.value,
      };
    }

    loading.value = true;
    successMessage.value = "";

    try {
      const token = getToken();

      const { data } = await axiosInstance.post("/pools", poolData.value, {
        headers: { Authorization: `Bearer ${token}` },
      });

      successMessage.value = data.message || "Bolão criado com sucesso!";
      resetPoolData();

      return {
        success: true,
        pool: data.pool,
        message: successMessage.value,
      };
    } catch (error) {
      return handleError(error, "Erro ao criar bolão.");
    } finally {
      loading.value = false;
    }
  };

  /** ✅ Listar bolões */
  const fetchPools = async () => {
    loading.value = true;

    try {
      const token = getToken();

      const { data } = await axiosInstance.get("/pools", {
        headers: { Authorization: `Bearer ${token}` },
      });

      pools.value = Array.isArray(data.data) ? data.data : [];

      return {
        success: true,
        data: pools.value,
      };
    } catch (error) {
      return handleError(error, "Erro ao carregar bolões.");
    } finally {
      loading.value = false;
    }
  };

  /** ✅ Buscar um bolão específico */
  const getPool = async (id) => {
    loading.value = true;
    pool.value = null;
    errors.value = {};

    try {
      const token = getToken();

      const { data } = await axiosInstance.get(`/pools/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      pool.value = data.data?.pool || data.pool || data;

      return {
        success: true,
        data: pool.value,
      };
    } catch (error) {
      return handleError(error, "Erro ao carregar informações do bolão.");
    } finally {
      loading.value = false;
    }
  };

  /** ✅ Excluir bolão */
  const deletePool = async (id) => {
    loading.value = true;

    try {
      const token = getToken();

      await axiosInstance.delete(`/pools/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      pools.value = pools.value.filter((p) => p.id !== id);

      return {
        success: true,
        message: "Bolão excluído com sucesso!",
      };
    } catch (error) {
      return handleError(error, "Erro ao excluir bolão.");
    } finally {
      loading.value = false;
    }
  };

  // ------------------------------------
  // EXPORT
  // ------------------------------------
  return {
    // state
    pools,
    pool,
    poolData,
    loading,
    errors,
    successMessage,

    // actions
    createPool,
    fetchPools,
    getPool,
    deletePool,

    // helpers
    resetPoolData,
    validatePoolData,
  };
});
