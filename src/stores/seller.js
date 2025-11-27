import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useUserStore } from './user'
import axios from 'axios'
import axiosInstance from "../lib/axios";

/**
 * Seller Store - Gerencia o estado de vendedores (Sellers)
 *
 * Este store é responsável por:
 * - Gerenciar dados do vendedor (store_name, pix_key, bio)
 * - Comunicação com a API do backend Laravel (/sellers)
 * - Validação de dados antes do envio
 * - Tratamento de erros e feedback ao usuário
 * - Atualizar o tipo de usuário de 'consumer' para 'seller'
 */
export const useSellerStore = defineStore('seller', () => {
    // ==================== STATE ====================

    const seller = ref(null)
    const loading = ref(false)
    const message = ref({ type: '', text: '' })
    const validationErrors = ref({})

    // ==================== GETTERS ====================

    const isSeller = computed(() => seller.value !== null)
    const storeName = computed(() => seller.value?.store_name || '')
    const sellerBio = computed(() => seller.value?.bio || '')
    const pixKey = computed(() => seller.value?.pix_key || '')

    // ==================== ACTIONS ====================

    const validateSellerData = (sellerData) => {
        validationErrors.value = {}
        const errors = {}

        if (!sellerData.store_name || sellerData.store_name.trim() === '') {
            errors.store_name = 'O nome da loja é obrigatório.'
        } else if (sellerData.store_name.length > 100) {
            errors.store_name = 'O nome da loja não pode ter mais de 100 caracteres.'
        } else if (sellerData.store_name.length < 3) {
            errors.store_name = 'O nome da loja deve ter pelo menos 3 caracteres.'
        }

        if (sellerData.pix_key && sellerData.pix_key.trim() !== '') {
            if (sellerData.pix_key.length > 255) {
                errors.pix_key = 'A chave PIX não pode ter mais de 255 caracteres.'
            }

            const pixRegex = /^[a-zA-Z0-9.@\-_+]+$/
            if (!pixRegex.test(sellerData.pix_key)) {
                errors.pix_key = 'A chave PIX contém caracteres inválidos.'
            }
        }

        if (sellerData.bio && sellerData.bio.trim() !== '') {
            if (sellerData.bio.length > 255) {
                errors.bio = 'A bio não pode ter mais de 255 caracteres.'
            }
        }

        if (Object.keys(errors).length > 0) {
            validationErrors.value = errors
            return false
        }

        return true
    }

    /**
     * Cria um novo perfil de vendedor no backend Laravel
     */
    const createSeller = async (sellerData) => {
        loading.value = true
        message.value = { type: '', text: '' }
        validationErrors.value = {}

        try {
            if (!validateSellerData(sellerData)) {
                message.value = {
                    type: 'error',
                    text: 'Por favor, corrija os erros no formulário.'
                }
                loading.value = false
                return { success: false, message: 'Validação falhou.' }
            }

            const userStore = useUserStore()
            const token = userStore.token || localStorage.getItem('token')

            if (!token) {
                message.value = {
                    type: 'error',
                    text: 'Usuário não autenticado. Faça login novamente.'
                }
                loading.value = false
                return { success: false }
            }

            // 🚀 Envio real para o backend Laravel
            const response = await axiosInstance.post("/sellers", sellerData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: 'application/json'
                    }
                }
            )

            seller.value = response.data.seller || null

            // Atualiza o tipo do usuário
            if (userStore.user) {
                userStore.user.type = 'seller'
            }

            message.value = {
                type: 'success',
                text: response.data.message || 'Parabéns! Você agora é um vendedor.'
            }

            return {
                success: true,
                message: response.data.message,
                data: seller.value
            }
        } catch (error) {
            console.error('Erro ao criar vendedor:', error)

            if (error.response) {
                if (error.response.status === 422) {
                    validationErrors.value = error.response.data.errors || {}
                }

                message.value = {
                    type: 'error',
                    text:
                        error.response.data.message ||
                        'Erro ao criar vendedor. Tente novamente.'
                }
            } else {
                message.value = {
                    type: 'error',
                    text: 'Erro de conexão com o servidor.'
                }
            }

            return { success: false, message: message.value.text }
        } finally {
            loading.value = false
        }
    }

    /**
     * Busca o vendedor logado e atualiza.
     */
    const fetchCurrentSeller = async () => {
        loading.value = true
        message.value = { type: '', text: '' }

        try {
            const userStore = useUserStore()
            const token = userStore.token || localStorage.getItem('token')

            if (!token) {
                message.value = {
                    type: 'error',
                    text: 'Usuário não autenticado.'
                }
                return { success: false }
            }

            const response = await axios.get(
                `${import.meta.env.VITE_API_URL}/sellers/me`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: 'application/json'
                    }
                }
            )

            seller.value = response.data.seller

            return {
                success: true,
                message: 'Dados do vendedor carregados com sucesso.',
                data: seller.value
            }
        } catch (error) {
            console.error('Erro ao buscar vendedor:', error)
            message.value = {
                type: 'error',
                text: 'Erro ao carregar os dados do vendedor.'
            }
            return { success: false, error }
        } finally {
            loading.value = false
        }
    }

    const updateSeller = async (sellerData) => {
        loading.value = true
        message.value = { type: '', text: '' }

        try {
            if (!validateSellerData(sellerData)) {
                message.value = {
                    type: 'error',
                    text: 'Por favor, corrija os erros no formulário.'
                }
                loading.value = false
                return { success: false }
            }

            const userStore = useUserStore()
            const token = userStore.token || localStorage.getItem('token')

            if (!token) {
                message.value = {
                    type: 'error',
                    text: 'Usuário não autenticado.'
                }
                return { success: false }
            }

            const response = await axios.put(
                `${import.meta.env.VITE_API_URL}/sellers/${seller.value.id}`,
                sellerData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: 'application/json'
                    }
                }
            )

            seller.value = response.data.seller

            message.value = {
                type: 'success',
                text: response.data.message || 'Dados atualizados com sucesso.'
            }

            return { success: true, data: seller.value }
        } catch (error) {
            console.error('Erro ao atualizar vendedor:', error)

            if (error.response?.status === 422) {
                validationErrors.value = error.response.data.errors || {}
            }

            message.value = {
                type: 'error',
                text:
                    error.response?.data?.message ||
                    'Erro ao atualizar vendedor. Tente novamente.'
            }

            return { success: false }
        } finally {
            loading.value = false
        }
    }

    const clearState = () => {
        seller.value = null
        loading.value = false
        message.value = { type: '', text: '' }
        validationErrors.value = {}
    }

    return {
        seller,
        loading,
        message,
        validationErrors,
        isSeller,
        storeName,
        sellerBio,
        pixKey,
        validateSellerData,
        createSeller,
        fetchCurrentSeller,
        updateSeller,
        clearState
    }
})
