<script setup>
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useUserStore } from "@/stores/user"
import { ref, computed } from 'vue'
import { Menu, X, LogOut, Home, LogIn, UserPlus } from 'lucide-vue-next'

const store = useUserStore()
const mobileMenuOpen = ref(false)
const router = useRouter();

const toggleMobileMenu = () => {
  mobileMenuOpen.value = !mobileMenuOpen.value
}

const closeMobileMenu = () => {
  mobileMenuOpen.value = false
}

const handleLogout = () => {
  store.clearAuth()
  closeMobileMenu()
  router.push('/')
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex flex-col">
    <!-- Header/Navbar -->
    <header class="sticky top-0 z-50 border-b border-emerald-500/20 bg-slate-950/95 backdrop-blur-md">
      <nav class="container mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16 sm:h-20">
          <!-- Logo/Brand -->
          <RouterLink 
            to="/" 
            class="flex items-center gap-2 group"
            @click="closeMobileMenu"
          >
            <div class="w-10 h-10 bg-gradient-to-br from-emerald-900 to-emerald-800 rounded-lg flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300">
              <span class="text-white font-bold text-lg">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trophy-icon lucide-trophy text-amber-400"><path d="M10 14.66v1.626a2 2 0 0 1-.976 1.696A5 5 0 0 0 7 21.978"/><path d="M14 14.66v1.626a2 2 0 0 0 .976 1.696A5 5 0 0 1 17 21.978"/><path d="M18 9h1.5a1 1 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"/><path d="M6 9H4.5a1 1 0 0 1 0-5H6"/></svg>
              </span>
            </div>
            <span class="flex sm:inline text-lg font-bold bg-gradient-to-r from-emerald-400 to-emerald-300 bg-clip-text text-transparent">
              BolãoZinho
            </span>
          </RouterLink>

          <!-- Desktop Navigation -->
          <div class="hidden md:flex items-center gap-8">
            <RouterLink v-if="store.user && store.user.type === 'seller'"
              to="/criar-bolao" 
              class="px-6 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 text-sm uppercase tracking-wide flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-star-icon lucide-circle-star"><path d="M11.051 7.616a1 1 0 0 1 1.909.024l.737 1.452a1 1 0 0 0 .737.535l1.634.256a1 1 0 0 1 .588 1.806l-1.172 1.168a1 1 0 0 0-.282.866l.259 1.613a1 1 0 0 1-1.541 1.134l-1.465-.75a1 1 0 0 0-.912 0l-1.465.75a1 1 0 0 1-1.539-1.133l.258-1.613a1 1 0 0 0-.282-.867l-1.156-1.152a1 1 0 0 1 .572-1.822l1.633-.256a1 1 0 0 0 .737-.535z"/><circle cx="12" cy="12" r="10"/></svg>
              Criar bolão
            </RouterLink>

            <RouterLink v-if="store.user && store.user.type === 'consumer'"
              to="/atualizar-cadastro" 
              class="px-6 py-2 bg-gradient-to-r from-yellow-500 to-yellow-400 hover:from-yellow-600 hover:to-yellow-700 text-black font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 text-sm uppercase tracking-wide flex items-center gap-2 text-center"
              @click="closeMobileMenu"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-gem-icon lucide-gem"><path d="M10.5 3 8 9l4 13 4-13-2.5-6"/><path d="M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z"/><path d="M2 9h20"/></svg>
              Crie seus bolões!
            </RouterLink>
            
            <RouterLink 
              to="/" 
              class="text-slate-300 hover:text-emerald-400 transition-colors duration-300 font-medium text-sm uppercase tracking-wide"
            >
              Home
            </RouterLink>
            <RouterLink v-if="store.user && store.user.type === 'seller'"
              to="/admin/meus-boloes" 
              class="text-slate-300 hover:text-emerald-400 transition-colors duration-300 font-medium text-sm uppercase tracking-wide"
            >
              Meus bolões
            </RouterLink>
            <RouterLink v-if="store.user && store.user.type !== 'admin'"
              to="/meus-palpites" 
              class="text-slate-300 hover:text-emerald-400 transition-colors duration-300 font-medium text-sm uppercase tracking-wide"
            >
              Meus palpites
            </RouterLink>

            <RouterLink v-if="store.user && store.user.type === 'admin'"
              to="/lista/jogos"
              class="px-6 py-2 bg-gradient-to-r from-indigo-500 to-indigo-400 hover:from-indigo-600 hover:to-indigo-700 text-white font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 text-sm uppercase tracking-wide flex items-center gap-2 text-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trophy-icon lucide-trophy"><path d="M10 14.66v1.626a2 2 0 0 1-.976 1.696A5 5 0 0 0 7 21.978"/><path d="M14 14.66v1.626a2 2 0 0 0 .976 1.696A5 5 0 0 1 17 21.978"/><path d="M18 9h1.5a1 1 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"/><path d="M6 9H4.5a1 1 0 0 1 0-5H6"/></svg>
              JOGOS
            </RouterLink>

            <!-- Auth Links -->
            <template v-if="!store.user">
              <RouterLink 
                to="/login" 
                class="text-slate-300 hover:text-emerald-400 transition-colors duration-300 font-medium text-sm uppercase tracking-wide flex items-center gap-2"
              >
                <LogIn :size="16" />
                Login
              </RouterLink>
              <RouterLink 
                to="/register" 
                class="px-6 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 text-sm uppercase tracking-wide flex items-center gap-2"
              >
                <UserPlus :size="16" />
                Cadastro
              </RouterLink>
            </template>

            <!-- User Menu -->
            <template v-else>
              <div class="flex items-center gap-4 pl-4 border-l border-slate-700">
                <div class="flex flex-col items-end">
                  <span class="text-emerald-400 font-semibold text-sm">
                    👋 {{ store.user.name }}
                  </span>
                  <span class="text-slate-500 text-xs">
                    Conectado
                  </span>
                </div>
                <button 
                  @click="handleLogout" 
                  class="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-all duration-300 transform hover:scale-110"
                  title="Sair da conta"
                >
                  <LogOut :size="18" />
                </button>
              </div>
            </template>
          </div>

          <!-- Mobile Menu Button -->
          <button 
            @click="toggleMobileMenu"
            class="md:hidden p-2 text-slate-300 hover:text-emerald-400 transition-colors"
          >
            <Menu v-if="!mobileMenuOpen" :size="24" />
            <X v-else :size="24" />
          </button>
        </div>

        <!-- Mobile Navigation -->
        <transition
          enter-active-class="transition duration-300 ease-out"
          enter-from-class="opacity-0 -translate-y-4"
          enter-to-class="opacity-100 translate-y-0"
          leave-active-class="transition duration-200 ease-in"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 -translate-y-4"
        >
          <div 
            v-if="mobileMenuOpen"
            class="md:hidden border-t border-slate-700 bg-slate-900/50 backdrop-blur-sm"
          >
            <div class="px-4 py-4 space-y-3">
              <RouterLink v-if="store.user && store.user.type === 'seller'"
                to="/criar-bolao" 
                class="px-6 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 text-sm uppercase tracking-wide flex items-center gap-2"
                @click="closeMobileMenu"
              >
                Criar bolão
              </RouterLink>

              <RouterLink v-if="store.user && store.user.type === 'consumer'"
                to="/atualizar-cadastro" 
                class="px-6 py-2 bg-gradient-to-r from-yellow-500 to-yellow-400 hover:from-yellow-600 hover:to-yellow-700 text-black font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 text-sm uppercase tracking-wide flex items-center gap-2 text-center"
                @click="closeMobileMenu"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-gem-icon lucide-gem"><path d="M10.5 3 8 9l4 13 4-13-2.5-6"/><path d="M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z"/><path d="M2 9h20"/></svg>
                Crie seus bolões!
              </RouterLink>

              <RouterLink 
                to="/" 
                class="block px-4 py-3 text-slate-300 hover:text-emerald-400 hover:bg-slate-800/50 rounded-lg transition-all duration-300 font-medium"
                @click="closeMobileMenu"
              >
                Home
              </RouterLink>

              <RouterLink v-if="store.user && store.user.type === 'seller'"
                to="/admin/meus-boloes" 
                class="block px-4 py-3 text-slate-300 hover:text-emerald-400 hover:bg-slate-800/50 rounded-lg transition-all duration-300 font-medium"
                @click="closeMobileMenu"
              >
                Meus bolões
              </RouterLink>

              <RouterLink 
                to="/meus-palpites" 
                class="block px-4 py-3 text-slate-300 hover:text-emerald-400 hover:bg-slate-800/50 rounded-lg transition-all duration-300 font-medium"
                @click="closeMobileMenu"
              >
                Meus palpites
              </RouterLink>

              <template v-if="!store.user">
                <RouterLink 
                  to="/login" 
                  class="block px-4 py-3 text-slate-300 hover:text-emerald-400 hover:bg-slate-800/50 rounded-lg transition-all duration-300 font-medium"
                  @click="closeMobileMenu"
                >
                  Login
                </RouterLink>
                <RouterLink 
                  to="/register" 
                  class="block px-4 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold rounded-lg transition-all duration-300 text-center"
                  @click="closeMobileMenu"
                >
                  Cadastro
                </RouterLink>
              </template>

              <template v-else>
                <div class="px-4 py-3 border-t border-slate-700">
                  <p class="text-emerald-400 font-semibold mb-3">
                    👋 {{ store.user.name }}
                  </p>
                  <button 
                    @click="handleLogout" 
                    class="w-full px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-semibold rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <LogOut :size="16" />
                    Sair
                  </button>
                </div>
              </template>
            </div>
          </div>
        </transition>
      </nav>
    </header>

    <!-- Main Content -->
    <main class="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div class="mb-8">
        <RouterView />
      </div>
    </main>

    <!-- Footer -->
    <footer class="border-t border-slate-800 bg-slate-950/50 backdrop-blur-md mt-auto">
      <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <!-- Brand Section -->
          <div>
            <div class="flex items-center gap-2 mb-4">
              <div class="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-lg flex items-center justify-center">
                <span class="text-white font-bold">⚽</span>
              </div>
              <span class="font-bold bg-gradient-to-r from-emerald-400 to-emerald-300 bg-clip-text text-transparent">
                BolãoZinho
              </span>
            </div>
            <p class="text-slate-400 text-sm">
              A plataforma oficial para criar e participar de bolões de resultados exatos.
            </p>
          </div>

          <!-- Quick Links -->
          <div>
            <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">
              Links Rápidos
            </h3>
            <ul class="space-y-2">
              <li>
                <RouterLink to="/" class="text-slate-400 hover:text-emerald-400 transition-colors text-sm">
                  Home
                </RouterLink>
              </li>
              <li>
                <a href="#" class="text-slate-400 hover:text-emerald-400 transition-colors text-sm">
                  Sobre
                </a>
              </li>
              <li>
                <a href="#" class="text-slate-400 hover:text-emerald-400 transition-colors text-sm">
                  Contato
                </a>
              </li>
            </ul>
          </div>

          <!-- Legal -->
          <div>
            <h3 class="text-white font-semibold mb-4 text-sm uppercase tracking-wide">
              Legal
            </h3>
            <ul class="space-y-2">
              <li>
                <a href="#" class="text-slate-400 hover:text-emerald-400 transition-colors text-sm">
                  Termos de Serviço
                </a>
              </li>
              <li>
                <a href="#" class="text-slate-400 hover:text-emerald-400 transition-colors text-sm">
                  Política de Privacidade
                </a>
              </li>
            </ul>
          </div>
        </div>

        <!-- Bottom Footer -->
        <div class="border-t border-slate-800 pt-8">
          <div class="flex flex-col md:flex-row items-center justify-between gap-4">
            <p class="text-slate-500 text-sm text-center md:text-left">
              © 2024 BolãoZinho. Todos os direitos reservados.
            </p>
            <div class="flex items-center gap-4">
              <a href="#" class="text-slate-400 hover:text-emerald-400 transition-colors">
                <span class="sr-only">Instagram</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-instagram-icon lucide-instagram"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
              </a>
              <a href="#" class="text-slate-400 hover:text-emerald-400 transition-colors">
                <span class="sr-only">LinkedIn</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-linkedin-icon lucide-linkedin"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
/* Animações customizadas */
@keyframes gradient-shift {
  0%, 100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}

/* Efeito de brilho no hover dos botões */
.group:hover {
  animation: gradient-shift 3s ease infinite;
}
</style>