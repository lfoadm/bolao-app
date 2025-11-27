<script setup>
import { onMounted } from "vue";
import { useGameStore } from "@/stores/game";
import { useUserStore } from "@/stores/user";
import { Edit, List } from "lucide-vue-next";
import { useRouter } from "vue-router";

const gameStore = useGameStore();
const userStore = useUserStore();
const router = useRouter();

onMounted(() => {
    gameStore.fetchAllGames();
});

/* ------------------------------
    🔍 Ações
------------------------------ */
const editGame = (id) => router.push(`/admin/jogo/${id}/editar`);

</script>

<template>
    <div class="max-w-6xl mx-auto p-6 bg-gray-950/60 rounded-2xl shadow-lg border border-gray-800">
        <div class="flex justify-between items-center py-2">
            <h2 class="text-2xl font-bold text-emerald-500 flex items-center gap-2">
                <List :size="24" /> Jogos
            </h2>

            <RouterLink v-if="userStore.user && userStore.user.type === 'admin'"
                to="/jogos/criar-jogos" 
                class="px-6 py-2 bg-green-500 hover:bg-green-800 text-black font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 text-sm uppercase tracking-wide flex items-center gap-2 text-center"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shield-plus-icon lucide-shield-plus"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M9 12h6"/><path d="M12 9v6"/></svg>
                Criar jogo
            </RouterLink>
        </div>

        <!-- Loader -->
        <div v-if="gameStore.loading" class="flex justify-center items-center h-40">
            <Loader :size="32" class="animate-spin text-emerald-500" />
            <span class="ml-3 text-gray-400">Carregando jogos...</span>
        </div>

        <!-- Tabela -->
        <div v-else-if="gameStore.allGames.length > 0" class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-700">
                <thead class="bg-gray-800/50">
                    <tr>
                        <th
                            v-for="head in ['Partida', 'Data/Hora', 'Bolões', 'Status', 'Ações']"
                            :key="head"
                            class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider"
                        >
                            {{ head }}
                        </th>
                    </tr>
                </thead>

                <tbody class="bg-gray-900/40 divide-y divide-gray-800">
                    <tr
                        v-for="game in gameStore.allGames"
                        :key="game.id"
                        class="hover:bg-gray-800/50 transition duration-150"
                    >
                        <!-- Partida -->
                        <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                            {{ game.team_a }}
                            <span class="text-green-400">x</span>
                            {{ game.team_b }}
                        </td>

                        <!-- Data/Hora -->
                        <td class="px-6 py-4 whitespace-nowrap text-xs text-gray-300">
                            <div class="flex items-center">
                                <Calendar :size="14" class="mr-1 text-emerald-400" />
                                {{
                                    new Date(game.match_datetime).toLocaleString("pt-BR", {
                                        day: "2-digit",
                                        month: "2-digit",
                                        year: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit"
                                    })
                                }}
                            </div>
                        </td>

                        <!-- Bolões -->
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                            <Users :size="14" class="inline-block mr-1 text-emerald-400" />
                            {{ game.pools_count }}
                        </td>

                        <!-- Status -->
                        <td class="px-6 py-4 whitespace-nowrap">
                            <span
                                :class="[
                                    'px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border',
                                    game.status === 'open'
                                        ? 'text-emerald-400 border-emerald-400'
                                        : game.status === 'closed'
                                        ? 'text-yellow-400 border-yellow-400'
                                        : 'text-red-400 border-red-400'
                                ]"
                            >
                                {{
                                    game.status === "open"
                                        ? "Aberto"
                                        : game.status === "closed"
                                        ? "Fechado"
                                        : "Finalizado"
                                }}
                            </span>
                        </td>
                        <!-- Ações -->
                        <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div class="flex justify-end space-x-2">

                                <!-- Editar -->
                                <button
                                    @click="editGame(game.id)"
                                    title="Editar Jogo"
                                    class="p-2 rounded-full transition text-yellow-400 hover:text-yellow-300 hover:bg-gray-700"
                                >
                                    <!-- :class="[
                                        game.status !== 'open' || game.bets_count > 0
                                            ? 'text-gray-500 cursor-not-allowed'
                                            : ''
                                    ]" -->
                                    <Edit :size="18" />
                                </button>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <!-- Nenhum jogo -->
        <div v-else class="text-center py-10 border border-dashed border-gray-700 rounded-xl">
            <XCircle :size="32" class="mx-auto text-gray-500" />
            <p class="mt-4 text-lg font-medium text-gray-300">Nenhum jogo encontrado.</p>
        </div>
    </div>
</template>
