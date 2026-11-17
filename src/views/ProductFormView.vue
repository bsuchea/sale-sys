<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { createProduct, products, updateProduct } from '../data/products'

const route = useRoute()
const router = useRouter()
const isEditing = computed(() => route.name === 'product-edit')
const editingId = computed(() => Number(route.params.id))
const formError = ref('')
const form = ref({ name: '', sku: '', category: '', price: '', stock: '' })
const productNotFound = computed(
  () => isEditing.value && !products.some((product) => product.id === editingId.value),
)

watch(
  () => route.fullPath,
  () => {
    formError.value = ''
    const product = isEditing.value
      ? products.find((item) => item.id === editingId.value)
      : null

    form.value = product
      ? {
          name: product.name,
          sku: product.sku,
          category: product.category,
          price: product.price,
          stock: product.stock,
        }
      : { name: '', sku: '', category: '', price: '', stock: '' }
  },
  { immediate: true },
)

function saveProduct() {
  const name = form.value.name.trim()
  const sku = form.value.sku.trim()
  const category = form.value.category.trim()
  const price = Number(form.value.price)
  const stock = Number(form.value.stock)

  if (!name || !sku || !category || form.value.price === '' || form.value.stock === '') {
    formError.value = 'Complete all product fields.'
    return
  }

  if (!Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0) {
    formError.value = 'Enter a valid non-negative price and whole-number stock quantity.'
    return
  }

  const duplicateSku = products.some(
    (product) =>
      product.id !== (isEditing.value ? editingId.value : null) &&
      product.sku.toLowerCase() === sku.toLowerCase(),
  )
  if (duplicateSku) {
    formError.value = 'A product with this SKU already exists.'
    return
  }

  const productDetails = { name, sku, category, price, stock }
  if (isEditing.value) {
    if (!updateProduct(editingId.value, productDetails)) {
      formError.value = 'This product could not be found. Return to the product list and try again.'
      return
    }
  } else {
    createProduct(productDetails)
  }

  router.push({ name: 'products' })
}

function returnToProducts() {
  router.push({ name: 'products' })
}
</script>

<template>
  <section class="mx-auto max-w-3xl space-y-6">
    <div>
      <h1 class="text-2xl font-semibold text-gray-800">
        {{ isEditing ? 'Edit product' : 'Add product' }}
      </h1>
      <p class="mt-1 text-sm text-gray-500">Enter the product details below.</p>
    </div>

    <div v-if="productNotFound" class="rounded-xl border border-amber-200 bg-amber-50 p-5">
      <p class="text-sm text-amber-800">This product could not be found.</p>
      <button
        type="button"
        class="mt-4 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
        @click="returnToProducts"
      >
        Back to products
      </button>
    </div>

    <form
      v-else
      class="space-y-6 rounded-xl border border-gray-200 bg-white p-6"
      @submit.prevent="saveProduct"
    >
      <div class="grid gap-5 sm:grid-cols-2">
        <label class="block space-y-1.5">
          <span class="text-sm font-medium text-gray-700">SKU</span>
          <input
            v-model="form.sku"
            maxlength="40"
            required
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            placeholder="e.g. ELEC-002"
          >
        </label>
        <label class="block space-y-1.5">
          <span class="text-sm font-medium text-gray-700">Product name</span>
          <input
            v-model="form.name"
            autofocus
            maxlength="80"
            required
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            placeholder="e.g. Wireless Mouse"
          >
        </label>
        <label class="block space-y-1.5 sm:col-span-2">
          <span class="text-sm font-medium text-gray-700">Category</span>
          <input
            v-model="form.category"
            maxlength="60"
            required
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            placeholder="e.g. Electronics"
          >
        </label>
        <label class="block space-y-1.5">
          <span class="text-sm font-medium text-gray-700">Price (USD)</span>
          <input
            v-model.number="form.price"
            type="number"
            min="0"
            step="0.01"
            required
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            placeholder="0.00"
          >
        </label>
        <label class="block space-y-1.5">
          <span class="text-sm font-medium text-gray-700">Stock quantity</span>
          <input
            v-model.number="form.stock"
            type="number"
            min="0"
            step="1"
            required
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            placeholder="0"
          >
        </label>
      </div>

      <p v-if="formError" role="alert" class="text-sm text-red-600">{{ formError }}</p>
      <div class="flex justify-end gap-3 border-t border-gray-100 pt-5">
        <button
          type="button"
          class="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          @click="returnToProducts"
        >
          Cancel
        </button>
        <button
          type="submit"
          class="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2"
        >
          {{ isEditing ? 'Save changes' : 'Create product' }}
        </button>
      </div>
    </form>
  </section>
</template>
