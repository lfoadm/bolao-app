<script setup>
import { ref, reactive, watch, computed, onMounted } from "vue";
import { usePoolStore } from "@/stores/pool";
import { useRouter } from "vue-router";
import axiosInstance from "@/lib/axios";

import {
    Save,
    X,
    BookOpen,
    Percent,
    DollarSign,
    CheckCircle2,
    AlertCircle,
    Calendar
} from "lucide-vue-next";

const poolStore = usePoolStore();
const router = useRouter();

// Lista de jogos vindo da API `/games`
const games = ref([]);
const loadingGames = ref(true);

// Formulário
const form = reactive({
    game_id: "",
    title: "",
    deadline: "",
    rules: "",
    commission: 10,
    entry_value: 5.0,
});

// Mensagens
const loading = ref(false);
const message = reactive({ type: "", text: "" });

// Carrega jogos ao abrir página
onMounted(async () => {
    try {
        const { data } = await axiosInstance.get("/games");
        games.value = data.data;
        console.log(data.data)
    } catch (e) {
        console.error(e);
    } finally {
        loadingGames.value = false;
    }
});

// Quando o usuário escolhe o jogo → preenche automaticamente
watch(() => form.game_id, (gameId) => {
    if (!gameId) return;

    const game = games.value.find(g => g.id === Number(gameId));
    if (!game) return;

    // Preenche título automático se usuário não mudou manualmente
    // if (!form.title) {
    //     form.title = `${game.team_a} x ${game.team_b}`;
    // }

    // Deadline = 15 min antes do jogo
    const match = new Date(game.match_datetime);
    match.setMinutes(match.getMinutes() - 15);
    form.deadline = match.toISOString().slice(0, 16);
});

// Regras padrão
const defaultRules = computed(() => `------ Premiação ------
🏆 Quem acertar o placar exato leva o prêmio!
💸 Se houver mais de um vencedor, o prêmio será dividido igualmente.
🤷‍♂️ Se ninguém acertar, o organizador é o vencedor do prêmio.

--- Transparência ---
📋 Todos os palpites serão registrados antes da partida.
📢 O resultado será divulgado após o fim do jogo.

--- Regras Extras ---
⚽ Vale somente o placar no tempo normal, sem prorrogação/pênaltis.
`);

form.rules = defaultRules.value;

// Envio do formulário
const handleSubmit = async () => {
    loading.value = true;
    message.text = "";

    // Garante que as regras padrão estejam incluídas
    if (!form.rules.includes("Premiação")) {
        form.rules = `${defaultRules.value}\n\n${form.rules}`;
    }

    try {
        const result = await poolStore.createPool(form);
        console.log('agora ta no createPool.vue:', result)

        if (result?.success) {
            message.type = "success";
            message.text = "Bolão criado com sucesso!";

            setTimeout(() => {
                router.push("/admin/meus-boloes");
            }, 1200);
        } else {
            message.type = "error";
            message.text = result?.message || "Erro ao criar bolão.";
        }
    } catch (e) {
        console.error(e);
        message.type = "error";
        message.text = "Erro inesperado. Tente novamente.";
    } finally {
        loading.value = false;
    }
};

const clearForm = () => {
    Object.assign(form, {
        game_id: "",
        title: "",
        deadline: "",
        rules: defaultRules.value,
        commission: 10,
        entry_value: 5.0,
    });
};
</script>

<template>
    <div class="max-w-3xl mx-auto p-6 bg-gray-950/60 rounded-2xl shadow-lg border border-gray-800">
        <h2 class="text-2xl font-bold text-emerald-500 mb-6 flex items-center gap-2">
            <BookOpen :size="24" /> Criar Novo Bolão
        </h2>

        <!-- Mensagem -->
        <transition name="fade">
            <div v-if="message.text" :class="[
                'flex items-center gap-3 p-4 mb-6 rounded-xl font-medium border',
                message.type === 'success'
                    ? 'bg-emerald-900/40 text-emerald-300 border-emerald-500/50'
                    : 'bg-red-900/40 text-red-300 border-red-500/50'
            ]">
                <component :is="message.type === 'success' ? CheckCircle2 : AlertCircle" :size="20" />
                <span>{{ message.text }}</span>
            </div>
        </transition>

        <form @submit.prevent="handleSubmit" class="space-y-6">
            <!-- Escolher Jogo -->
            <!-- <div class="space-y-2">
                <div class="flex items-end justify-between">
                    <p class="text-sm font-semibold uppercase tracking-wider text-white/90">
                        <i class="fas fa-futbol mr-2 text-green-400"></i>
                        Selecione o Jogo
                    </p>

                    <span class="text-xs text-lime-400/80 font-medium">
                        (Horário de Brasília/DF)
                    </span>
                </div>

                <select
                    v-model="form.game_id"
                    class="
                        w-full p-3 
                        rounded-xl shadow-lg
                        bg-gray-800 border border-gray-700 
                        text-white/80 text-base
                        transition duration-200
                        focus:border-green-600 focus:ring-2 focus:ring-green-600 focus:outline-none
                        appearance-none cursor-pointer
                    "
                >
                    <option disabled value="" class="bg-gray-800 text-gray-400">
                        — Escolha uma partida...
                    </option>

                    <option v-if="loadingGames" disabled class="bg-gray-800 text-green-400">
                        Carregando Jogos...
                    </option>

                    <option
                        v-for="g in games"
                        :value="g.id"
                        :key="g.id"
                        class="bg-gray-900 hover:bg-gray-700" 
                    ><p class="text-xs">{{ g.league }} - </p>
                        {{ g.team_a }} <span class="font-bold text-sm">vs</span> {{ g.team_b }} — {{ new Date(g.match_datetime).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) }}
                    </option>
                </select>

            </div> -->

            <div class="space-y-3 p-1">
                <div class="flex items-end justify-between">
                    <p class="text-sm font-semibold uppercase tracking-wider text-white/95">
                        <i class="fas fa-futbol mr-2 text-green-500"></i>
                        Escolha sua Partida
                    </p>

                    <span class="text-xs text-lime-400/80 font-medium tracking-wide">
                        (Horário de Brasília)
                    </span>
                </div>

                <select v-model="form.game_id" class="
                    w-full py-4 px-4  
                    rounded-2xl shadow-xl 
                    bg-gray-800 border border-gray-700 
                    text-white/90 text-base font-medium
                    transition duration-200
                    focus:border-teal-500 focus:ring-4 focus:ring-teal-500/50 focus:outline-none 
                    appearance-none cursor-pointer 
                ">
                    <option disabled value="" class="bg-gray-800 text-gray-400">
                        — Toque para selecionar a partida desejada —
                    </option>

                    <option v-if="loadingGames" disabled class="bg-gray-900 text-teal-400/80">
                        Carregando Jogos... Aguarde.
                    </option>

                    <option v-for="g in games" :value="g.id" :key="g.id" class="bg-gray-900 text-white/90">
                        [{{ g.league }}] {{ g.team_a }} vs {{ g.team_b }} — {{ new
                            Date(g.match_datetime).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) }}
                    </option>
                </select>

                <p v-if="!form.game_id" class="text-xs text-gray-500/80 pt-1 text-center">
                    Selecione uma partida para continuar.
                </p>

            </div>


            <!-- Título -->
            <div class="flex grid sm:grid-cols-2 gap-4">
                <div>
                    <label class="block text-sm font-medium text-gray-200 m-2">Título do Bolão</label>
                    <input v-model="form.title" type="text" placeholder="Ex: Final libertadores" class="
                            w-full p-3 
                            rounded-xl shadow-lg
                            bg-gray-800 border border-gray-700 
                            text-white/80 text-base
                            transition duration-200
                            focus:border-green-600 focus:ring-2 focus:ring-green-600 focus:outline-none
                            appearance-none
                        " />
                </div>

                <!-- Comissão e Valor -->
                <div>
                    <div>
                        <label class="block text-sm font-medium text-gray-200 m-2 flex items-center gap-1">
                            <DollarSign :size="18" /> Valor da Cota (R$)
                        </label>
                        <input v-model.number="form.entry_value" type="number" min="1" step="0.01"
                            class="w-full p-3 
                            rounded-xl shadow-lg
                            bg-gray-800 border border-gray-700 
                            text-white/80 text-base
                            transition duration-200
                            focus:border-green-600 focus:ring-2 focus:ring-green-600 focus:outline-none
                            appearance-none" />
                    </div>
                </div>

            </div>

            <!-- Regras -->
            <div>
                <label class="block text-sm font-medium text-gray-200 m-2">Regras do Bolão</label>
                <textarea v-model="form.rules" rows="8"
                    class="w-full rounded-lg bg-gray-900/40 border border-gray-700 px-4 py-2 text-slate-300 italic"></textarea>
            </div>

            <!-- Botões -->
            <div class="flex justify-end gap-3 pt-4">
                <button type="button" @click="clearForm"
                    class="flex items-center gap-2 px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 cursor-pointer">
                    <X :size="16" /> Limpar
                </button>

                <button type="submit" :disabled="loading"
                    class="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-lg cursor-pointer">
                    <Save :size="18" />
                    {{ loading ? "Salvando..." : "Salvar Bolão" }}
                </button>
            </div>
        </form>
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
