<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axiosInstance from '../../lib/axios'

const router = useRouter()
const phone = ref('')
const loading = ref(false)

const login = async () => {
  if (loading.value) return // evita cliques duplos
  loading.value = true

  try {
    const response = await axiosInstance.post('/auth/login/send-otp', {
      phone: phone.value.trim(),
    })

    // Redireciona para verificação do código OTP
    router.push({
      name: 'verify-otp',
      query: { phone: phone.value },
    })
  } catch (error) {
    // Se o telefone não existe → redireciona para registro
    if (error.response?.status === 404) {
      alert(error.response.data.message)
      router.push('/register')
    } else if (error.response?.data?.message) {
      // Outros erros do backend (por ex. validação)
      alert('❌ ' + error.response.data.message)
    } else {
      // Erro genérico (ex: falha de rede)
      alert('⚠️ Erro de conexão. Tente novamente.')
    }

    console.error('Erro no envio do OTP:', error)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div>
    <h1 class="text-green-600 text-3xl font-extrabold p-10 text-center">Acesso rápido</h1>

    <form class="max-w-sm mx-auto" @submit.prevent="login">
      <div class="mb-5">
        <label class="block mb-2 text-sm font-medium text-gray-900">Celular</label>
        <input
          v-model="phone"
          type="tel"
          inputmode="numeric"
          class="bg-gray-50 border border-gray-300 rounded-lg p-2.5 w-full focus:ring-2 focus:ring-red-700 outline-none"
          placeholder="Somente números"
          required
        />
      </div>

      <button
        type="submit"
        :disabled="loading"
        class="text-white flex items-center justify-center bg-green-900 hover:bg-green-800 font-medium rounded-lg text-sm w-full px-5 py-2.5 transition disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <template v-if="!loading"> Entrar </template>
        <template v-else>
          <svg
            class="animate-spin h-5 w-5 mr-2 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              class="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              stroke-width="4"
            />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
          Enviando...
        </template>
      </button>
    </form>
  </div>
</template>
