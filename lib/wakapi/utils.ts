export function formatSeconds(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const secs = Math.floor(totalSeconds % 60)

  if (hours === 0 && minutes === 0) {
    return `${secs} sec`
  }
  if (hours === 0) {
    return secs > 0 ? `${minutes} min ${secs} sec` : `${minutes} min`
  }
  const parts = [`${hours} hr`, `${minutes} min`]
  if (secs > 0) parts.push(`${secs} sec`)
  return parts.join(" ")
}

export function formatSecondsCompact(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const secs = Math.floor(totalSeconds % 60)

  if (hours === 0 && minutes === 0) {
    return `${secs}s`
  }
  if (hours === 0) {
    return secs > 0 ? `${minutes}m ${secs}s` : `${minutes}m`
  }
  return `${hours}h ${minutes}m`
}

export function formatSecondsDigital(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const secs = Math.floor(totalSeconds % 60)
  return `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
}

export function formatPercent(percent: number): string {
  return `${Math.round(percent)}%`
}

export function getTimeOfDay(): string {
  const hour = new Date().getHours()
  if (hour < 12) return "morning"
  if (hour < 17) return "afternoon"
  return "evening"
}

const LANGUAGE_COLORS: Record<string, string> = {
  // Web fundamentals
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  HTML: "#e34c26",
  CSS: "#563d7c",
  SCSS: "#c6538c",
  Sass: "#a53b70",
  Less: "#1d365d",
  Stylus: "#ff6347",

  // JS/TS ecosystem
  JSX: "#f1e05a",
  TSX: "#3178c6",
  Vue: "#41b883",
  Svelte: "#ff3e00",
  Astro: "#ff5a03",
  CoffeeScript: "#244776",

  // Systems & compiled
  Rust: "#dea584",
  Go: "#00ADD8",
  C: "#555555",
  "C++": "#f34b7d",
  "C#": "#178600",
  Java: "#b07219",
  Kotlin: "#A97BFF",
  Scala: "#c22d40",
  Groovy: "#4298b8",
  Clojure: "#db5855",

  // Scripting
  Python: "#3572A5",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Perl: "#0298c3",
  Lua: "#000080",
  R: "#198ce7",
  Julia: "#a270ba",
  Elixir: "#6e4a7e",
  Erlang: "#B83998",
  Haskell: "#5e5086",

  // Mobile
  Swift: "#F05138",
  Dart: "#00B4AB",
  "Objective-C": "#438eff",
  "Objective-C++": "#6866fb",

  // Shell & scripting
  Shell: "#89e051",
  Bash: "#89e051",
  Zsh: "#89e051",
  PowerShell: "#012456",
  Fish: "#4aae47",
  Makefile: "#427819",
  Batchfile: "#C1F12E",

  // Data & config
  JSON: "#292929",
  JSONC: "#292929",
  YAML: "#cb171e",
  TOML: "#9c4221",
  XML: "#0060ac",
  CSV: "#237346",
  INI: "#d1dbe0",
  Dotenv: "#e5d559",

  // Markup & docs
  Markdown: "#083fa1",
  MDX: "#fcb32c",
  LaTeX: "#3D6117",
  reStructuredText: "#141414",
  AsciiDoc: "#73a0c5",

  // Database
  SQL: "#e38c00",
  PLSQL: "#dad8d8",
  PLpgSQL: "#336790",
  GraphQL: "#e10098",
  Prisma: "#0c344b",

  // DevOps & infra
  Docker: "#384d54",
  Dockerfile: "#384d54",
  Terraform: "#7b42bc",
  HCL: "#844fba",
  Nix: "#7e7eff",
  Puppet: "#302B6D",
  Ansible: "#1A1918",

  // Misc
  Zig: "#ec915c",
  Nim: "#ffc200",
  OCaml: "#3be133",
  "F#": "#b845fc",
  "Visual Basic": "#945db7",
  Assembly: "#6E4C13",
  WASM: "#04133b",
  WebAssembly: "#04133b",
  Solidity: "#AA6746",
  Vyper: "#2980b9",
  GLSL: "#5686a5",
  HLSL: "#aace60",
  Cuda: "#3A4E3A",
  V: "#4f87c4",
  D: "#ba595e",
  Ada: "#02f88c",
  Fortran: "#4d41b1",
  COBOL: "#fcd846",
  Pascal: "#E3F171",
  Delphi: "#B0CE4E",
  Apex: "#1797c0",
  ABAP: "#E8274B",
  Hack: "#878787",
  Tcl: "#e4cc98",
  Racket: "#3c5caa",
  Scheme: "#1e4aec",
  "Common Lisp": "#3fb68b",
  "Emacs Lisp": "#c065db",
  Vala: "#a56de2",
  Crystal: "#000100",
  Raku: "#0000fb",
  Prolog: "#74283c",
  Matlab: "#e16737",
  SAS: "#B34936",
  Stata: "#1a5f91",
  VHDL: "#adb2cb",
  Verilog: "#b2b7f8",
  SystemVerilog: "#DAE1C2",

  Other: "#8b8b8b",
}

const CHART_COLORS = [
  "var(--color-chart-4)",
  "var(--color-chart-3)",
  "var(--color-chart-2)",
  "var(--color-chart-1)",
  "var(--color-chart-5)",
  "#6366f1",
  "#ec4899",
  "#14b8a6",
  "#f59e0b",
  "#84cc16",
]

const LANGUAGE_COLORS_LOWER = Object.fromEntries(
  Object.entries(LANGUAGE_COLORS).map(([k, v]) => [k.toLowerCase(), v])
)

export function getLanguageColor(language: string): string {
  return LANGUAGE_COLORS[language]
    ?? LANGUAGE_COLORS_LOWER[language.toLowerCase()]
    ?? LANGUAGE_COLORS["Other"]!
}

export function getChartColor(index: number): string {
  return CHART_COLORS[index % CHART_COLORS.length]!
}

/**
 * Extracts the YYYY-MM-DD date string from a summary day.
 *
 * WakaTime returns `range.date` as the correct local-timezone date (YYYY-MM-DD),
 * while `range.start` is a UTC ISO datetime that can be off by a day for non-UTC
 * timezones. Wakapi's `range.date` is unreliable (it's a generation timestamp),
 * but its `range.start` already contains the local date in the first 10 chars.
 *
 * We prefer `range.date` when it looks like a valid YYYY-MM-DD string.
 */
export function getSummaryDayDate(day: { range: { date?: string; start: string } }): string {
  if (day.range.date && /^\d{4}-\d{2}-\d{2}$/.test(day.range.date)) {
    return day.range.date
  }
  return day.range.start.slice(0, 10)
}

type SummaryTimeField = "languages" | "editors" | "operating_systems" | "categories" | "projects"

export function aggregateSummaryField(
  days: { [K in SummaryTimeField]: { name: string; total_seconds: number }[] }[],
  field: SummaryTimeField,
): { name: string; total_seconds: number; percent: number; digital: string; text: string; hours: number; minutes: number }[] {
  const totals = new Map<string, number>()
  for (const day of days) {
    for (const entry of day[field] ?? []) {
      totals.set(entry.name, (totals.get(entry.name) ?? 0) + entry.total_seconds)
    }
  }
  const grandTotal = Array.from(totals.values()).reduce((a, b) => a + b, 0)
  return Array.from(totals.entries())
    .map(([name, secs]) => ({
      name,
      total_seconds: secs,
      percent: grandTotal > 0 ? (secs / grandTotal) * 100 : 0,
      digital: "",
      text: "",
      hours: Math.floor(secs / 3600),
      minutes: Math.floor((secs % 3600) / 60),
    }))
    .sort((a, b) => b.total_seconds - a.total_seconds)
}
