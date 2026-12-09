<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { findProduct, persistenceError, productCategories, products, saveProduct } from '../stores/products'

const props = defineProps({
  id: {
    type: String,
    default: null,
  },
})

const router = useRouter()
const formError = ref('')
const form = ref({
  name: '',
  sku: '',
  category: productCategories[0],
  price: '',
  stock: '',
})
const isEditing = computed(() => props.id !== null)

watch(
  () => props.id,
  (id) => {
    formError.value = ''
    if (id === null) {
      form.value = { name: '', sku: '', category: productCategories[0], price: '', stock: '' }
      return
    }

    const product = findProduct(id)
    if (!product) {
      router.replace({ name: 'products' })
      return
    }

    form.value = {
      name: product.name,
      sku: product.sku,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
    }
  },
  { immediate: true },
)

function submitForm() {
  const name = form.value.name.trim()
  const sku = form.value.sku.trim()
  const price = Number(form.value.price)
  const stock = Number(form.value.stock)

  if (!name || !sku) {
    formError.value = 'Enter a product name and SKU.'
    return
  }
  if (!Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0) {
    formError.value = 'Enter a valid non-negative price and whole-number stock quantity.'
    return
  }
  if (
    products.value.some(
      (product) => product.id !== Number(props.id) && product.sku.toLowerCase() === sku.toLowerCase(),
    )
  ) {
    formError.value = 'A product with this SKU already exists.'
    return
  }

  const product = {
    id: props.id === null ? null : Number(props.id),
    name,
    sku,
    category: form.value.category,
    price,
    stock,
  }

  if (!saveProduct(product)) {
    formError.value = 'This product could not be saved. It may have been removed.'
    return
  }

  router.push({ name: 'products' })
}
</script>

<template>
  <section class="mx-auto max-w-3xl space-y-6">
    <div>
      <RouterLink
        :to="{ name: 'products' }"
        class="text-sm font-medium text-sky-700 hover:text-sky-800"
      >
        ← Back to products
      </RouterLink>
      <h1 class="mt-3 text-2xl font-semibold text-gray-800">
        {{ isEditing ? 'Edit product' : 'Add product' }}
      </h1>
      <p class="mt-1 text-sm text-gray-500">
        {{ isEditing ? 'Update the product details below.' : 'Enter the details for your new product.' }}
      </p>
    </div>

    <p v-if="persistenceError" role="status" class="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
      {{ persistenceError }}
    </p>

    <form
      class="space-y-6 rounded-xl border border-gray-200 bg-white p-5 sm:p-7"
      @submit.prevent="submitForm"
    >
      <div class="grid gap-5 sm:grid-cols-2">
        <label class="block space-y-1.5 sm:col-span-2">
          <span class="text-sm font-medium text-gray-700">Product name</span>
          <input
            v-model="form.name"
            required
            maxlength="100"
            autocomplete="off"
            class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            placeholder="e.g. Wireless keyboard"
          >
        </label>

        <label class="block space-y-1.5">
          <span class="text-sm font-medium text-gray-700">SKU</span>
          <input
            v-model="form.sku"
            required
            maxlength="40"
            autocomplete="off"
            class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            placeholder="e.g. ELE-002"
          >
        </label>

        <label class="block space-y-1.5">
          <span class="text-sm font-medium text-gray-700">Category</span>
          <select
            v-model="form.category"
            required
            class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
          >
            <option v-for="category in productCategories" :key="category" :value="category">
              {{ category }}
            </option>
          </select>
        </label>

        <label class="block space-y-1.5">
          <span class="text-sm font-medium text-gray-700">Price</span>
          <div class="relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">$</span>
            <input
              v-model="form.price"
              type="number"
              min="0"
              step="0.01"
              required
              class="w-full rounded-lg border border-gray-300 py-2.5 pl-7 pr-3 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              placeholder="0.00"
            >
          </div>
        </label>

        <label class="block space-y-1.5">
          <span class="text-sm font-medium text-gray-700">Stock quantity</span>
          <input
            v-model="form.stock"
            type="number"
            min="0"
            step="1"
            required
            class="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            placeholder="0"
          >
        </label>
      </div>

      <p v-if="formError" role="alert" class="text-sm text-red-600">{{ formError }}</p>
      <div class="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
        <RouterLink
          :to="{ name: 'products' }"
          class="rounded-lg border border-gray-300 px-4 py-2.5 text-center text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </RouterLink>
        <button
          type="submit"
          class="rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2"
        >
          {{ isEditing ? 'Save changes' : 'Create product' }}
        </button>
      </div>
    </form>
  </section>
</template>
