import { logoutHandler } from '../../handlers/auth/authHandlers'
export default defineEventHandler((event) => logoutHandler(event))
