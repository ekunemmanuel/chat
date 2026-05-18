import { createApp } from "vue";
import "@chat/ui/global.css";
import { convexVue } from "@chat/ui/convex";
import App from "./App.vue";

const app = createApp(App);

app.use(convexVue, {
  url: import.meta.env.VITE_CONVEX_URL,
});

app.mount("#app");
