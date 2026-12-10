import { productsService } from '../server/services/productsService'
import { closeDb } from '../server/database/client'

const result = await productsService.list({ page: 1, pageSize: 3, locale: 'en' })
console.log('products', result.items.length, 'of', result.meta.total)
console.log(result.items.map((p) => p.slug).join(', '))
closeDb()
