import { getOauth2Client } from '@/lib/get-oauth2-client';
import { allowedRedirectUri, STATE_PATTERN } from '@/lib/oauth-redirect';
import type { NextApiRequest, NextApiResponse } from 'next'


type Data = {
	url: string
} | {
	error: string
}

export default function handler(
	req: NextApiRequest,
	res: NextApiResponse<Data>
) {

	// The connection page sends the state it made and where it will return to.
	// Both are checked here as well, so a consent link is only ever built for a
	// flow that ends at the Content Manager.
	const state = req.body?.state
	if (typeof state !== "string" || !STATE_PATTERN.test(state) || !allowedRedirectUri(req.body?.redirect_uri)) {
		return res.status(400).json({ error: "Invalid state or redirect_uri." })
	}

	const redirectUrl = process.env.GOOGLE_REDIRECT_URI;

	const oauth2Client = getOauth2Client()

	const scopes = [
		'https://www.googleapis.com/auth/analytics.readonly'
	];

	const url = oauth2Client.generateAuthUrl({
		// 'online' (default) or 'offline' (gets refresh_token)
		access_type: 'offline',

		// If you only need one scope you can pass it as a string
		scope: scopes,
		state: state,
		redirect_uri: redirectUrl,
		prompt: "consent" //forces the refresh token to be returned every time

	});

	res.status(200).json({ url })
}
