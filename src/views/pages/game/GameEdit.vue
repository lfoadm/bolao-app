<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useGameStore } from "@/stores/game";

const route = useRoute();
const router = useRouter();
const gameStore = useGameStore();

const game = ref(null);

const final_score_a = ref(null);
const final_score_b = ref(null);

const loading = ref(false);
const error = ref(null);

onMounted(async () => {
    const id = route.params.id;

    try {
        game.value = await gameStore.getGame(id); // precisa existir no store
    } catch (err) {
        console.error(err);
        error.value = "Erro ao carregar dados do jogo.";
    }
});

const submit = async () => {
    loading.value = true;
    error.value = null;

    try {
        await gameStore.finalizeGame(game.value.id, {
            final_score_a: final_score_a.value,
            final_score_b: final_score_b.value,
        });

        alert("Jogo finalizado com sucesso!");
        router.push("/lista/jogos");

    } catch (err) {
        console.error(err);

        // Laravel validation (422)
        if (err.response?.data?.errors) {
            error.value = Object.values(err.response.data.errors)[0][0];
            return;
        }

        // Mensagem padrão do backend
        if (err.response?.data?.message) {
            error.value = err.response.data.message;
            return;
        }

        // fallback
        error.value = "Erro ao finalizar o jogo.";
    }

    loading.value = false;
};
</script>

<template>
    <div class="min-h-screen bg-gray-900 text-gray-100 p-4 sm:p-6">
        <div class="max-w-2xl mx-auto">

            <h1 class="text-3xl font-extrabold mb-6 border-b border-green-500 pb-2 flex items-center">
                ✅ Finalizar Partida
            </h1>

            <div v-if="!game && !error" class="text-center text-gray-400">
                Carregando dados da partida...
            </div>

            <div v-if="error" class="text-center text-red-400 font-semibold">
                {{ error }}
            </div>

            <div v-if="game"
                class="p-6 rounded-xl shadow-2xl bg-gray-800 border border-gray-700">

                <h2 class="text-xl font-semibold mb-4 text-green-400">
                    {{ game.team_a }} 🆚 {{ game.team_b }}
                </h2>

                <p class="text-gray-400 mb-4">
                    Liga: <span class="text-gray-200">{{ game.league }}</span>
                </p>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">

                    <div>
                        <label class="block text-sm font-medium mb-1 text-gray-400">
                            {{ game.team_a }}
                        </label>
                        <input
                            type="number"
                            min="0"
                            v-model="final_score_a"
                            class="w-full bg-gray-700 text-gray-100 border border-gray-600 focus:border-green-500 focus:ring-green-500 p-3 rounded-lg"
                        >
                    </div>

                    <div>
                        <label class="block text-sm font-medium mb-1 text-gray-400">
                            {{ game.team_b }}
                        </label>
                        <input
                            type="number"
                            min="0"
                            v-model="final_score_b"
                            class="w-full bg-gray-700 text-gray-100 border border-gray-600 focus:border-green-500 focus:ring-green-500 p-3 rounded-lg"
                        >
                    </div>
                </div>

                <button
                    @click="submit"
                    :disabled="loading"
                    class="mt-6 w-full px-8 py-3 bg-green-500 text-gray-900 rounded-lg shadow-xl hover:bg-green-600 disabled:bg-green-800 disabled:text-gray-400 transition duration-200 font-bold"
                >
                    {{ loading ? "Finalizando..." : "Finalizar Jogo" }}
                </button>
            </div>
        </div>
    </div>
</template>
