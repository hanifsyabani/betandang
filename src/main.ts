import "./app.css";
import App from "./App.svelte";
import { mount } from "svelte";

const app = mount(App, {
  target: document.getElementById("app")!
});

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js", { type: "module", updateViaCache: "none" })
    .catch((error) => console.warn("Mode offline Betandang belum tersedia.", error));
}

export default app;
