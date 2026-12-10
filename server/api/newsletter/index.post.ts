import { subscribeNewsletterHandler } from '../../handlers/newsletter/newsletterHandlers'
export default defineEventHandler((event) => subscribeNewsletterHandler(event))
