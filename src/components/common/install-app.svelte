<script lang="ts">
  import { onMount } from "svelte";
  import { online } from "svelte/reactivity/window";
  import { Download } from "lucide-svelte";
  import * as AlertDialog from "$lib/components/ui/alert-dialog/index.js";
  import { Button } from "$lib/components/ui/button/index.js";
  import type { InstallDialogProps, InstallPromptEvent } from "../../types/pwa";

  let { installed = $bindable(false) }: InstallDialogProps = $props();
  const invitationKey = "betandang.install-invitation-seen";
  const isAppleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let open = $state(false);
  let instructions = $state(false);
  let pending = $state.raw<InstallPromptEvent | null>(null);

  onMount(() => {
    const standalone = window.matchMedia("(display-mode: standalone)");
    installed = standalone.matches || ("standalone" in navigator && navigator.standalone === true);
    if (installed) return;

    function capturePrompt(event: Event) {
      event.preventDefault();
      pending = event as InstallPromptEvent;
    }

    function markInstalled() {
      installed = true;
      pending = null;
      open = false;
    }

    function displayChanged(event: MediaQueryListEvent) {
      if (event.matches) markInstalled();
    }

    window.addEventListener("beforeinstallprompt", capturePrompt);
    window.addEventListener("appinstalled", markInstalled);
    standalone.addEventListener("change", displayChanged);
    if (navigator.onLine) {
      for (const storage of ["localStorage", "sessionStorage"] as const) {
        try {
          if (!window[storage].getItem(invitationKey)) {
            window[storage].setItem(invitationKey, "1");
            open = true;
          }
          break;
        } catch {
          // If persistent storage is blocked, try once per session instead.
        }
      }
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", capturePrompt);
      window.removeEventListener("appinstalled", markInstalled);
      standalone.removeEventListener("change", displayChanged);
    };
  });

  export async function install() {
    if (installed) return;
    const prompt = pending;
    if (prompt && navigator.onLine) {
      pending = null;
      open = false;
      try {
        await prompt.prompt();
        await prompt.userChoice;
        return;
      } catch {
        // Some browsers withdraw an earlier prompt. Offer their manual steps.
      }
    }
    instructions = true;
    open = true;
  }
</script>

<AlertDialog.Root bind:open>
  <AlertDialog.Content class="justify-items-center gap-3 p-5 text-center sm:p-7">
    <img src="/pwa/icon-192.png" alt="" width="64" height="64" class="mb-1 rounded-2xl" />
    <AlertDialog.Title class="text-xl font-bold tracking-tight text-ink">
      {instructions ? "Cara memasang Betandang" : "Pasang Betandang?"}
    </AlertDialog.Title>
    <AlertDialog.Description class="text-sm leading-relaxed text-body">
      {#if online.current === false}
        Sambungkan perangkat ke internet untuk memasang Betandang.
      {:else if !instructions}
        Buka Betandang dari layar utama. Statistik dan kegiatan yang sudah tersimpan bisa dibaca tanpa internet.
      {:else if isAppleMobile}
        Buka Betandang di Safari, ketuk <strong>Bagikan</strong>, lalu pilih
        <strong>Tambah ke Layar Utama</strong> dan ketuk <strong>Tambah</strong>.
      {:else}
        Buka menu browser dan pilih <strong>Instal aplikasi</strong> atau
        <strong>Tambahkan ke layar utama</strong>. Jika pilihan ini belum tersedia,
        coba buka Betandang di Chrome atau Edge.
      {/if}
    </AlertDialog.Description>
    <div class="mt-2 flex w-full flex-wrap justify-center gap-2">
      <AlertDialog.Cancel class="min-h-11 flex-1">
        {instructions ? "Tutup" : "Nanti"}
      </AlertDialog.Cancel>
      {#if online.current !== false && (!instructions || pending)}
        <Button class="min-h-11 flex-1 gap-2" onclick={install}>
          <Download class="size-4" aria-hidden="true" />
          {pending || !isAppleMobile ? "Pasang" : "Cara pasang"}
        </Button>
      {/if}
    </div>
  </AlertDialog.Content>
</AlertDialog.Root>
