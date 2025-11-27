import { createRouter, createWebHistory } from "vue-router";
import RegisterView from "../views/auth/RegisterView.vue";
import VerifyOtp from "../views/auth/VerifyOtp.vue";
import HomeView from "../views/HomeView.vue";
import { useUserStore } from "../stores/user";
import LoginView from "@/views/auth/LoginView.vue";
import CreateSeller from "@/views/pages/seller/CreateSeller.vue";
import MyPool from "@/views/pages/pool/MyPool.vue";
import PoolCreate from "@/views/pages/pool/PoolCreate.vue";
import PoolShow from "@/views/pages/pool/PoolShow.vue";
import BetStore from "@/views/pages/bet/BetStore.vue";
import MyBet from "@/views/pages/bet/MyBet.vue";
import GameIndex from "@/views/pages/game/GameIndex.vue";
import GameStore from "@/views/pages/game/GameStore.vue";
import GameEdit from "@/views/pages/game/GameEdit.vue";

const routes = [
  { 
    path: "/register",
    name: "register",
    component: RegisterView
  },

  {
    path: "/login",
    name: "login",
    component: LoginView 
  },

  {
    path: "/verify-otp",
    name: "verify-otp",
    component: VerifyOtp 
  },

  {
    path: "/",
    name: "home",
    component: HomeView 
  }, 

  {
    path: "/atualizar-cadastro",
    name: "seller-create",
    component: CreateSeller,
    meta: { requiresAuth: true }
  },

  {
    path: "/criar-bolao",
    name: "create-pool",
    component: PoolCreate,
    meta: { requiresAuth: true }
  },

  {
    path: "/admin/ver-bolao/:id",
    name: "show-pool",
    component: PoolShow,
    meta: { requiresAuth: true }
  },

  {
    path: "/admin/meus-boloes",
    name: "seller-my-pools",
    component: MyPool,
    meta: { requiresAuth: true }
  },

  {
    path: "/bolao/:id/apostar",
    name: "pool-bet-store",
    component: BetStore,
    meta: { requiresAuth: true }
  },

  {
    path: "/meus-palpites",
    name: "consumer-my-bets",
    component: MyBet,
    meta: { requiresAuth: true }
  },

  {
    path: "/lista/jogos",
    name: "get-games",
    component: GameIndex,
    meta: { requiresAuth: true }
  },

  {
    path: "/jogos/criar-jogos",
    name: "add-games",
    component: GameStore,
    meta: { requiresAuth: true }
  },

  {
    path: "/admin/jogo/:id/editar",
    name: "game-edit",
    component: GameEdit,
    meta: { requiresAuth: true }
  },

];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Protege rotas autenticadas
router.beforeEach((to, from, next) => {
  const store = useUserStore();
  if (to.meta.requiresAuth && !store.token) {
    next({ name: "login" });
  } else {
    next();
  }
});

export default router;
