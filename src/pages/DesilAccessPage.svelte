<script lang="ts">
  import { ArrowRight, ArrowUpRight, ClipboardCheck, UserRound } from "lucide-svelte";
  import { online } from "svelte/reactivity/window";
  import HeaderPage from "../components/common/header-page.svelte";
  import { desilAccessItems as items } from "../constants/desil";
  import { toneClasses } from "../constants/styles";
  import { openInternalLink } from "../lib/utils";
  import type { NavigationProps } from "../types/components";

  let { navigate }: NavigationProps = $props();

  const icons = { "user-round": UserRound, "clipboard-check": ClipboardCheck };
</script>

<HeaderPage
  title="Pengajuan Perbaikan Desil"
  desc="Pilih akses DTSEN untuk melanjutkan pengajuan."
/>

<nav
  class="page-container grid max-w-xl grid-cols-1 gap-5 py-8 sm:py-12 md:max-w-5xl md:grid-cols-2 md:gap-6 lg:gap-8 lg:py-20"
  aria-label="Pilihan akses DTSEN"
>
  {#each items as item (item.to)}
    {@const Icon = icons[item.icon]}
    {@const Arrow = item.external ? ArrowUpRight : ArrowRight}
    {@const unavailable = item.external && online.current === false}
    <a
      data-access-card={item.accent}
      href={unavailable ? undefined : item.to}
      aria-disabled={unavailable || undefined}
      target={item.external && !unavailable ? "_blank" : undefined}
      rel={item.external ? "noopener noreferrer" : undefined}
      onclick={item.external ? undefined : (event) => openInternalLink(event, item.to, navigate)}
      class={[
        "group @container relative isolate flex aspect-[1.92] min-h-44 w-full min-w-0 items-center overflow-hidden rounded-3xl",
        "border border-(--tone-border) bg-linear-to-br from-surface to-(--tone-light) shadow-sm",
        unavailable ? "cursor-not-allowed" : "transition-[border-color,box-shadow] hover:border-(--tone-color) hover:shadow-md",
        "focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-(--tone-text)",
        toneClasses[item.accent === "blue" ? "sky" : "orange"],
      ]}
    >
      <span class="flex w-[62%] flex-col items-start pl-[8%]">
        <strong class="text-[clamp(1.625rem,8cqw,2.5rem)] leading-tight font-extrabold tracking-tight text-ink">
          {item.title}
        </strong>
        <span class="mt-1 text-[clamp(0.8125rem,3.25cqw,1rem)] font-medium wrap-anywhere text-body">
          {item.external ? new URL(item.to).hostname : "Pojok BPS Muba"}
        </span>
        {#if unavailable}
          <span class="mt-[7cqw] text-sm font-semibold text-(--tone-text)">Perlu internet</span>
        {:else}
          <span class="mt-[7cqw] inline-flex items-center gap-2 text-sm font-semibold text-(--tone-text) underline-offset-4 group-hover:underline group-focus-visible:underline">
            {item.external ? "Buka di tab baru" : "Buka formulir"}
            <Arrow class="size-5 shrink-0" aria-hidden="true" />
          </span>
        {/if}
      </span>

      <svg
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-0 bottom-0 -z-10 w-full fill-current text-(--tone-color)"
        viewBox="0 0 500 145"
      >
        <path opacity=".12" d="M0 119C167 166 319 44 500 5V145H0Z" />
        <path opacity=".18" d="M80 145C270 120 388 160 500 58V145Z" />
      </svg>
      <span
        aria-hidden="true"
        class="pointer-events-none absolute right-[8%] grid aspect-[4/5] w-[27%] rotate-8 place-items-center rounded-[3cqw] bg-(--tone-color)/20 text-(--tone-color)"
      >
        <span class="absolute inset-0 flex -translate-x-[6%] -translate-y-[6%] -rotate-12 flex-col items-center justify-center gap-[2.5cqw] rounded-[3cqw] border-2 border-(--tone-color)/70 bg-surface shadow-sm">
          <Icon class="size-[15cqw] fill-(--tone-light)" strokeWidth={1.7} />
          <span class="h-[1.4cqw] w-3/5 rounded-full bg-current/55"></span>
          <span class="h-[1.4cqw] w-2/5 rounded-full bg-current/25"></span>
        </span>
      </span>
    </a>
  {/each}
</nav>
