<script lang="ts">
  import { BadgeCheck, Download, House, Map, Trophy, UserRoundCog } from "lucide-svelte";
  import * as Dialog from "$lib/components/ui/dialog/index.js";
  import { mobileNavItems } from "../../constants/navigation";
  import { isActivePath, openInternalLink } from "../../lib/utils";
  import type { MobileNavigationProps } from "../../types/components";

  let { currentPath, navigate, onInstall }: MobileNavigationProps = $props();
  let menuOpen = $state(false);
  const icons = { house: House, badge: BadgeCheck, trophy: Trophy, map: Map };

  function selectPage(path: string) {
    menuOpen = false;
    navigate(path);
  }
</script>

<Dialog.Root bind:open={menuOpen}>
  <nav
    id="mobile-navigation"
    aria-label="Navigasi seluler"
    class="fixed bottom-(--mobile-nav-bottom) left-1/2 z-50 flex h-14 w-[85%] max-w-84 -translate-x-1/2 items-center rounded-full border border-portal-accent/20 bg-ink-deep px-2.5 text-inverse shadow-md"
  >
    {#each mobileNavItems as { route, icon } (route.path)}
      {@const Icon = icons[icon]}
      {@const active = isActivePath(currentPath, route.path)}
      <a
        href={route.path}
        title={route.label}
        aria-label={route.label}
        aria-current={active ? "page" : undefined}
        class="group grid h-full flex-1 place-items-center rounded-full focus-visible:-outline-offset-4 focus-visible:outline-inverse"
        onclick={(event) => openInternalLink(event, route.path, navigate)}
      >
        <span
          class={[
            "grid h-9 w-12 max-w-full place-items-center rounded-full transition-colors",
            active ? "bg-bps-sky" : "group-hover:bg-ink-line",
          ]}
        >
          <Icon
            aria-hidden="true"
            class="size-5.5"
            fill={active && icon === "house" ? "currentColor" : "none"}
            strokeWidth={active ? 2.4 : 2}
          />
        </span>
      </a>
    {/each}
    <Dialog.Trigger
      aria-label="Buka menu"
      title="Menu Betandang"
      class="group grid h-full flex-1 place-items-center rounded-full focus-visible:-outline-offset-4 focus-visible:outline-inverse"
    >
      <span class="grid h-9 w-12 max-w-full place-items-center rounded-full transition-colors group-hover:bg-ink-line">
        <UserRoundCog class="size-5.5" aria-hidden="true" />
      </span>
    </Dialog.Trigger>
  </nav>

  <Dialog.Content class="top-auto bottom-(--mobile-nav-bottom) max-h-[calc(100dvh-var(--mobile-nav-bottom)-1rem)] translate-y-0 gap-3 rounded-2xl p-5">
    <Dialog.Title class="pr-10 text-lg font-bold text-ink">Menu Betandang</Dialog.Title>
    <Dialog.Description class="sr-only">Pilih halaman yang ingin dibuka.</Dialog.Description>
    <div class="grid gap-1">
      {#each mobileNavItems as { route, icon } (route.path)}
        {@const Icon = icons[icon]}
        <a
          href={route.path}
          aria-current={isActivePath(currentPath, route.path) ? "page" : undefined}
          class="flex min-h-12 items-center gap-3 rounded-lg px-3 text-sm font-medium text-body hover:bg-base aria-[current=page]:bg-bps-sky-light aria-[current=page]:font-semibold aria-[current=page]:text-bps-sky-text"
          onclick={(event) => openInternalLink(event, route.path, selectPage)}
        >
          <Icon class="size-5" aria-hidden="true" />
          {route.label}
        </a>
      {/each}
    </div>
    {#if onInstall}
      <button
        type="button"
        class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-bps-sky-text px-3 text-sm font-bold text-inverse hover:bg-bps-sky-hover"
        onclick={() => {
          menuOpen = false;
          onInstall?.();
        }}
      >
        <Download class="size-4" aria-hidden="true" />
        Install APK
      </button>
    {/if}
  </Dialog.Content>
</Dialog.Root>
