import { describe, expect, it } from "vitest"
import { chartColours } from "../lib/chartColours"

const dark = { colours: "2026", primary: "blue", mode: "dark" } as const
const light = { colours: "2026", primary: "blue", mode: "light" } as const

/** WCAG contrast ratio of two #rrggbb colours. */
const contrast = (a: string, b: string) => {
	const lum = (hex: string) => {
		const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
		return 0.2126 * r + 0.7152 * g + 0.0722 * b
	}
	const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
	return (hi + 0.05) / (lo + 0.05)
}

describe("chartColours", () => {
	it("keeps today's purple look on the classic colours, and when the Manager App sends no theme", () => {
		expect(chartColours(null).metric.users).toBe("#4600AA")
		expect(chartColours({ ...light, colours: "classic", primary: "purple" })).toBe(chartColours(null))
	})

	it("drops the purple with the 2026 colours", () => {
		for (const c of Object.values(chartColours(light).metric)) expect(["#4600AA", "#691AD8", "#BC99EE"]).not.toContain(c)
	})

	it("keeps every metric's number readable: 4.5:1 on white in light mode, on the dark surface in dark mode", () => {
		for (const c of Object.values(chartColours(light).metric)) expect(contrast(c, "#FFFFFF")).toBeGreaterThanOrEqual(4.5)
		for (const c of Object.values(chartColours(dark).metric)) expect(contrast(c, "#18191C")).toBeGreaterThanOrEqual(4.5)
		for (const c of [chartColours(dark).up, chartColours(dark).down, chartColours(dark).axis]) expect(contrast(c, "#18191C")).toBeGreaterThanOrEqual(4.5)
	})

	it("gives each metric its own colour", () => {
		for (const t of [light, dark]) expect(new Set(Object.values(chartColours(t).metric)).size).toBe(5)
	})
})
