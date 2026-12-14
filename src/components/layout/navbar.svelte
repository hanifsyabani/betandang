<script lang="ts">
  import { Search, WifiOff } from "lucide-svelte";
  import { MediaQuery } from "svelte/reactivity";
  import { online } from "svelte/reactivity/window";
  import InstallApp from "../common/install-app.svelte";
  import MobileNavigation from "./mobile-navigation.svelte";
  import { navItems } from "../../constants/navigation";
  import type { NavbarProps } from "../../types/components";
  import { interactive } from "../../lib/motion.svelte";
  import { isActivePath, openInternalLink } from "../../lib/utils";

  let {
    currentPath,
    currentDate,
    isNavbarScrolled = false,
    searchDialogOpen = $bindable(false),
    navigate,
    showToast,
  }: NavbarProps = $props();

  const desktop = new MediaQuery("(min-width: 80rem)");
  let installer: InstallApp;
  let installed = $state(false);
</script>

<InstallApp bind:this={installer} bind:installed />

<header
  class={[
    "sticky top-0 z-50 border-b border-ink-line pb-2 pt-[calc(0.5rem_+_env(safe-area-inset-top))] bg-ink text-portal-body transition-shadow",
    isNavbarScrolled && "shadow-md",
  ]}
>
  <div class="max-w-7xl mx-auto">
    <div class="flex min-h-17 items-center justify-between gap-4 px-4 md:min-h-16 xl:px-0">
      <a href="/" aria-label="Beranda Betandang" onclick={(event) => openInternalLink(event, "/", navigate)}>
        <img src="/logo.png" alt="Betandang" class="w-40 rounded-md object-contain" />
      </a>

      <div class="flex shrink-0 items-center gap-2.5">
        <button
          {@attach interactive()}
          type="button"
          class="inline-flex min-h-11 min-w-11 items-center justify-center gap-3 rounded-lg text-sm text-portal-body hover:bg-ink-line md:min-h-10 md:min-w-62.5 md:justify-between md:border md:border-ink-line md:bg-ink-soft md:px-3"
          onclick={() => (searchDialogOpen = true)}
          aria-label="Buka pencarian"
        >
          <Search class="size-5.5 md:hidden" aria-hidden="true" />
          <span class="hidden md:inline">Cari topik data</span>
          <kbd
            class="hidden min-w-13.5 rounded-md border border-inverse/15 px-1.5 py-0.5 text-[0.7rem] font-bold text-portal-text md:inline"
            >Ctrl K</kbd
          >
        </button>
        <div
          class="hidden items-center rounded-lg border border-ink-line bg-ink-soft p-0.5 md:inline-flex"
          aria-label="Pilihan bahasa"
        >
          <button
            type="button"
            class="min-h-8 min-w-9 rounded-md bg-bps-sky/20 text-xs font-bold text-portal-text"
            onclick={() => showToast("Bahasa Indonesia aktif.")}>ID</button
          >
          <button
            type="button"
            class="min-h-8 min-w-9 rounded-md text-xs font-bold text-portal-muted hover:text-portal-text"
            onclick={() => showToast("Versi bahasa Inggris belum tersedia.")}
            >EN</button
          >
        </div>
      </div>
    </div>

    <div class="hidden border-t border-ink-line xl:block">
      <nav
        class=" flex min-h-11.5 items-center justify-between gap-4"
        aria-label="Navigasi utama"
      >
        <ul class="flex items-center gap-1">
          {#each navItems as item}
            <li>
              <a
                href={item.path}
                class="inline-flex min-h-9.5 items-center border-b-2 border-transparent px-3 text-sm font-bold whitespace-nowrap text-portal-muted transition-colors hover:border-bps-sky hover:text-portal-text aria-[current=page]:border-bps-sky aria-[current=page]:text-portal-text"
                aria-current={isActivePath(currentPath, item.path) ? "page" : undefined}
                onclick={(event) => openInternalLink(event, item.path, navigate)}
              >
                {item.label}
              </a>
            </li>
          {/each}
        </ul>
        <span class="text-xs text-portal-muted">{currentDate}</span>
      </nav>
    </div>
  </div>

  {#if online.current === false}
    <div class="mt-2 flex items-center justify-center gap-2 bg-bps-orange-light px-4 py-2 text-xs font-medium text-ink" role="status">
      <WifiOff class="size-4 shrink-0" aria-hidden="true" />
      Anda offline. Data yang ditampilkan berasal dari salinan terakhir.
    </div>
  {/if}
</header>

{#if !desktop.current}
  <MobileNavigation
    {currentPath}
    {navigate}
    onInstall={installed ? undefined : () => void installer.install()}
  />
{/if}
