<script setup>
import { onMounted } from "vue";
import { useBetStore } from "@/stores/bet";
import { storeToRefs } from "pinia";
import { Calendar, Trophy, DollarSign, Ticket, CheckCircle2, XCircle } from "lucide-vue-next";

const betStore = useBetStore();
const { bets, loading, error } = storeToRefs(betStore);

onMounted(() => betStore.fetchMyBets());

// format date
const formatDate = (date) => {
    return new Date(date).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const prizeValue = (pool) => {
    return (Number(pool.entry_value) * Number(pool.bets_count)).toFixed(2);
};
</script>

<template>
    <div class="max-w-4xl mx-auto">

        <h1 class="text-2xl font-bold text-emerald-400 mb-6 flex items-center gap-2">
            <Ticket :size="22" /> Meus Palpites
        </h1>

        <!-- <pre class="text-amber-500">
            {{ bets }}

        </pre> -->

        <div v-if="loading" class="text-gray-400">Carregando palpites...</div>
        <div v-if="error" class="text-red-400">{{ error }}</div>

        <div v-if="bets.length" class="space-y-4">
            <div v-for="bet in bets" :key="bet.id" class="bg-gray-800 border border-gray-700 rounded-2xl p-4 shadow-xl hover:shadow-2xl transition duration-300">
                <div class="flex justify-between items-center pb-3 border-b border-gray-700/50">
                    <div :class="[
                        'px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider',
                        bet.status === 'paid'
                            ? 'bg-emerald-900/40 text-emerald-300'
                            : 'bg-yellow-900/40 text-yellow-300'
                    ]">
                        {{ bet.status === "paid" ? "Pago" : "Pendente" }}
                    </div>
                    <p
                        v-if="bet.status === 'pending'"
                        class="bg-red-600 hover:bg-red-700 transition text-white px-4 py-2 rounded-xl text-sm shadow-md cursor-pointer"
                    >
                        PAGAR
                    </p>
                    <div class="text-gray-400 text-sm">
                        Bilhete <span class="font-bold text-white">#{{ bet.id }}</span>
                    </div>
                </div>

                <div class="pt-4 pb-4">
                    <h3 class="text-md font-medium text-gray-300">{{ bet.pool.title }}</h3>

                    <div class="flex justify-between items-center mt-3">
                        <div class="flex flex-col items-center w-1/3">
                            <p class="text-sm font-bold text-white truncate max-w-full">{{ bet.pool.game.team_a }}</p>
                            <span class="text-gray-400 text-sm">Casa</span>
                        </div>

                        <div class="flex items-center mx-2 w-1/3 justify-center">
                            <p class="text-2xl font-black text-emerald-400">{{ bet.bet_team_a }}</p>
                            <span class="text-xl font-bold text-gray-500 mx-2">X</span>
                            <p class="text-2xl font-black text-emerald-400">{{ bet.bet_team_b }}</p>
                        </div>

                        <div class="flex flex-col items-center w-1/3">
                            <p class="text-sm font-bold text-white truncate max-w-full">{{ bet.pool.game.team_b }}</p>
                            <span class="text-gray-400 text-sm">Fora</span>
                        </div>
                    </div>
                    <p class="text-center text-xs text-gray-500 mt-2">Seu Palpite</p>
                </div>

                <div class="pt-4 border-t border-gray-700/50">
                    <div class="flex justify-between items-center mt-3 text-sm">
                        <div>
                            <p class="text-xs text-slate-500">Data palpite</p>
                            <div class="flex items-center gap-2 text-gray-400 text-sm">
                                <Calendar :size="14" class="text-gray-500" />
                                <span class="font-medium">{{ formatDate(bet.created_at) }}</span>
                            </div>
                        </div>
                        <div>
                            <p class="text-xs text-end text-slate-500">Data jogo</p>
                            <div class="flex items-center gap-2 text-gray-400 text-sm">
                                <Calendar :size="14" class="text-gray-500" />
                                <span class="font-medium">{{ formatDate(bet.pool.game.match_datetime) }}</span>
                            </div>
                        </div>
                    </div>

                    <div class="flex justify-between items-center mt-3 text-sm">
                        <div>
                            <span class="text-gray-400 block text-xs">Valor</span>
                            <span class="font-bold text-white">
                                {{ bet.amount_paid.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) }}
                            </span>
                        </div>
                        
                        <div class="text-right">
                            <span class="text-gray-400 block text-xs">Prêmio Atual</span>
                            <span class="font-bold text-yellow-400 text-lg">
                                {{ bet.pool.current_prize.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) }}
                            </span>
                        </div>
                    </div>
                </div>

                <div
                    v-if="bet.pool.status === 'finished'"
                    class="pt-4 border-t border-gray-700/50 text-center"
                >
                    <p class="text-center text-xs text-slate-500">Resultado do jogo</p>
                    

                    <div class="flex flex-col items-center justify-center w-full p-2">
                        <div class="flex items-center justify-between w-full max-w-sm sm:max-w-md bg-emerald-800 p-2 rounded-md">

                            <div class="flex flex-col items-center text-center w-5/12 mr-3">
                                <p class="text-base font-bold text-white/95 truncate max-w-full">
                                    {{ bet.pool.game.team_a }}
                                </p>
                            </div>

                            <div class="flex items-center space-x-3 mx-2 w-2/12 justify-center ">
                                
                                <span class="text-xl font-extrabold text-amber-300 bg-gray-800/70 px-3 py-1 rounded-lg shadow-inner">
                                    {{ bet.pool.game.final_score_a ?? '-' }} 
                                </span>

                                <span class="text-lg font-bold text-gray-500">X</span>

                                <span class="text-xl font-extrabold text-amber-300 bg-gray-800/70 px-3 py-1 rounded-lg shadow-inner">
                                    {{ bet.pool.game.final_score_b ?? '-' }}
                                </span>
                            </div>

                            <div class="flex flex-col items-center text-center w-5/12 ml-3">
                                <p class="text-base font-bold text-white/95 truncate max-w-full">
                                    {{ bet.pool.game.team_b }}
                                </p>
                            </div>

                        </div>
                        
                        <p v-if="!bet.pool.game.final_score_a" class="mt-1 text-xs text-lime-400/70 font-medium">
                            {{ new Date(bet.pool.game.match_datetime).toLocaleDateString() }}
                        </p>

                    </div>

                    <div class="flex justify-between items-center mt-3 text-sm">
                        <div>
                            <span class="text-gray-400 block text-xs">Qtde de ganhadores</span>
                            <span class="font-bold text-white">
                                {{ bet.pool.winner_count }}
                            </span>
                        </div>
                        
                        <div class="text-right">
                            <span class="text-gray-400 block text-xs">Prêmio individual</span>
                            <span class="font-bold text-yellow-400 text-lg">
                                {{ bet.winner_value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) }}
                            </span>
                        </div>
                    </div>
                </div>

                <div 
                    v-if="bet.pool.status === 'finished'"
                    class="mt-4 p-3 rounded-lg flex items-center justify-center gap-3 font-medium"
                    :class="[
                        bet.is_winner
                            ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-600'
                            : 'bg-red-600/20 text-red-300 border border-red-600'
                    ]">
                    <component :is="bet.is_winner ? CheckCircle2 : XCircle" :size="20" />
                    <span>
                        {{ bet.is_winner ? "🎉 Você VENCEU!" : "Não foi dessa vez." }}
                    </span>

                    <RouterLink v-if="bet.is_winner"
                        to="#" 
                        :class="[
                            bet.is_prize_claimed
                            ? 'px-6 py-2 font-semibold rounded-lg transition-all duration-300 transform text-sm uppercase tracking-wide flex items-center justify-center gap-2 bg-slate-400 hover:bg-slate-600 text-slate-200 cursor-not-allowed'
                            : 'px-6 py-2 font-semibold rounded-lg transition-all duration-300 transform text-sm uppercase tracking-wide flex items-center justify-center gap-2 bg-amber-300 hover:bg-amber-100 text-slate-900' 
                        ]"
                    >
                        <span v-if="!bet.is_prize_claimed">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-banknote-arrow-down-icon lucide-banknote-arrow-down"><path d="M12 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5"/><path d="m16 19 3 3 3-3"/><path d="M18 12h.01"/><path d="M19 16v6"/><path d="M6 12h.01"/><circle cx="12" cy="12" r="2"/></svg>
                        </span>
                        <span v-if="bet.is_prize_claimed">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-banknote-arrow-up-icon lucide-banknote-arrow-up"><path d="M12 18H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5"/><path d="M18 12h.01"/><path d="M19 22v-6"/><path d="m22 19-3-3-3 3"/><path d="M6 12h.01"/><circle cx="12" cy="12" r="2"/></svg>
                        </span>

                        <span v-if="!bet.is_prize_claimed">
                            RESGATAR {{ bet.winner_value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) }}
                        </span>
                        <span v-else>
                            RECEBIDO
                        </span>
                    </RouterLink>

                </div>
            </div>
        </div>

        <div v-else class="text-gray-400 text-center mt-10">
            <h1 v-if="!loading">Nenhum palpite encontrado.</h1>
        </div>

    </div>
</template>
