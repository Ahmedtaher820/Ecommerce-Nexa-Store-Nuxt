import { createAddressHandler } from '../../handlers/addresses/addressHandlers'
export default defineEventHandler((event) => createAddressHandler(event))
