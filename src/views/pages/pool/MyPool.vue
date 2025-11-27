<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import { usePoolStore } from "@/stores/pool";

import {
    List,
    Eye,
    Edit,
    Trash2,
    Calendar,
    DollarSign,
    Users,
    CheckCircle2,
    XCircle,
    Loader,
    Percent,
} from "lucide-vue-next";

const router = useRouter();
const poolStore = usePoolStore();
const { pools, loading } = storeToRefs(poolStore);

const message = ref({ type: "", text: "" });

/* ------------------------------
    🔄 Buscar Pools na montagem
------------------------------ */
const fetchPools = async () => {
    message.value = { type: "", text: "" };

    const result = await poolStore.fetchPools();
    console.log(result)

    if (!result.success) {
        message.value = { type: "error", text: result.message };
    }
};

/* ------------------------------
    🔢 Formatação de data/hora
------------------------------ */
const formatDateTime = (dateTime) => {
    if (!dateTime) return "—";
    const date = new Date(dateTime);
    return date.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

/* ------------------------------
    🎨 Status
------------------------------ */
const getStatusClass = (status) => {
    switch (status) {
        case "open":
            return "bg-emerald-900/40 text-emerald-300 border-emerald-500/50";
        case "closed":
            return "bg-yellow-900/40 text-yellow-300 border-yellow-500/50";
        case "finished":
            return "bg-blue-900/40 text-blue-300 border-blue-500/50";
        default:
            return "bg-gray-700/40 text-gray-300 border-gray-500/50";
    }
};

const getStatusText = (status) => {
    switch (status) {
        case "open":
            return "Aberto";
        case "closed":
            return "Fechado";
        case "finished":
            return "Finalizado";
        default:
            return "Desconhecido";
    }
};

/* ------------------------------
    💰 Comissão
------------------------------ */
const calculateCommission = (pool) => {
    const bets = Number(pool.bets_count ?? 0);
    const entry = Number(pool.entry_value ?? 0);
    const commission = Number(pool.commission ?? 0);

    const total = bets * entry;
    return ((total * commission) / 100).toFixed(2).replace(".", ",");
};

/* ------------------------------
    🔍 Ações
------------------------------ */
const viewPool = (id) => router.push(`/admin/ver-bolao/${id}`);
const editPool = (id) => router.push(`/admin/boloes/${id}/editar`);

const deletePool = async (id) => {
    if (!confirm("Tem certeza que deseja excluir este bolão?")) return;

    const result = await poolStore.deletePool(id);

    message.value = {
        type: result.success ? "success" : "error",
        text: result.message,
    };

    if (result.success) fetchPools();
};

onMounted(fetchPools);
</script>

<template>
    <div class="max-w-6xl mx-auto p-6 bg-gray-950/60 rounded-2xl shadow-lg border border-gray-800">
        <h2 class="text-2xl font-bold text-emerald-500 mb-6 flex items-center gap-2">
            <List :size="24" /> Meus Bolões
        </h2>

        <!-- Mensagem -->
        <transition name="fade">
            <div
                v-if="message.text"
                :class="[
                    'flex items-center gap-3 p-4 mb-6 rounded-xl font-medium border transition-all duration-300',
                    message.type === 'success'
                        ? 'bg-emerald-900/40 text-emerald-300 border-emerald-500/50'
                        : 'bg-red-900/40 text-red-300 border-red-500/50',
                ]"
            >
                <component :is="message.type === 'success' ? CheckCircle2 : XCircle" :size="20" />
                <span>{{ message.text }}</span>
            </div>
        </transition>

        <!-- Loader -->
        <div v-if="loading" class="flex justify-center items-center h-40">
            <Loader :size="32" class="animate-spin text-emerald-500" />
            <span class="ml-3 text-gray-400">Carregando bolões...</span>
        </div>
        
        <!-- Lista -->
        <div v-else-if="pools.length" class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-700">
                <thead class="bg-gray-800/50">
                    <tr>
                        <th v-for="head in ['Partida', 'Data/Hora', 'Valor Cota', 'Apostas', 'Comissão Atual', 'Status', 'Ações']"
                            :key="head"
                            class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider"
                        >
                            {{ head }}
                        </th>
                    </tr>
                </thead>

                <tbody class="bg-gray-900/40 divide-y divide-gray-800">
                    <tr v-for="pool in pools" :key="pool.id" class="hover:bg-gray-800/50 transition duration-150">
                        
                        <!-- Partida -->
                        <td class="px-6 py-4 whitespace-nowrap">
                            <div class="text-sm font-medium text-white">
                                {{ pool.game ? `${pool.game.team_a} vs ${pool.game.team_b}` : 'Partida não vinculada' }}
                            </div>

                            <div v-if="pool.game?.is_finished" class="text-xs text-emerald-400 mt-1">
                                <span class="text-slate-400 mr-1">Placar Final:</span>
                                <span class="font-bold mr-1">{{ pool.game.final_score_a }}</span>
                                <span class="text-slate-300 mr-1">x</span>
                                <span class="font-bold">{{ pool.game.final_score_b }}</span>
                            </div>
                        </td>

                        <!-- Data/Hora -->
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                            <div class="flex items-center">
                                <Calendar :size="14" class="mr-1 text-emerald-400" />
                                {{ pool.game ? formatDateTime(pool.game.match_datetime) : "—" }}
                            </div>
                        </td>

                        <!-- Entrada -->
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                            <div class="flex items-center">
                                R<DollarSign :size="14" class="mr-1 text-yellow-400" />
                                {{ Number(pool.entry_value).toFixed(2).replace(".", ",") }}
                            </div>
                        </td>

                        <!-- Apostas -->
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                            <div class="flex items-center">
                                <Users :size="14" class="mr-1 text-blue-400" />
                                {{ pool.bets_count || 0 }}
                            </div>
                        </td>

                        <!-- Comissão -->
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                            <div class="flex items-center">
                                <Percent :size="14" class="mr-1 text-emerald-400" />
                                R$ {{ calculateCommission(pool) }}
                            </div>
                        </td>

                        <!-- Status -->
                        <td class="px-6 py-4 whitespace-nowrap">
                            <span
                                :class="[
                                    'px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border',
                                    getStatusClass(pool.status)
                                ]"
                            >
                                {{ getStatusText(pool.status) }}
                            </span>
                        </td>

                        <!-- Ações -->
                        <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div class="flex justify-end space-x-2">

                                <!-- Ver -->
                                <button
                                    @click="viewPool(pool.id)"
                                    title="Ver Detalhes"
                                    class="text-blue-400 hover:text-blue-300 p-2 rounded-full hover:bg-gray-700 transition"
                                >
                                    <Eye :size="18" />
                                </button>

                                <!-- Editar -->
                                <button
                                    @click="editPool(pool.id)"
                                    title="Editar Bolão"
                                    :disabled="pool.status !== 'open' || pool.bets_count > 0"
                                    class="p-2 rounded-full transition"
                                    :class="[
                                        pool.status !== 'open' || pool.bets_count > 0
                                            ? 'text-gray-500 cursor-not-allowed'
                                            : 'text-yellow-400 hover:text-yellow-300 hover:bg-gray-700'
                                    ]"
                                >
                                    <Edit :size="18" />
                                </button>

                                <!-- Excluir -->
                                <button
                                    @click="deletePool(pool.id)"
                                    title="Excluir Bolão"
                                    :disabled="pool.bets_count > 0"
                                    class="p-2 rounded-full transition"
                                    :class="[
                                        pool.bets_count > 0
                                            ? 'text-gray-500 cursor-not-allowed'
                                            : 'text-red-400 hover:text-red-300 hover:bg-gray-700'
                                    ]"
                                >
                                    <Trash2 :size="18" />
                                </button>
                            </div>
                        </td>

                    </tr>
                </tbody>
            </table>
        </div>

        <!-- Nenhum bolão -->
        <div v-else class="text-center py-10 border border-dashed border-gray-700 rounded-xl">
            <XCircle :size="32" class="mx-auto text-gray-500" />
            <p class="mt-4 text-lg font-medium text-gray-300">Nenhum bolão encontrado.</p>
            <p class="text-sm text-gray-400">Crie seu primeiro bolão para começar a listar aqui.</p>
        </div>
    </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
    transition: all 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
    opacity: 0;
    transform: translateY(-4px);
}
</style>
