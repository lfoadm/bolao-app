<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import { usePoolStore } from "@/stores/pool";

import {
    ArrowLeft,
    Trophy,
    Users,
    DollarSign,
    Percent,
    CheckCircle2,
    XCircle,
    Loader,
    Medal
} from "lucide-vue-next";

const route = useRoute();
const router = useRouter();

const poolStore = usePoolStore();
const { pool, loading } = storeToRefs(poolStore);

const message = ref({ type: "", text: "" });

// 🔄 Buscar pool
const fetchPool = async () => {
    const result = await poolStore.getPool(route.params.id);

    if (!result.success) {
        message.value = { type: "error", text: result.message };
    }
};

/* ---------------------------------------
    💰 Cálculos
--------------------------------------- */
const totalArrecadado = () => {
    const bets = pool.value?.bets?.length ?? 0;
    const entry = Number(pool.value?.entry_value ?? 0);
    return bets * entry;
};

const premioTotal = () => {
    return Number(pool.value?.current_prize ?? totalArrecadado());
};

const comissaoSeller = () => {
    const perc = Number(pool.value?.commission ?? 0);
    return ((totalArrecadado() * perc) / 100).toFixed(2);
};

const taxaPlataforma = () => {
    const perc = Number(pool.value?.platform_fee ?? 0);
    return ((totalArrecadado() * perc) / 100).toFixed(2);
};

const ganhadores = () => {
    return pool.value?.bets?.filter(b => b.is_winner) ?? [];
};

/* ---------------------------------------
    ✅ Ação: Solicitar Comissão
--------------------------------------- */
const solicitarComissao = () => {
    alert("✅ Comissão solicitada à plataforma! (mock)");
};

const voltar = () => router.push("/lista/boloes");

onMounted(fetchPool);
</script>

<template>
    <div class="max-w-5xl mx-auto p-6 bg-gray-950/60 rounded-2xl shadow-lg border border-gray-800">

        <!-- Título -->
        <div class="flex items-center gap-3 mb-6">
            <button @click="voltar"
                class="text-gray-400 hover:text-gray-200 transition p-2 rounded-full hover:bg-gray-800">
                <ArrowLeft :size="22" />
            </button>

            <h2 class="text-2xl font-bold text-emerald-500 flex items-center gap-2">
                <Trophy :size="26" /> {{ pool?.title }}
            </h2>
        </div>

        <!-- Loader -->
        <div v-if="loading" class="flex justify-center items-center h-40">
            <Loader :size="32" class="animate-spin text-emerald-500" />
            <span class="ml-3 text-gray-400">Carregando bolão...</span>
        </div>

        <!-- Conteúdo -->
        <div v-else-if="pool">

            <!-- Partida -->
            <div class="bg-gray-900/40 border border-gray-800 p-5 rounded-xl mb-6">
                <div class="text-lg font-semibold text-white">
                    {{ pool.game.team_a }} vs {{ pool.game.team_b }}
                </div>

                <div v-if="pool.game.is_finished" class="text-emerald-400 mt-1">
                    Placar Final:
                    <span class="font-bold">{{ pool.game.final_score_a }}</span>
                    x
                    <span class="font-bold">{{ pool.game.final_score_b }}</span>
                </div>
            </div>

            <!-- Resumo Financeiro -->
            <div class="grid sm:grid-cols-2 gap-4 mb-6">

                <div class="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                    <div class="text-gray-400 text-sm">Total Arrecadado</div>
                    <div class="text-xl font-bold text-yellow-400">
                        R$ {{ totalArrecadado().toFixed(2).replace(".", ",") }}
                    </div>
                </div>

                <div class="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                    <div class="text-gray-400 text-sm">Prêmio Total</div>
                    <div class="text-xl font-bold text-emerald-400">
                        R$ {{ premioTotal().toFixed(2).replace(".", ",") }}
                    </div>
                </div>

                <div class="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                    <div class="text-gray-400 text-sm">Comissão Seller</div>
                    <div class="text-xl font-bold text-blue-400">
                        R$ {{ comissaoSeller().replace(".", ",") }}
                    </div>
                </div>

                <div class="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
                    <div class="text-gray-400 text-sm">Taxa Plataforma</div>
                    <div class="text-xl font-bold text-red-400">
                        R$ {{ taxaPlataforma().replace(".", ",") }}
                    </div>
                </div>

            </div>

            <!-- Ganhadores -->
            <h3 class="text-xl font-bold text-emerald-400 mb-3 flex items-center gap-2">
                <Medal :size="22" /> Ganhadores
            </h3>

            <div v-if="ganhadores().length" class="space-y-3 mb-6">
                <div v-for="bet in ganhadores()" :key="bet.id"
                    class="bg-gray-900/40 border border-gray-800 rounded-xl p-4 flex justify-between">
                    <span class="text-gray-200">{{ bet.user.name }}</span>
                    <span class="text-emerald-400 font-bold">
                        R$ {{ Number(bet.winner_value).toFixed(2).replace(".", ",") }}
                    </span>
                </div>
            </div>

            <div v-else class="text-gray-500 italic mb-6">
                Nenhum ganhador neste bolão.
            </div>

            <!-- Botão Solicitar Comissão -->
            <div class="mt-4">
                <button
                    v-if="pool.status === 'finished'"
                    @click="solicitarComissao"
                    class="w-full sm:w-auto px-6 py-3 bg-blue-600 text-white rounded-lg shadow-xl hover:bg-blue-700 transition font-semibold"
                >
                    Solicitar Comissão
                </button>
            </div>
        </div>
    </div>
</template>
