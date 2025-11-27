<script setup>
import { ref, reactive, computed } from 'vue'
import { useSellerStore } from '@/stores/seller'
import { useUserStore } from '@/stores/user'
import { Save, X, Store, Key, FileText, AlertCircle, CheckCircle, Info } from 'lucide-vue-next'
import { useRouter } from 'vue-router'

// Stores
const sellerStore = useSellerStore()
const userStore = useUserStore()

// Router
const router = useRouter()

// Estado do formulário
const form = reactive({
    store_name: '',
    pix_key: '',
    bio: '',
})

// Referência para o formulário
const formRef = ref(null)

// Computed: Verifica se o usuário já é um seller
const isAlreadySeller = computed(() => userStore.user?.type === 'seller')

// Função de submissão
const handleSubmit = async () => {
    if (!formRef.value) return

    const result = await sellerStore.createSeller(form)

    if (result.success) {
        // Sucesso - pode redirecionar ou limpar formulário
        setTimeout(() => {
        // Limpar formulário após sucesso
        Object.assign(form, {
            store_name: '',
            pix_key: '',
            bio: '',
        })
        // Aqui você pode redirecionar para a página de criação de bolões
        router.push('/')
        }, 1500)
    }
}

// Função para limpar o formulário
const clearForm = () => {
    Object.assign(form, {
        store_name: '',
        pix_key: '',
        bio: '',
    })
    sellerStore.message = { type: '', text: '' }
}

// Função para obter a classe de erro para um campo
const getFieldErrorClass = (fieldName) => {
    return sellerStore.validationErrors[fieldName]
        ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
        : 'border-slate-700 focus:ring-emerald-500 focus:border-emerald-500'
}
</script>

<template>
    <div class="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 py-12 px-4 sm:px-6 lg:px-8">
        <div class="max-w-2xl mx-auto">

        <!-- Verificação: Já é Seller -->
        <div v-if="isAlreadySeller" class="mb-8 p-6 bg-emerald-900/30 border border-emerald-500/50 rounded-xl">
            <div class="flex items-start gap-4">
                <CheckCircle class="text-emerald-400 flex-shrink-0 mt-1" :size="24" />
                <div>
                    <h3 class="text-lg font-semibold text-emerald-300 mb-2">Você já é um Vendedor!</h3>
                    <p class="text-emerald-200 text-sm">
                        Sua conta foi atualizada com sucesso. Agora você pode criar bolões e gerenciar suasvendas.
                    </p>
                    <router-link to="/create-pool" class="inline-block mt-4 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-lg transition-colors">
                        Criar um Bolão
                    </router-link>
                </div>
            </div>
        </div>

        <!-- Formulário -->
        <template v-else>
            <!-- Header -->
            <header class="mb-8 text-center">
                <div class="flex justify-center mb-4">
                    <div class="w-16 h-16 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center">
                        <Store class="text-white" :size="32" />
                    </div>
                </div>
                <h1 class="text-4xl font-extrabold text-white tracking-tight mb-2">
                    Torne-se um Vendedor
                </h1>
                <p class="text-slate-400 text-lg">
                    Crie sua loja e comece a oferecer bolões para seus clientes
                </p>
            </header>

            <!-- Informações Importantes -->
            <div class="mb-8 p-4 bg-blue-900/30 border border-blue-500/50 rounded-lg flex items-start gap-3">
                <Info class="text-blue-400 flex-shrink-0 mt-0.5" :size="20" />
                <div>
                    <p class="text-blue-200 text-sm">
                        <strong>Importante:</strong> Ao se tornar um vendedor, você poderá criar bolões e
                        receber comissões. Certifique-se de que seus dados estão corretos.
                    </p>
                </div>
            </div>

            <!-- Mensagens de Feedback -->
            <div v-if="sellerStore.message.text"
                :class="[
                    'p-4 mb-6 rounded-lg font-medium transition-all duration-300 flex items-start gap-3',
                    sellerStore.message.type === 'success'
                    ? 'bg-emerald-900/50 text-emerald-300 border border-emerald-500'
                    : 'bg-red-900/50 text-red-300 border border-red-500',
                ]"
            >
                <div v-if="sellerStore.message.type === 'success'" class="flex-shrink-0 mt-0.5">
                    <CheckCircle :size="20" />
                </div>
                <div v-else class="flex-shrink-0 mt-0.5">
                    <AlertCircle :size="20" />
                </div>
                <p>{{ sellerStore.message.text }}</p>
            </div>

            <!-- Formulário -->
            <form
                @submit.prevent="handleSubmit"
                ref="formRef"
                class="bg-slate-800/50 p-8 rounded-xl shadow-2xl border border-slate-700/50 space-y-6"
            >
                <!-- Nome da Loja -->
                <div class="space-y-2">
                    <label for="store_name" class="block text-sm font-medium text-slate-300">
                        Nome da Loja
                        <span class="text-red-500 ml-1">*</span>
                    </label>
                    <div class="relative">
                        <Store class="absolute inset-y-2 items-center left-0 flex items-center pl-3 text-emerald-400" :size="25" />
                        <input
                            type="text"
                            id="store_name"
                            v-model="form.store_name"
                            :disabled="sellerStore.loading"
                            :class="[
                            'w-full pl-10 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-slate-500 transition-colors',
                            getFieldErrorClass('store_name'),
                            ]"
                            placeholder="Ex: Bolões Premium do João"
                            maxlength="100"
                        />
                    </div>
                    <div
                        v-if="sellerStore.validationErrors.store_name"
                        class="text-red-400 text-xs flex items-center gap-1 mt-1"
                    >
                        <AlertCircle :size="14" />
                        {{ sellerStore.validationErrors.store_name }}
                    </div>
                    <p class="text-xs text-slate-500">{{ form.store_name.length }}/100 caracteres</p>
                </div>

                <!-- Chave PIX -->
                <div class="space-y-2">
                    <label for="pix_key" class="block text-sm font-medium text-slate-300">
                        Chave PIX
                        <span class="text-slate-500 text-xs ml-2">(Opcional)</span>
                    </label>
                    <div class="relative">
                        <Key class="absolute inset-y-2 left-0 flex items-center pl-3 text-emerald-400" :size="25" />
                    <input
                        type="text"
                        id="pix_key"
                        v-model="form.pix_key"
                        :disabled="sellerStore.loading"
                        :class="[
                        'w-full pl-10 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-slate-500 transition-colors',
                        getFieldErrorClass('pix_key'),
                        ]"
                        placeholder="Email, telefone, CPF ou chave aleatória"
                        maxlength="255"
                    />
                    </div>
                    <div
                        v-if="sellerStore.validationErrors.pix_key"
                        class="text-red-400 text-xs flex items-center gap-1 mt-1"
                    >
                        <AlertCircle :size="14" />
                        {{ sellerStore.validationErrors.pix_key }}
                    </div>
                    <p class="text-xs text-slate-500">Será usada para receber seus ganhos. Você poderá alterar depois.</p>
                </div>

                <!-- Bio -->
                <div class="space-y-2">
                    <label for="bio" class="block text-sm font-medium text-slate-300">
                        Bio da Loja
                        <span class="text-slate-500 text-xs ml-2">(Opcional)</span>
                    </label>
                    <div class="relative">
                        <FileText class="absolute top-3 left-0 flex items-center pl-3 text-emerald-400" :size="25" />
                        <textarea
                            id="bio"
                            v-model="form.bio"
                            :disabled="sellerStore.loading"
                            :class="[
                            'w-full pl-10 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-slate-500 transition-colors resize-none',
                            getFieldErrorClass('bio'),
                            ]"
                            placeholder="Descreva sua loja, experiência ou especialidade..."
                            rows="4"
                            maxlength="255"
                        ></textarea>
                    </div>
                    <div
                        v-if="sellerStore.validationErrors.bio"
                        class="text-red-400 text-xs flex items-center gap-1 mt-1"
                    >
                        <AlertCircle :size="14" />
                        {{ sellerStore.validationErrors.bio }}
                    </div>
                    <p class="text-xs text-slate-500">{{ form.bio.length }}/255 caracteres</p>
                </div>

                <!-- Termos de Aceite -->
                <div class="p-4 bg-slate-900/50 border border-slate-700 rounded-lg">
                    <label class="flex items-start gap-3 cursor-pointer">
                        <input
                            type="checkbox"
                            required
                            class="mt-1 w-4 h-4 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500"
                        />
                        <span class="text-sm text-slate-300">
                            Concordo com os
                            <a href="#" class="text-emerald-400 hover:underline">Termos de Serviço</a> e
                            <a href="#" class="text-emerald-400 hover:underline">Política de Privacidade</a>
                            para vendedores.
                        </span>
                    </label>
                </div>

                <!-- Botões de Ação -->
                <div class="flex justify-end space-x-4 pt-4 border-t border-slate-700">
                    <button
                        type="button"
                        @click="clearForm"
                        :disabled="sellerStore.loading"
                        class="flex items-center gap-2 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-all duration-300 disabled:opacity-50"
                    >
                        <X :size="20" />
                        Limpar
                    </button>

                    <button
                        type="submit"
                        :disabled="sellerStore.loading"
                        class="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50"
                    >
                        <span
                            v-if="sellerStore.loading"
                            class="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"
                        ></span>
                        <Save v-else :size="20" />
                        {{ sellerStore.loading ? 'Processando...' : 'Tornar-se Vendedor' }}
                    </button>
                </div>
            </form>

            <!-- Benefícios -->
            <div class="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div class="p-6 bg-slate-800/50 border border-slate-700/50 rounded-lg text-center">
                    <div class="w-12 h-12 bg-emerald-500/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <Store class="text-emerald-400" :size="24" />
                    </div>
                    <h3 class="text-white font-semibold mb-2">Sua Loja</h3>
                    <p class="text-slate-400 text-sm">Crie e gerencie seus próprios bolões.</p>
                </div>

                <div class="p-6 bg-slate-800/50 border border-slate-700/50 rounded-lg text-center">
                    <div class="w-12 h-12 bg-emerald-500/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <Key class="text-emerald-400" :size="24" />
                    </div>
                    <h3 class="text-white font-semibold mb-2">Ganhos</h3>
                    <p class="text-slate-400 text-sm">Receba suas comissões diretamente via PIX com muita segurança.</p>
                </div>

                <div class="p-6 bg-slate-800/50 border border-slate-700/50 rounded-lg text-center">
                    <div class="w-12 h-12 bg-emerald-500/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <FileText class="text-emerald-400" :size="24" />
                    </div>
                    <h3 class="text-white font-semibold mb-2">Controle Total</h3>
                    <p class="text-slate-400 text-sm">
                        Defina comissões e regras específicas para cada bolão.
                    </p>
                </div>
            </div>
        </template>
        </div>
    </div>
</template>

<style scoped>
/* Remover setas de spinner em inputs number */
input[type='number']::-webkit-inner-spin-button,
input[type='number']::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
}

input[type='number'] {
    -moz-appearance: textfield;
}

/* Estilo para checkbox customizado */
input[type='checkbox'] {
    appearance: none;
    -webkit-appearance: none;
    -moz-appearance: none;
    width: 1rem;
    height: 1rem;
    border: 1px solid #475569;
    border-radius: 0.375rem;
    background-color: #1e293b;
    cursor: pointer;
    transition: all 0.2s;
}

input[type='checkbox']:checked {
    background-color: #10b981;
    border-color: #10b981;
    background-image: url("data:image/svg+xml,%3csvg viewBox='0 0 16 16' fill='white' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='M12.207 4.793a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0l-2-2a1 1 0 011.414-1.414L6.5 9.086l4.293-4.293a1 1 0 011.414 0z'/%3e%3c/svg%3e");
    background-repeat: no-repeat;
    background-position: center;
    background-size: 100% 100%;
}

input[type='checkbox']:focus {
    outline: none;
    ring: 2px;
    ring-color: #10b981;
}
</style>
