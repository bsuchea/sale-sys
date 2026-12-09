import { ref } from 'vue'

export const productCategories = [
  'Electronics',
  'Clothing',
  'Home & Kitchen',
  'Books',
  'Beauty & Personal Care',
  'Sports & Outdoors',
  'Toys & Games',
  'Food & Beverages',
  'Health & Wellness',
  'Automotive',
  'Office Supplies',
  'Pet Supplies',
  'Jewelry & Watches',
  'Garden & Tools',
  'Furniture',
]

const initialProducts = [
  { id: 1, name: 'Wireless Headphones', sku: 'ELE-001', category: 'Electronics', price: 79.99, stock: 24 },
  { id: 2, name: 'Everyday Backpack', sku: 'CLO-001', category: 'Clothing', price: 49.5, stock: 18 },
  { id: 3, name: 'Ceramic Coffee Mug', sku: 'HOM-001', category: 'Home & Kitchen', price: 12.99, stock: 42 },
  { id: 4, name: 'Desk Organizer', sku: 'OFF-001', category: 'Office Supplies', price: 18, stock: 0 },
]

const storageKey = 'sale-sys-products'
const persistenceError = ref('')

function loadProducts() {
  try {
    const savedProducts = window.localStorage.getItem(storageKey)
    if (savedProducts === null) return initialProducts

    const parsedProducts = JSON.parse(savedProducts)
    if (!Array.isArray(parsedProducts)) throw new Error('Saved product data is not a list.')
    return parsedProducts
  } catch (error) {
    persistenceError.value = 'Saved products could not be loaded. Changes may not be retained.'
    console.error('Unable to load saved products.', error)
    return initialProducts
  }
}

export const products = ref(loadProducts())
export { persistenceError }

function persistProducts() {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(products.value))
    persistenceError.value = ''
    return true
  } catch (error) {
    persistenceError.value = 'Products changed, but could not be saved to this browser.'
    console.error('Unable to save products.', error)
    return false
  }
}

export function findProduct(id) {
  return products.value.find((product) => String(product.id) === String(id))
}

export function saveProduct(product) {
  if (product.id === null) {
    const nextId = products.value.reduce((highestId, item) => Math.max(highestId, item.id), 0) + 1
    products.value.unshift({ ...product, id: nextId })
  } else {
    const index = products.value.findIndex((item) => item.id === Number(product.id))
    if (index === -1) return false
    products.value[index] = { ...product, id: Number(product.id) }
  }

  persistProducts()
  return true
}

export function deleteProduct(id) {
  products.value = products.value.filter((product) => product.id !== id)
  return persistProducts()
}
