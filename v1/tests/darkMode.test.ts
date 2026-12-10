import { describe, expect, it } from "vitest"
import { readFileSync, readdirSync } from "fs"
import { join } from "path"

// PROD-3556: the app follows the Manager App's light and dark mode. App SDK 2.6 puts data-mode="dark" on <html>,
// Plenum 2.8's stylesheet makes its colour classes follow it, and the charts take their colours from chartColours.

const root = join(__dirname, "..")
const read = (path: string) => readFileSync(join(root, path), "utf8")
const sources = (dir: string): string[] =>
	readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name)
		if (entry.isDirectory()) return entry.name === "api" ? [] : sources(path)
		return /\.tsx$/.test(entry.name) && entry.name !== "GoogleAnalyticsLogo.tsx" ? [path] : []
	})
const files = () => ["pages", "components"].flatMap(sources)
const PLENUM_HUES = ["gray", "primary", "blue", "red", "rose", "green", "yellow", "amber", "orange", "teal", "cyan", "pink"]

describe("dark mode", () => {
	it("has no hex colours outside chartColours (the Google Analytics logo keeps its own)", () => {
		const offenders = files().flatMap((file) => Array.from(read(file).matchAll(/#[0-9a-fA-F]{3,6}\b/g)).map(([m]) => `${file}: ${m}`))
		expect(offenders).toEqual([])
	})

	it("uses only colour classes Plenum defines, and none of the old purples", () => {
		const offenders = files().flatMap((file) =>
			Array.from(read(file).matchAll(/\b(?:bg|text|border|border-r|ring|divide|outline)-([a-z]+)-(\d{2,3})(?:\/\d+)?\b/g))
				.filter(([, hue]) => hue !== "opacity" && !PLENUM_HUES.includes(hue))
				.map(([cls]) => `${file}: ${cls}`)
		)
		expect(offenders).toEqual([])
		for (const file of files()) expect(read(file), file).not.toMatch(/agility-purple|dashboard-title/)
	})

	it("colours the charts, tiles and panels from the theme", () => {
		for (const page of ["pages/home-dashboard.tsx", "pages/page-sidebar.tsx"]) expect(read(page)).toMatch(/chartColours\(theme\)/)
		expect(read("components/GoogleLineChart.tsx")).toMatch(/stroke=\{colours\.grid\}/)
	})

	it("loads Plenum 2's stylesheet, and dark: follows the Manager App, not the OS", () => {
		expect(read("pages/_app.tsx")).toContain("@agility/plenum-ui/dist/tailwind.css")
		expect(read("tailwind.config.js")).toMatch(/darkMode:\s*\[\s*['"]class['"],\s*['"]\[data-mode="dark"\]['"]\s*\]/)
	})

	it("names Plenum icons by their Tabler names, since Plenum 2.8 draws no Heroicons", () => {
		for (const file of files()) expect(read(file), file).not.toMatch(/icon[=:]\s*\{?\s*["'][A-Z][A-Za-z]+Icon["']/)
	})

	it("is on the App SDK that applies the theme and the Plenum that has a dark mode", () => {
		const { dependencies } = JSON.parse(read("package.json"))
		expect(dependencies["@agility/app-sdk"]).toBe("2.6.0")
		const [major, minor, patch] = dependencies["@agility/plenum-ui"].split(".").map(Number)
		expect(major === 2 && (minor > 8 || (minor === 8 && patch >= 1))).toBe(true)
	})
})
