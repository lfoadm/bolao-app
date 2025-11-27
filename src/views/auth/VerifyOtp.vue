<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../../stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const otp_code = ref('')
const phone = ref(route.query.phone || '')
const loading = ref(false)

const verifyOtp = async () => {
    if (loading.value) return
    loading.value = true

    try {
        // chama a função da store, enviando phone + otp
        await userStore.verifyOtp(phone.value.trim(), otp_code.value.trim())

        // feedback rápido ao usuário
        alert('Verificação concluída! ✅')

        // aguarda um pequeno tempo antes de redirecionar (UX suave)
        setTimeout(() => {
            router.push({ name: 'home' })
        }, 800)
    } catch (error) {
        console.error(error)
        alert('Código inválido ou expirado. Tente novamente.')
    } finally {
        loading.value = false
    }
}
</script>

<template>
    <div>
        <h1 class="text-center text-2xl font-bold p-10 text-amber-800">Confirme seu código</h1>

        <form class="max-w-sm mx-auto" @submit.prevent="verifyOtp">
        <div class="mb-5">
            <label class="block mb-2 text-sm font-medium text-gray-900 dark:text-slate-600">Código recebido no WhatsApp</label>
            <input
                v-model="otp_code"
                type="text"
                inputmode="numeric"
                maxlength="6"
                class="bg-gray-50 border border-gray-300 rounded-lg p-2.5 w-full text-center text-lg tracking-widest focus:ring-2 focus:ring-amber-600 outline-none"
                placeholder="000000"
                required
            />
        </div>

        <button
            type="submit"
            :disabled="loading"
            class="flex items-center justify-center text-white bg-green-700 hover:bg-green-600 font-medium rounded-lg text-sm w-full px-5 py-2.5 transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
            <template v-if="!loading"> Confirmar </template>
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
            Verificando...
            </template>
        </button>
        </form>
    </div>
</template>
