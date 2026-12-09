<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { deleteProduct, persistenceError, products } from '../stores/products'

const router = useRouter()
const searchQuery = ref('')
const currentPage = ref(1)
const pageSize = 8

const filteredProducts = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return products.value

  return products.value.filter((product) =>
    `${product.name} ${product.sku} ${product.category}`.toLowerCase().includes(query),
  )
})

const pageCount = computed(() => Math.max(1, Math.ceil(filteredProducts.value.length / pageSize)))
const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredProducts.value.slice(start, start + pageSize)
})
const firstVisibleProduct = computed(() =>
  filteredProducts.value.length === 0 ? 0 : (currentPage.value - 1) * pageSize + 1,
)
const lastVisibleProduct = computed(() =>
  Math.min(currentPage.value * pageSize, filteredProducts.value.length),
)

watch(searchQuery, () => {
  currentPage.value = 1
})

watch(pageCount, (count) => {
  if (currentPage.value > count) currentPage.value = count
})

function editProduct(product) {
  router.push({ name: 'product-edit', params: { id: product.id } })
}

function removeProduct(product) {
  if (!window.confirm(`Delete "${product.name}"?`)) return
  deleteProduct(product.id)
}

function formatPrice(price) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(price)
}
</script>

<template>
  <section class="space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-semibold text-gray-800">Products</h1>
        <p class="mt-1 text-sm text-gray-500">Manage your product catalog and stock levels.</p>
      </div>
      <RouterLink
        :to="{ name: 'product-create' }"
        class="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2"
      >
        <span aria-hidden="true" class="text-lg leading-none">+</span>
        Add product
      </RouterLink>
    </div>

    <p v-if="persistenceError" role="status" class="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
      {{ persistenceError }}
    </p>

    <div class="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div class="flex flex-col gap-3 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 class="font-semibold text-gray-800">All products</h2>
          <p class="mt-1 text-sm text-gray-500">{{ products.length }} products</p>
        </div>
        <label class="relative block w-full sm:max-w-xs">
          <span class="sr-only">Search products</span>
          <svg
            aria-hidden="true"
            class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fill-rule="evenodd"
              d="M8.5 3a5.5 5.5 0 1 0 3.48 9.76l3.63 3.63a.75.75 0 1 0 1.06-1.06l-3.63-3.63A5.5 5.5 0 0 0 8.5 3ZM4.5 8.5a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z"
              clip-rule="evenodd"
            />
          </svg>
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Search products"
            class="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
          >
        </label>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full min-w-[760px] text-left text-sm">
          <thead class="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th scope="col" class="px-5 py-3 font-medium">Product</th>
              <th scope="col" class="px-5 py-3 font-medium">SKU</th>
              <th scope="col" class="px-5 py-3 font-medium">Category</th>
              <th scope="col" class="px-5 py-3 text-right font-medium">Price</th>
              <th scope="col" class="px-5 py-3 text-right font-medium">Stock</th>
              <th scope="col" class="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-for="product in paginatedProducts" :key="product.id" class="hover:bg-gray-50">
              <td class="whitespace-nowrap px-5 py-4 font-medium text-gray-800">{{ product.name }}</td>
              <td class="whitespace-nowrap px-5 py-4 text-gray-500">{{ product.sku }}</td>
              <td class="whitespace-nowrap px-5 py-4 text-gray-500">{{ product.category }}</td>
              <td class="whitespace-nowrap px-5 py-4 text-right text-gray-600">{{ formatPrice(product.price) }}</td>
              <td class="whitespace-nowrap px-5 py-4 text-right">
                <span :class="product.stock > 0 ? 'text-gray-600' : 'font-medium text-red-600'">
                  {{ product.stock }}
                </span>
              </td>
              <td class="whitespace-nowrap px-5 py-4">
                <div class="flex justify-end gap-2">
                  <button
                    type="button"
                    class="rounded-lg px-3 py-1.5 font-medium text-sky-700 hover:bg-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    :aria-label="`Edit ${product.name}`"
                    @click="editProduct(product)"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    class="rounded-lg px-3 py-1.5 font-medium text-red-600 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500"
                    :aria-label="`Delete ${product.name}`"
                    @click="removeProduct(product)"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="filteredProducts.length === 0">
              <td colspan="6" class="px-5 py-12 text-center text-gray-500">
                No products match your search.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-sm text-gray-500">
          Showing {{ firstVisibleProduct }}–{{ lastVisibleProduct }} of {{ filteredProducts.length }} products
        </p>
        <nav v-if="pageCount > 1" aria-label="Product list pages" class="flex items-center gap-1">
          <button
            type="button"
            class="rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Previous page"
            :disabled="currentPage === 1"
            @click="currentPage--"
          >
            Previous
          </button>
          <button
            v-for="page in pageCount"
            :key="page"
            type="button"
            class="h-9 min-w-9 rounded-lg px-2 text-sm font-medium transition"
            :class="currentPage === page ? 'bg-sky-600 text-white' : 'text-gray-600 hover:bg-gray-100'"
            :aria-label="`Page ${page}`"
            :aria-current="currentPage === page ? 'page' : undefined"
            @click="currentPage = page"
          >
            {{ page }}
          </button>
          <button
            type="button"
            class="rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Next page"
            :disabled="currentPage === pageCount"
            @click="currentPage++"
          >
            Next
          </button>
        </nav>
      </div>
    </div>
  </section>
</template>
