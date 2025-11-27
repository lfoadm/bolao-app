<script setup>
import { ref, onMounted } from 'vue'
import axiosInstance from '@/lib/axios'
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'
import { Store } from 'lucide-vue-next'

const store = useUserStore()
const router = useRouter()

const pools = ref([])
const loading = ref(true)

/** 📌 Formatação da data */
const formatDate = (datetime) => {
  if (!datetime) return 'Data inválida'
  const date = new Date(datetime)
  return date.toLocaleString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** ⏳ Contagem regressiva */
const countdown = (datetime) => {
  const matchTime = new Date(datetime).getTime()
  const closeTime = matchTime - 10 * 60 * 1000
  const now = Date.now()
  const diff = closeTime - now

  if (diff <= 0) return 'Encerrado'

  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)

  return `${hours.toString().padStart(2, '0')}h ${minutes
    .toString()
    .padStart(2, '0')}m ${seconds.toString().padStart(2, '0')}s`
}

/** 🔥 Busca dos bolões */
const fetchPools = async () => {
  try {
    const { data } = await axiosInstance.get('/pools/home')
    pools.value = data.filter(pool => pool.status === 'open')
  } catch (error) {
    console.error('Erro ao carregar bolões:', error)
  } finally {
    loading.value = false
  }
}

onMounted(fetchPools)
</script>

<template>
  <div class="min-h-screen bg-gradient-to-b from-gray-900 via-gray-850 to-gray-900 text-white">

    <!-- Seção de boas-vindas -->
    <section class="py-3 px-2 flex justify-center">
      <transition name="fade">

        <!-- Usuário logado -->
        <div 
          v-if="store.user"
          class="max-w-3xl w-full text-center md:text-left space-y-5 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 rounded-2xl p-8 shadow-lg border border-gray-800/50"
        >
          <h1 class="text-xl md:text-4xl font-extrabold text-emerald-400">
            🎯 Bem-vindo(a), {{ store.user.name }}!
          </h1>

          <p v-if="store.user.type === 'seller'" class="text-gray-300">
            Agora você faz parte do time de criadores! 🚀 Crie e gerencie seus próprios bolões esportivos.
          </p>

          <p v-else class="text-gray-300">
            Participe dos melhores bolões esportivos! ⚽🔥
          </p>

          <div v-if="store.user.type === 'seller'" class="flex justify-center md:justify-start mt-6">
            <RouterLink
              to="/criar-bolao"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold text-sm uppercase tracking-wide bg-gradient-to-r from-emerald-500 to-emerald-600 hover:scale-105 transition-all shadow-md"
            >
              Criar Bolão
            </RouterLink>
          </div>
        </div>

        <!-- Visitante -->
        <div 
          v-else 
          class="max-w-2xl text-center bg-gray-800/50 rounded-2xl border border-gray-700 p-8"
        >
          <h1 class="text-3xl font-extrabold text-emerald-400">🎯 Bem-vindo(a)!</h1>
          <p class="text-gray-400">Crie sua conta e participe dos melhores bolões!</p>
        </div>

      </transition>
    </section>

    <!-- Listagem dos bolões -->
    <section class="max-w-6xl mx-auto px-3 pb-16">
      <h2 class="text-2xl font-semibold mb-6 border-b border-emerald-500 pb-2 text-emerald-300">
        ⚽ Bolões em Destaque
      </h2>

      <!-- Loading -->
      <div v-if="loading" class="text-gray-400 text-center py-12">
        Carregando bolões...
      </div>

      <div v-else-if="pools.length === 0" class="text-gray-400 text-center py-12">
        Nenhum bolão em destaque!
      </div>

      <!-- MOBILE LISTA COMPACTA -->
      <div v-else class="flex flex-col gap-4 md:hidden">

        <div
          v-for="pool in pools"
          :key="pool.id"
          class="bg-gray-800 border border-gray-800 rounded-xl p-2 flex justify-between items-center shadow-md"
        >
          <!-- INFO -->
          <div class="flex flex-col gap-1 w-7/12">
            <span class="text-[10px] font-bold text-emerald-400">FUTEBOL</span>

            <h3 class="text-md font-bold text-amber-300 leading-tight line-clamp-2">
              {{ pool.title }}
            </h3>

            <h3 class="text-md font-bold text-white">
              {{ pool.team_a }} x {{ pool.team_b }}
            </h3>

            <span class="text-xs text-gray-300">
              🗓️ {{ formatDate(pool.match_datetime) }}
            </span>

            <span 
              v-if="pool.status === 'open'"
              class="text-[11px] text-emerald-400 font-semibold"
            >
              ⏳ Fecha em: {{ countdown(pool.match_datetime) }}
            </span>
            <span 
              v-if="pool.status === 'closed'"
              class="text-[11px] text-emerald-400 font-semibold"
            >
              ❌ Encerrado
            </span>
            <div class="flex items-center gap-3">
              <Store class="text-emerald-400" :size="12" />
              <p class="text-xs text-slate-500">
                {{ pool.store_name }}
              </p>
            </div>
          </div>

          <!-- AÇÕES -->
          <div class="flex flex-col items-end justify-between w-5/12">
            <span class="text-xs text-gray-400">Cota</span>
            <span class="text-md font-bold text-emerald-400">
              R$ {{ pool.entry_value }}
            </span>

            <button
              v-if="pool.status === 'open'"
              @click="router.push(`/bolao/${pool.id}/apostar`)"
              class="bg-emerald-600 text-white px-3 py-1 mt-2 rounded-lg text-xs shadow-md hover:bg-emerald-700 cursor-pointer"
            >
              Apostar
            </button>
          </div>
        </div>
        
      </div>

      <!-- DESKTOP GRID DE CARDS -->
      <div class="hidden md:grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

        <div
          v-for="pool in pools"
          :key="pool.id"
          class="bg-gray-900 rounded-2xl overflow-hidden border border-gray-800 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
        >

          <div class="relative">
            <img src="/assets/images/futebol.jpeg" class="h-48 w-full object-cover opacity-90" />

            <span
              class="absolute top-3 left-3 bg-gray-900/80 backdrop-blur-sm text-emerald-300 text-[10px] font-semibold px-2 py-1 rounded-full border border-emerald-500/40"
            >
              FUTEBOL
            </span>

            <span
              :class="[
                'absolute top-3 right-3 px-3 py-1 text-xs font-bold rounded-full shadow-md',
                pool.status === 'open'
                  ? 'bg-emerald-600 text-white'
                  : pool.status === 'closed'
                    ? 'bg-yellow-600 text-white'
                    : 'bg-blue-600 text-white',
              ]"
            >
              {{ pool.status === 'open' ? 'Aberto' : pool.status === 'closed' ? 'Fechado' : 'Finalizado' }}
            </span>
          </div>

          <div class="p-4 flex flex-col gap-3">

            <h3 class="text-lg font-bold text-white line-clamp-1">
              {{ pool.title }}
            </h3>

            <h3 class="text-lg font-bold text-white line-clamp-1">
              {{ pool.team_a }} x {{ pool.team_b }}
            </h3>

            <p class="text-xs text-gray-400 flex items-center gap-1">
              🏬 <span class="font-medium">{{ pool.store_name }}</span>
            </p>

            <div class="text-sm text-gray-300 space-y-1">
              <div class="flex items-center gap-2">
                🗓️ <span>{{ formatDate(pool.match_datetime) }}</span>
              </div>

              <div 
                v-if="pool.status === 'open'"
                class="text-xs font-semibold text-emerald-400 flex items-center gap-1"
              >
                ⏳ Fecha em: {{ countdown(pool.match_datetime) }}
              </div>
            </div>

            <div class="mt-2">
              <p class="text-xs text-gray-400">Valor da Cota</p>
              <p class="text-2xl font-bold text-emerald-400">
                R$ {{ pool.entry_value }}
              </p>
            </div>

            <div class="mt-2 flex justify-between items-center">
              <div class="text-yellow-400 font-semibold text-sm">
                💰 Prêmio Atual: <span class="font-bold">{{ pool.prize }}</span>
              </div>

              <button
                v-if="pool.status === 'open'"
                @click="router.push(`/bolao/${pool.id}/apostar`)"
                class="bg-emerald-600 hover:bg-emerald-700 transition text-white px-4 py-2 rounded-xl text-sm shadow-md cursor-pointer"
              >
                Apostar
              </button>
            </div>

          </div>
        </div>

      </div>
    </section>

  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
