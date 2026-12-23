import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { allowedRedirectUri, newState, rememberRedirect, STATE_PATTERN, takeRedirect } from "@/lib/oauth-redirect"

afterEach(() => {
	vi.unstubAllEnvs()
	vi.unstubAllGlobals()
})

describe("allowedRedirectUri", () => {
	beforeEach(() => vi.stubEnv("NODE_ENV", "production"))

	it.each([
		"https://app.agilitycms.com/oauth-return/app-install-1",
		"https://app-uat.agilitycms.com/oauth-return/app-install-12",
		"https://app-qa.publishwithagility.com/oauth-return/app-install-3"
	])("allows %s", (uri) => {
		expect(allowedRedirectUri(uri)).toBe(uri)
	})

	it("drops the query string and fragment", () => {
		expect(allowedRedirectUri("https://app.agilitycms.com/oauth-return/app-install-1?x=1#y")).toBe(
			"https://app.agilitycms.com/oauth-return/app-install-1"
		)
	})

	it.each([
		"",
		null,
		undefined,
		42,
		"not a url",
		"javascript:alert(1)",
		"data:text/html,x",
		"https://example.com/oauth-return/app-install-1",
		"http://app.agilitycms.com/oauth-return/app-install-1",
		"https://app.agilitycms.com.example.com/oauth-return/app-install-1",
		"https://example.com/https://app.agilitycms.com/oauth-return/app-install-1",
		"https://app.agilitycms.com@example.com/oauth-return/app-install-1",
		"https://user@app.agilitycms.com/oauth-return/app-install-1",
		"https://app.agilitycms.com:8443/oauth-return/app-install-1",
		"https://app.agilitycms.com/",
		"https://app.agilitycms.com/oauth-return/",
		"https://app.agilitycms.com/oauth-return/a/b",
		"https://app.agilitycms.com/oauth-return/../org/x",
		"https://app.agilitycms.com/somewhere-else/app-install-1",
		"//example.com/oauth-return/app-install-1",
		"http://localhost:3000/oauth-return/app-install-1",
		"https://app-local.publishwithagility.com/oauth-return/app-install-1"
	])("refuses %s", (uri) => {
		expect(allowedRedirectUri(uri)).toBeNull()
	})

	it("allows a local Content Manager outside production only", () => {
		vi.stubEnv("NODE_ENV", "development")
		expect(allowedRedirectUri("http://localhost:3000/oauth-return/app-install-1")).not.toBeNull()
		expect(allowedRedirectUri("https://app-local.publishwithagility.com/oauth-return/app-install-1")).not.toBeNull()
		expect(allowedRedirectUri("http://localhost.example.com/oauth-return/app-install-1")).toBeNull()
		expect(allowedRedirectUri("https://example.com/oauth-return/app-install-1")).toBeNull()
	})

	it("allows an extra origin named in the environment, exactly", () => {
		vi.stubEnv("NEXT_PUBLIC_OAUTH_REDIRECT_ORIGINS", "https://cm.example.org, https://other.example.org")
		expect(allowedRedirectUri("https://cm.example.org/oauth-return/app-install-1")).not.toBeNull()
		expect(allowedRedirectUri("https://sub.cm.example.org/oauth-return/app-install-1")).toBeNull()
	})
})

describe("state", () => {
	const store = new Map<string, string>()

	beforeEach(() => {
		store.clear()
		vi.stubEnv("NODE_ENV", "production")
		vi.stubGlobal("window", {
			crypto: globalThis.crypto,
			btoa: (value: string) => Buffer.from(value, "binary").toString("base64"),
			sessionStorage: {
				getItem: (key: string) => store.get(key) ?? null,
				setItem: (key: string, value: string) => void store.set(key, value),
				removeItem: (key: string) => void store.delete(key)
			}
		})
	})

	it("is random and has the expected shape", () => {
		const a = newState()
		expect(a).toMatch(STATE_PATTERN)
		expect(newState()).not.toBe(a)
	})

	it("returns the remembered redirect once", () => {
		const state = newState()
		rememberRedirect(state, "https://app.agilitycms.com/oauth-return/app-install-1")
		expect(takeRedirect(state)).toBe("https://app.agilitycms.com/oauth-return/app-install-1")
		expect(takeRedirect(state)).toBeNull()
	})

	it("refuses a state this tab did not make", () => {
		expect(takeRedirect(newState())).toBeNull()
		expect(takeRedirect("https://example.com/")).toBeNull()
		expect(takeRedirect(null)).toBeNull()
	})

	it("checks the remembered redirect again", () => {
		const state = newState()
		store.set(`ga-oauth:${state}`, "https://example.com/oauth-return/app-install-1")
		expect(takeRedirect(state)).toBeNull()
	})
})
