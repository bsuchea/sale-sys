import { reactive } from 'vue'

export const products = reactive([
  { id: 1, name: 'Wireless Headphones', sku: 'ELEC-001', category: 'Electronics', price: 79.99, stock: 24 },
  { id: 2, name: 'Classic T-Shirt', sku: 'CLTH-001', category: 'Clothing', price: 24.5, stock: 58 },
  { id: 3, name: 'Ceramic Coffee Mug', sku: 'HOME-001', category: 'Home & Kitchen', price: 14.99, stock: 36 },
  { id: 4, name: 'Everyday Backpack', sku: 'BAGS-001', category: 'Accessories', price: 49, stock: 17 },
  { id: 5, name: 'Desk Lamp', sku: 'HOME-002', category: 'Home & Kitchen', price: 32.95, stock: 12 },
  { id: 6, name: 'Water Bottle', sku: 'SPRT-001', category: 'Sports & Outdoors', price: 18, stock: 42 },
  { id: 7, name: 'Notebook Set', sku: 'OFFC-001', category: 'Office Supplies', price: 9.5, stock: 85 },
  { id: 8, name: 'Travel Wallet', sku: 'ACCS-001', category: 'Accessories', price: 27.99, stock: 9 },
])

export function createProduct(product) {
  const id = Math.max(0, ...products.map((item) => item.id)) + 1
  const newProduct = { id, ...product }
  products.unshift(newProduct)
  return newProduct
}

export function updateProduct(id, updates) {
  const product = products.find((item) => item.id === id)
  if (!product) return false

  Object.assign(product, updates)
  return true
}

export function deleteProduct(id) {
  const index = products.findIndex((item) => item.id === id)
  if (index === -1) return false

  products.splice(index, 1)
  return true
}
