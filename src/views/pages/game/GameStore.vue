<script setup>
import { ref } from "vue";
import { useGameStore } from "@/stores/game";
import { useRouter } from "vue-router";

const gameStore = useGameStore();
const router = useRouter();

// Array inicial com 1 jogo vazio
const games = ref([
    {
        team_a: "",
        team_b: "",
        league: "",
        match_datetime: "",
        final_score_a: null,
        final_score_b: null,
    }
]);

const addGame = () => {
    games.value.push({
        team_a: "",
        team_b: "",
        league: "",
        match_datetime: "",
        final_score_a: null,
        final_score_b: null,
    });
};

const removeGame = (index) => {
    games.value.splice(index, 1);
};

const submit = async () => {
    try {
        const created = await gameStore.createGames(games.value);
        alert("Jogos cadastrados com sucesso!");
        console.log(created);

        // Limpa o formulário após sucesso
        games.value = [
            {
                team_a: "",
                team_b: "",
                league: "",
                match_datetime: "",
                final_score_a: null,
                final_score_b: null,
            }
        ];
        router.push('/lista/jogos')

    } catch (error) {
        alert("Erro ao cadastrar jogos.");
    }
};
</script>

<template>
    <div class="min-h-screen bg-gray-900 text-gray-100 p-4 sm:p-6">
        <div class="max-w-4xl mx-auto">

            <h1 class="text-3xl font-extrabold mb-8 border-b border-green-500 pb-2 flex items-center">
                ⚽ Cadastro de Partidas
            </h1>

            <div v-for="(game, index) in games" :key="index"
                class="mb-6 p-6 rounded-xl shadow-2xl bg-gray-800 border border-gray-700 transition duration-300 hover:border-green-500">

                <h2 class="text-xl font-semibold mb-4 text-green-400">
                    Partida #{{ index + 1 }}
                </h2>

                <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">

                    <div>
                        <label class="block text-sm font-medium mb-1 text-gray-400">Time A</label>
                        <input v-model="game.team_a" type="text" placeholder="Ex: Real Madrid"
                            class="w-full bg-gray-700 text-gray-100 border border-gray-600 focus:border-green-500 focus:ring-green-500 p-3 rounded-lg transition duration-200 shadow-inner"
                            required>
                    </div>

                    <div>
                        <label class="block text-sm font-medium mb-1 text-gray-400">Time B</label>
                        <input v-model="game.team_b" type="text" placeholder="Ex: Barcelona"
                            class="w-full bg-gray-700 text-gray-100 border border-gray-600 focus:border-green-500 focus:ring-green-500 p-3 rounded-lg transition duration-200 shadow-inner"
                            required>
                    </div>

                    <div>
                        <label class="block text-sm font-medium mb-1 text-gray-400">🏆 Liga</label>
                        <input v-model="game.league" type="text" placeholder="Ex: La Liga"
                            class="w-full bg-gray-700 text-gray-100 border border-gray-600 focus:border-green-500 focus:ring-green-500 p-3 rounded-lg transition duration-200 shadow-inner"
                            required>
                    </div>

                    <div>
                        <label class="block text-sm font-medium mb-1 text-gray-400">📅 Data e Hora do Jogo</label>
                        <input v-model="game.match_datetime" type="datetime-local"
                            class="w-full bg-gray-700 text-gray-100 border border-gray-600 focus:border-green-500 focus:ring-green-500 p-3 rounded-lg transition duration-200 shadow-inner"
                            required>
                    </div>

                </div>

                <div class="mt-4 flex justify-end">
                    <button v-if="games.length > 1" @click="removeGame(index)"
                        class="flex items-center text-sm text-red-400 hover:text-red-500 transition duration-200 font-medium p-2 rounded-lg">
                        <span class="mr-1">🗑️</span> Remover Partida
                    </button>
                </div>
            </div>

            <div
                class="flex flex-col sm:flex-row justify-between items-center mt-8 space-y-4 sm:space-y-0 sm:space-x-4">

                <button @click="addGame"
                    class="flex w-full sm:w-auto px-6 py-3 bg-gray-700 text-green-400 border border-green-500 rounded-lg shadow-md hover:bg-gray-600 transition duration-200 font-semibold">
                    <span class="mr-2"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-square-plus-icon lucide-square-plus"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M8 12h8"/><path d="M12 8v8"/></svg>
                    </span>Adicionar Outra Partida
                </button>

                <button @click="submit" :disabled="gameStore.loading"
                    class="w-full sm:w-auto px-8 py-3 bg-green-500 text-gray-900 rounded-lg shadow-xl hover:bg-green-600 disabled:bg-green-800 disabled:text-gray-400 transition duration-200 font-bold">
                    {{ gameStore.loading ? "Enviando..." : "Cadastrar Partida(s)" }}
                </button>
            </div>

        </div>
    </div>
</template>