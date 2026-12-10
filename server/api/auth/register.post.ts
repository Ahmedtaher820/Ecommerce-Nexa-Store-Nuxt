import { registerHandler } from '../../handlers/auth/authHandlers'
export default defineEventHandler((event) => registerHandler(event))
