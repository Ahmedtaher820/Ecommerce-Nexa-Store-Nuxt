import { loginHandler } from '../../handlers/auth/authHandlers'
export default defineEventHandler((event) => loginHandler(event))
