<script lang="ts">
  import { ArrowLeft } from "lucide-svelte";
  import HeaderPage from "../components/common/header-page.svelte";
  import FormDtsen from "../components/dtsen/form-dtsen.svelte";
  import { desilMenuPath, desilProcessSteps } from "../constants/desil";
  import { openInternalLink } from "../lib/utils";
  import type { NavigationProps } from "../types/components";

  let { navigate }: NavigationProps = $props();
</script>

<HeaderPage title="Pengajuan Perbaikan Desil" />

<section class="bg-base pt-4 pb-12 md:pt-6 md:pb-16">
  <div class="page-container mb-3 max-w-7xl">
    <a
      class="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-bps-orange-text underline-offset-4 hover:underline"
      href={desilMenuPath}
      onclick={(event) => openInternalLink(event, desilMenuPath, navigate)}
    >
      <ArrowLeft class="size-4" aria-hidden="true" />
      Kembali ke pilihan akses DTSEN
    </a>
  </div>
  <div
    class="page-container grid max-w-7xl items-start gap-5 xl:grid-cols-[330px_minmax(0,1fr)]"
  >
    <aside
      class="rounded-lg border border-border-default bg-surface p-5 xl:sticky xl:top-32"
    >
      <h2 class="mb-2 text-[1rem] font-bold text-ink">Alur pengajuan</h2>
      <ol class="my-4 list-decimal space-y-2 pl-5">
        {#each desilProcessSteps as step}
          <li>{step}</li>
        {/each}
      </ol>
    </aside>

    <FormDtsen />
  </div>
</section>
