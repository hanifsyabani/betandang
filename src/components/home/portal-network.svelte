<script lang="ts">
  import { portalNetworkCenter as center } from "../../constants/prototype";
  import { toneClasses } from "../../constants/styles";
  import type { PortalNetworkProps } from "../../types/components";
  import type { PortalTopic } from "../../types/prototype";
  import { interactive, reveal } from "../../lib/motion.svelte";

  let { topics, navigate }: PortalNetworkProps = $props();

  function linkEnd(topic: PortalTopic) {
    return { x: topic.x + (topic.x < center.x ? 96 : -96), y: topic.y };
  }

  function linkPath(topic: PortalTopic) {
    const end = linkEnd(topic);
    const midX = center.x + (end.x - center.x) * 0.42;
    return `M ${center.x} ${center.y} C ${midX} ${center.y}, ${midX} ${end.y}, ${end.x} ${end.y}`;
  }

  function openRoute(event: MouseEvent, path: string) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(path);
  }
</script>

<nav {@attach reveal(0.16)} class="relative mt-[clamp(0rem,30svh-12rem,2.5rem)] grid w-full max-w-205 grid-cols-2 gap-2 min-[360px]:gap-3 min-[360px]:pt-2 sm:mt-10 lg:block lg:aspect-900/340" aria-label="Layanan Pojok BPS Muba">
  <svg class="absolute inset-0 hidden size-full overflow-visible lg:block" viewBox="0 0 900 340" aria-hidden="true">
    {#each topics as topic}
      {@const end = linkEnd(topic)}
      <path class={["fill-none stroke-(--tone-color)/60 stroke-[1.2]", toneClasses[topic.tone]]} stroke-dasharray="3 5" stroke-linecap="round" d={linkPath(topic)} />
      <circle class={["fill-(--tone-color)", toneClasses[topic.tone]]} cx={end.x} cy={end.y} r="3.5" />
    {/each}
  </svg>

  <a {@attach interactive(3)} href="/statistik-data" class="relative col-span-full flex min-h-14 items-center justify-center gap-3 rounded-lg border border-bps-sky/60 bg-ink-soft px-4 py-2 text-inverse shadow-md transition-colors hover:border-bps-sky hover:bg-ink-line min-[360px]:min-h-16 lg:absolute lg:top-[49.4%] lg:left-1/2 lg:w-56 lg:-translate-x-1/2 lg:-translate-y-1/2" onclick={(event) => openRoute(event, "/statistik-data")}>
    <strong class="text-base font-bold">Tandang Peh</strong>
  </a>

  {#each topics as topic}
    <a
      {@attach interactive(3)}
      href={topic.path}
      target={topic.external ? "_blank" : undefined}
      rel={topic.external ? "noopener noreferrer" : undefined}
      class={[
        "relative grid min-h-14 min-w-0 grid-cols-[24px_1fr] items-center gap-x-1.5 rounded-lg border border-transparent bg-ink-soft p-2 text-left text-inverse shadow-md transition-colors hover:border-(--tone-color)/60 hover:bg-ink-line",
        "min-[360px]:min-h-16 min-[360px]:grid-cols-[32px_1fr] min-[360px]:gap-x-2.5 min-[360px]:p-2.5",
        "lg:absolute lg:top-(--node-y) lg:left-(--node-x) lg:min-h-14.5 lg:w-40.5 lg:-translate-x-1/2 lg:-translate-y-1/2",
        toneClasses[topic.tone],
      ]}
      style={`--node-x: ${(topic.x / 900) * 100}%; --node-y: ${(topic.y / 340) * 100}%`}
      onclick={topic.external ? undefined : (event) => openRoute(event, topic.path)}
    >
      <span class="row-span-2 grid aspect-square w-full place-items-center rounded-full bg-(--tone-color)" aria-hidden="true">
        <img src={`/icons/${topic.icon}.svg`} class="size-3.5 min-[360px]:size-4.5" alt="" />
      </span>
      <strong class="text-[0.6875rem] leading-tight font-bold text-portal-text min-[360px]:text-xs">{topic.label}</strong>
      <small class="text-[0.66rem] leading-tight text-portal-muted">{topic.helper}</small>
      {#if topic.external}<span class="sr-only"> (membuka tab baru)</span>{/if}
    </a>
  {/each}
</nav>
