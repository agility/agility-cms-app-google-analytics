// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import type { NextApiRequest, NextApiResponse } from 'next'
import axios from 'axios';

interface IOAuthToken {
	access_token: string
	refresh_token: string
	token_type: string
	expiry_date: number
}

function isTokenExpired(token: IOAuthToken) {
	const expiryDate = token.expiry_date;
	const currentTime = new Date().getTime();
	return currentTime >= expiryDate;
  }
  
  async function getNewAccessToken(refreshToken: string) {
	const refreshTokenUrl = 'https://www.googleapis.com/oauth2/v4/token';
	const clientId = process.env.GOOGLE_CLIENT_ID
	const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  
	try {
	  const response = await axios.post(refreshTokenUrl, {
		refresh_token: refreshToken,
		client_id: clientId,
		client_secret: clientSecret,
		grant_type: 'refresh_token'
	  });
  
	  return response.data;
	} catch (error) {
		  // Not the error itself: it carries the request, client secret included.
		  const status = axios.isAxiosError(error) ? error.response?.status : undefined
		  console.error('Error refreshing access token:', status ?? 'no response');
		  throw new Error('Could not refresh the access token.');
		}
  }
  

export default async function handler(
	req: NextApiRequest,
	res: NextApiResponse<string>
) {
	const oauthToken: IOAuthToken | undefined = req.body?.oAuthToken

	if (req.method !== 'POST' || typeof oauthToken?.refresh_token !== 'string' || !oauthToken.refresh_token) {
		return res.status(400).json('A stored Google Analytics connection is required.')
	}

	if (isTokenExpired(oauthToken)) {
		let newAccessToken
		try {
			newAccessToken = await getNewAccessToken(oauthToken.refresh_token);
		} catch {
			return res.status(502).json('Could not refresh the access token.')
		}
		// Return the new access token to the client
		res.status(200).json(newAccessToken);


	} else {
		res.status(204).json(oauthToken.access_token)
	}

}