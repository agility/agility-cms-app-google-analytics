import Head from "next/head"
import { useEffect, useState } from "react"
import axios from "axios"

import { allowedRedirectUri, newState, rememberRedirect, takeRedirect } from "@/lib/oauth-redirect"

const NOT_FROM_AGILITY = "This page can only be opened from the app's settings in Agility CMS."
const NOT_STARTED_HERE = "This sign-in was not started from this window. Close it and connect again from Agility CMS."
const FAILED = "Could not connect to Google Analytics. Close this window and try again."

/**
 * The "Google Analytics Account" connection (see public/.well-known/agility-app.json).
 *
 * Agility opens this page in a popup with ?redirect_uri=<its own return page>.
 * The page sends the user to Google, and Google sends them back here with a
 * code. The tokens for that code then go to the return page in the URL fragment.
 *
 * The return address is checked against lib/oauth-redirect before the flow
 * starts and again when it comes back, and the OAuth `state` is a random value
 * kept in this tab, so a flow started anywhere else is refused.
 */
export default function GoogleAPI() {
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		const urlParams = new URLSearchParams(window.location.search)
		const code = urlParams.get("code")
		const state = urlParams.get("state")

		// Back from Google.
		if (code || urlParams.get("error")) {
			const redirectUri = takeRedirect(state)
			if (!redirectUri) return setError(NOT_STARTED_HERE)
			if (!code) return setError(FAILED)

			axios({
				method: "POST",
				url: "/api/get-auth-token",
				data: { code }
			})
				.then((res) => {
					const str = JSON.stringify(res.data.tokens)
					//kick back to the redirect uri with a hash code...
					window.location.href = `${redirectUri}#${encodeURIComponent(str)}`
				})
				.catch(() => {
					console.error("Error getting token")
					setError(FAILED)
				})

			return
		}

		// Opened by Agility: start the flow.
		const redirectUri = allowedRedirectUri(urlParams.get("redirect_uri"))
		if (!redirectUri) return setError(NOT_FROM_AGILITY)

		const newStateValue = newState()
		rememberRedirect(newStateValue, redirectUri)

		axios({
			method: "POST",
			url: "/api/get-auth-url",
			data: { state: newStateValue, redirect_uri: redirectUri }
		})
			.then((res) => {
				window.location.href = res.data.url
			})
			.catch(() => {
				console.error("Error getting auth url")
				setError(FAILED)
			})
	}, [])

	return (
		<>
			<Head>
				<title>Google Analytics</title>
				<meta name="description" content="Integration for google analytics" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<link rel="icon" href="/favicon.ico" />
			</Head>

			<main className="m-10">
				<h1 className="text-3xl font-bold">Connecting to Google Analytics</h1>
				{error && <p className="mt-4">{error}</p>}
			</main>
		</>
	)
}
