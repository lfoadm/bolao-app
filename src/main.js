import "./assets/main.css";

import { createApp } from "vue";
import { createPinia } from "pinia";
import piniaPersistedstate from "pinia-plugin-persistedstate";

import App from "./App.vue";
import router from "./router";

const app = createApp(App);

// cria o Pinia
const pinia = createPinia();

// habilita persistência
pinia.use(piniaPersistedstate);

// registra Pinia e Router no app
app.use(pinia);
app.use(router);

app.mount("#app");
