import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import App from "./App.vue";
import { FAQ_ITEMS } from "./data/faq.js";

export async function render() {
  const app = createSSRApp(App);
  const html = await renderToString(app);
  return { html, faqItems: FAQ_ITEMS };
}
