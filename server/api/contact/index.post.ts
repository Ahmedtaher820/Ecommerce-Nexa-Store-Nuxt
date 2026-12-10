/**
 * @description POST /api/contact
 */
import { createContactMessageHandler } from '../../handlers/contact/contactHandlers'

export default defineEventHandler((event) => createContactMessageHandler(event))
