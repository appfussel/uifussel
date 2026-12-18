<script lang="ts" module>
  /** A package the app ships, as `scripts/licenses.mjs` lists it. */
  export type LicensedPackage = { name: string; version: string; license: string; url: string | null; source: "npm" | "cargo" };
  /** Work the app builds on that is not a package of its own, like vendored code or a palette. */
  export type Credit = { name: string; text: string; license: string; url?: string };
  export type AboutLink = { label: string; url: string };
</script>

<script lang="ts">
  import { getTauriVersion, getVersion } from "@tauri-apps/api/app";
  import type { Snippet } from "svelte";
  import { CopyIcon, ExternalIcon, InfoIcon, LicenseIcon, PackageIcon, SearchIcon, ThanksIcon } from "../lib/icons";
  import Icon from "./Icon.svelte";
  import SettingsCard from "./SettingsCard.svelte";

  /** The Info page: what the app is, its version and license, what it builds on and the licenses of everything it ships. */
  let {
    name,
    logo,
    description,
    license,
    licenseText,
    links = [],
    credits = [],
    packages,
    versions,
    onOpen,
  }: {
    name: string;
    logo?: string;
    description: string;
    /** The SPDX id of the app's own license. */
    license: string;
    /** The full text, shown folded under the license. */
    licenseText?: string;
    links?: AboutLink[];
    credits?: Credit[];
    packages: LicensedPackage[];
    /** More rows next to the app and Tauri version, like the version of a tool the app runs. */
    versions?: Snippet;
    onOpen: (url: string) => void;
  } = $props();

  /** Work every app with this look builds on. */
  const SHARED_CREDITS: Credit[] = [
    { name: "Catppuccin", text: "The color palette, in all four flavors", license: "MIT", url: "https://catppuccin.com" },
    { name: "Lucide", text: "The icons", license: "ISC", url: "https://lucide.dev" },
  ];

  let version = $state("");
  let tauri = $state("");
  getVersion().then((v) => (version = v));
  getTauriVersion().then((v) => (tauri = v));

  let showLicense = $state(false);
  let filter = $state("");
  let source = $state<"all" | "npm" | "cargo">("all");

  const shown = $derived.by(() => {
    const words = filter.toLowerCase().split(/\s+/).filter(Boolean);
    return packages.filter(
      (p) => (source === "all" || p.source === source) && words.every((w) => `${p.name} ${p.version} ${p.license}`.toLowerCase().includes(w)),
    );
  });
  /** How many packages carry each license, most used first. */
  const byLicense = $derived(
    [...packages.reduce((m, p) => m.set(p.license, (m.get(p.license) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]),
  );
  const count = (s: "npm" | "cargo") => packages.filter((p) => p.source === s).length;

  const copyVersions = () => navigator.clipboard.writeText(`${name} ${version}\nTauri ${tauri}\n${navigator.userAgent}`);
</script>

<div class="page settings about">
  <div class="settings-column">
    <section class="about-head">
      {#if logo}<img class="about-logo" src={logo} alt="" draggable="false" />{/if}
      <div class="about-title">
        <h1>{name}</h1>
        <p>{description}</p>
        {#if links.length}
          <div class="about-links">
            {#each links as link (link.url)}
              <button class="link" onclick={() => onOpen(link.url)}><Icon of={ExternalIcon} size={12} /> {link.label}</button>
            {/each}
          </div>
        {/if}
      </div>
    </section>

    <SettingsCard id="about.version" title="Version" icon={InfoIcon}>
      {#snippet actions()}
        <button class="icon" title="Copy for a bug report" onclick={copyVersions}><Icon of={CopyIcon} size={14} /></button>
      {/snippet}
      <div class="settings-item">
        <div class="settings-label"><span>{name}</span></div>
        <div class="settings-control end"><code>{version}</code></div>
      </div>
      <div class="settings-item">
        <div class="settings-label"><span>Tauri</span></div>
        <div class="settings-control end"><code>{tauri}</code></div>
      </div>
      {@render versions?.()}
    </SettingsCard>

    <SettingsCard id="about.license" title="License" icon={LicenseIcon}>
      <div class="settings-item">
        <div class="settings-label">
          <span>{license}</span>
          <span class="settings-hint">{name} is free software: you can use, study, share and change it under the terms of this license.</span>
        </div>
        {#if licenseText}
          <div class="settings-control end">
            <button onclick={() => (showLicense = !showLicense)}>{showLicense ? "Hide text" : "Show text"}</button>
          </div>
        {/if}
      </div>
      {#if showLicense && licenseText}<pre class="about-license-text">{licenseText}</pre>{/if}
    </SettingsCard>

    <SettingsCard id="about.credits" title="Built on" icon={ThanksIcon}>
      {#each [...credits, ...SHARED_CREDITS] as c (c.name)}
        <div class="settings-item">
          <div class="settings-label">
            <span>{c.name}</span>
            <span class="settings-hint">{c.text}</span>
          </div>
          <div class="settings-control end about-credit">
            <span class="about-license">{c.license}</span>
            {#if c.url}
              {@const url = c.url}
              <button class="icon" title={url} onclick={() => onOpen(url)}><Icon of={ExternalIcon} size={14} /></button>
            {/if}
          </div>
        </div>
      {/each}
    </SettingsCard>

    <SettingsCard id="about.packages" title="Third-party licenses" icon={PackageIcon} collapsed>
      <div class="settings-item stacked">
        <div class="settings-label">
          <span>{packages.length} packages</span>
          <span class="settings-hint">
            Everything {name} ships: {count("cargo")} Rust crates and {count("npm")} npm packages, each under its own license.
          </span>
        </div>
        <div class="about-license-counts">
          {#each byLicense as [l, n] (l)}
            <button class="about-license" class:active={filter === l} onclick={() => (filter = filter === l ? "" : l)}>{l} <span>{n}</span></button>
          {/each}
        </div>
      </div>
      <div class="about-filter">
        <label class="search-box">
          <Icon of={SearchIcon} size={14} />
          <input placeholder="Filter by name, version or license" bind:value={filter} />
        </label>
        <div class="segmented">
          <button class:active={source === "all"} onclick={() => (source = "all")}>All</button>
          <button class:active={source === "cargo"} onclick={() => (source = "cargo")}>Rust</button>
          <button class:active={source === "npm"} onclick={() => (source = "npm")}>npm</button>
        </div>
      </div>
      <div class="about-packages">
        {#each shown as p (`${p.source}:${p.name}@${p.version}`)}
          {@const url = p.url}
          <div class="about-package">
            <span class="ellipsis"><strong>{p.name}</strong> <span class="muted">{p.version}</span></span>
            <span class="about-package-source">{p.source === "cargo" ? "Rust" : "npm"}</span>
            <span class="about-license ellipsis" title={p.license}>{p.license}</span>
            {#if url}
              <button class="icon" title={url} onclick={() => onOpen(url)}><Icon of={ExternalIcon} size={12} /></button>
            {:else}
              <span></span>
            {/if}
          </div>
        {:else}
          <p class="settings-hint about-none">No package matches.</p>
        {/each}
      </div>
    </SettingsCard>
  </div>
</div>
