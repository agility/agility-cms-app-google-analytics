import { getOauth2Client } from "./get-oauth2-client"

export const getAuthenticatedClient = () => {

	const oauth2Client = getOauth2Client()

	return oauth2Client

}