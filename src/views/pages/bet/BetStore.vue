<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useBetStore } from "@/stores/bet";
import { storeToRefs } from "pinia";
import axiosInstance from "@/lib/axios";

// ROUTER + STORE
const route = useRoute();
const router = useRouter();
const betStore = useBetStore();
const { pool, loading, error } = storeToRefs(betStore);

// FORM
const form = ref({
    home_score: "",
    away_score: "",
});

// UI STATES
const isSubmitting = ref(false);
const showPixModal = ref(false);
const pixCode = ref("");

// VERIFICAÇÃO DO PAGAMENTO
const checkingPayment = ref(false);
let paymentInterval = null;

// 🔥 BUSCAR BOLÃO (agora com dados do GAME)
onMounted(() => {
    betStore.fetchPool(route.params.id);
});

// 🔥 LIMPAR INTERVALO AO SAIR DA PÁGINA
onBeforeUnmount(() => {
    if (paymentInterval) clearInterval(paymentInterval);
});

// 🔥 MONITORAR PAGAMENTO PIX
const startCheckingPayment = (betId) => {
    checkingPayment.value = true;

    paymentInterval = setInterval(async () => {
        try {
            const { data } = await axiosInstance.get(`/bets/${betId}`);

            if (data.status === "paid") {
                clearInterval(paymentInterval);
                checkingPayment.value = false;
                showPixModal.value = false;

                router.push("/meus-palpites");
            }
        } catch (err) {
            console.log("Erro ao consultar pagamento", err);
        }
    }, 4000);
};

// 🔥 Enviar aposta
const submit = async () => {
    if (isSubmitting.value) return;
    isSubmitting.value = true;

    const result = await betStore.createBet(route.params.id, form.value);

    if (result.success) {
        pixCode.value = result.pix_code;
        showPixModal.value = true;
        startCheckingPayment(result.bet_id);
    } else {
        alert("Erro ao criar aposta.");
    }

    isSubmitting.value = false;
};

const copyPix = () => navigator.clipboard.writeText(pixCode.value);

// 🔥 Data formatada do jogo
const formatDate = (isoDate) => {
    if (!isoDate) return "—";
    return new Date(isoDate).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};
</script>

<template>
    <div class="min-h-screen bg-gradient-to-b from-gray-900 via-gray-850 to-gray-900 text-white p-4 md:p-6">

        <!-- CARD PRINCIPAL -->
        <div class="max-w-xl mx-auto mt-6 md:mt-10 bg-gray-800/70 rounded-2xl shadow-2xl border border-gray-700 p-5 md:p-8 backdrop-blur-sm">

            <!-- TÍTULO -->
            <h1 class="text-xl md:text-2xl font-extrabold text-emerald-400 mb-4 text-center md:text-left">
                📝 Fazer Palpite
            </h1>

            <div v-if="loading" class="text-gray-400 text-center py-4">Carregando...</div>
            <div v-if="error" class="text-red-400 text-center py-4">{{ error }}</div>

            <!-- CONTEÚDO DO BOLÃO -->
            <div v-if="pool">
                <h2 class="text-lg md:text-xl font-bold text-center md:text-left">
                    {{ pool.title }}
                </h2>

                <div class="mt-3 space-y-1 text-sm md:text-base text-gray-300 text-center">
                    <p>
                        🏆 Prêmio atualizado:
                        <span class="text-yellow-400 font-bold">
                            {{ pool.current_prize.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) }}
                        </span>
                    </p>

                    <p>
                        💵 Valor cota:
                        <span class="text-emerald-400 font-bold">R$ {{ pool.entry_value }}</span>
                    </p>

                    <p>
                        🕒 Horário do jogo:
                        <span class="font-medium">{{ formatDate(pool.game.match_datetime) }}</span>
                    </p>

                    <p>
                        Criador:
                        <span class="font-medium">{{ pool.seller.store_name }}</span>
                    </p>
                </div>

                <!-- <pre>
                    {{ pool }}
                </pre> -->

                <!-- 🎯 FORM DE PALPITE -->
                <form class="mt-6 space-y-6" @submit.prevent="submit">

                    <!-- TIMES + INPUTS -->
                    <div
                        class="flex flex-col items-center text-center gap-3
                            md:flex-row md:items-center md:justify-between md:gap-4">

                        <!-- TIME A -->
                        <span class="text-base md:text-lg font-bold w-full md:w-1/3 truncate">
                            {{ pool.game.team_a }}
                        </span>

                        <!-- INPUT TIME A -->
                        <input
                            v-model="form.home_score"
                            type="number"
                            min="0"
                            required
                            class="w-20 md:w-16 text-center bg-gray-900 border border-gray-700
                                rounded-xl py-2 text-lg md:text-lg shadow-inner
                                focus:ring-2 focus:ring-emerald-500 outline-none"
                        />

                        <!-- X -->
                        <span class="text-lg md:text-xl font-bold text-gray-300">
                            X
                        </span>

                        <!-- INPUT TIME B -->
                        <input
                            v-model="form.away_score"
                            type="number"
                            min="0"
                            required
                            class="w-20 md:w-16 text-center bg-gray-900 border border-gray-700
                                rounded-xl py-2 text-lg md:text-lg shadow-inner
                                focus:ring-2 focus:ring-emerald-500 outline-none"
                        />

                        <!-- TIME B -->
                        <span class="text-base md:text-lg font-bold w-full md:w-1/3 truncate">
                            {{ pool.game.team_b }}
                        </span>

                    </div>

                    <!-- BOTÃO -->
                    <button
                        type="submit"
                        :disabled="isSubmitting"
                        class="w-full bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98]
                            transition-all p-3 md:p-4 rounded-xl font-bold disabled:opacity-50
                            text-sm md:text-base shadow-lg"
                    >
                        <span v-if="!isSubmitting">
                            Confirmar Palpite — R$ {{ pool.entry_value }}
                        </span>

                        <span v-else class="flex items-center justify-center gap-2">
                            <svg class="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                <circle class="opacity-25" cx="12" cy="12" r="10"
                                        stroke="currentColor" stroke-width="4"/>
                                <path class="opacity-75" fill="currentColor"
                                d="M4 12a8 8 0 018-8v4l3-3-3-3v4A12 12 0 004 24h4z"/>
                            </svg>
                            Processando...
                        </span>
                    </button>
                </form>

            </div>
        </div>

        <!-- 🔥 MODAL PIX -->
        <div v-if="showPixModal"
            class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">

            <div class="bg-gray-900 border border-gray-700 rounded-2xl p-5 md:p-6 w-full max-w-lg shadow-2xl">

                <h2 class="text-lg md:text-xl font-bold text-emerald-400 text-center">
                    💸 Pagamento via PIX
                </h2>

                <p class="text-center text-gray-300 mt-2 text-sm md:text-base">
                    Copie o código abaixo:
                </p>

                <textarea
                    class="w-full mt-4 bg-gray-800 text-gray-200 p-4 rounded-xl border border-gray-700 text-xs md:text-sm leading-relaxed"
                    rows="4"
                    readonly
                >
                    {{ pixCode }}
                </textarea>

                <button
                    @click="copyPix"
                    class="w-full mt-3 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] transition-all p-3 rounded-xl font-bold shadow-md text-sm md:text-base"
                >
                    Copiar código PIX
                </button>

                <button
                    @click="showPixModal = false"
                    class="w-full mt-2 bg-gray-700 hover:bg-gray-600 active:scale-[0.98] transition-all p-3 rounded-xl font-bold text-sm md:text-base"
                >
                    Fechar
                </button>
            </div>
        </div>
    </div>
</template>
