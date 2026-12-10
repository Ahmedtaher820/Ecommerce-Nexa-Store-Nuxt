import { searchSuggestHandler } from '../../handlers/search/searchHandlers'
export default defineEventHandler((event) => searchSuggestHandler(event))
