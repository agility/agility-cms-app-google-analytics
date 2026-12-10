import type { IAppTheme } from "@agility/app-sdk"

/** The colours of a metric's line, its number and its tile accent. */
export type Metric = "users" | "newUsers" | "pageViews" | "avgSessionDuration" | "bounceRate"

export interface ChartColours {
	metric: Record<Metric, string>
	/** chart grid lines, axis text, and the tooltip box */
	grid: string
	axis: string
	tooltip: { background: string; border: string; text: string }
	/** a rise and a fall in the stat tiles (a fall is good for bounce rate) */
	up: string
	down: string
}

/** Today's purple look, for the classic colours and for a Manager App that sends no theme. */
const CLASSIC: ChartColours = {
	metric: { users: "#4600AA", newUsers: "#691AD8", pageViews: "#BC99EE", avgSessionDuration: "#111827", bounceRate: "#DB2777" },
	grid: "#eee",
	axis: "#666",
	tooltip: { background: "#fff", border: "#ccc", text: "#111827" },
	up: "#059669",
	down: "#dc2626"
}

/**
 * The 2026 colours: no purple, and one distinct hue per metric so the lines stay apart (blue, teal, amber, grey,
 * pink). The numbers in the tiles use these too, so each is at least 4.5:1 on white.
 */
const LIGHT_2026: ChartColours = {
	metric: { users: "#1A56DB", newUsers: "#0F766E", pageViews: "#B45309", avgSessionDuration: "#374151", bounceRate: "#BE185D" },
	grid: "#E5E7EB",
	axis: "#6B7280",
	tooltip: { background: "#FFFFFF", border: "#D1D5DB", text: "#111827" },
	up: "#047857",
	down: "#B91C1C"
}

/** The same hues lightened for the Manager App's dark surface (#18191C), each at least 4.5:1 on it. */
const DARK_2026: ChartColours = {
	metric: { users: "#8FB2FB", newUsers: "#2DD4BF", pageViews: "#FBBF24", avgSessionDuration: "#D1D5DB", bounceRate: "#F472B6" },
	grid: "#303237",
	axis: "#A3A8B1",
	tooltip: { background: "#23252A", border: "#3A3C42", text: "#EEF0F2" },
	up: "#34D399",
	down: "#F87171"
}

/** The chart colours for the Manager App's look (PROD-3556). `theme` is null on a Manager App that sends none. */
export const chartColours = (theme: IAppTheme | null): ChartColours => {
	if (theme?.colours !== "2026") return CLASSIC
	return theme.mode === "dark" ? DARK_2026 : LIGHT_2026
}
