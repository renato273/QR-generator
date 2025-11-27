<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex justify-between items-center">
          <h1 class="text-2xl font-bold text-gray-800">Mis QR Guardados</h1>
          <div class="flex items-center gap-4">
            <router-link
              to="/generator"
              class="text-gray-600 hover:text-primary-600 transition"
            >
              Generador
            </router-link>
            <router-link
              v-if="authStore.isAdmin"
              to="/users"
              class="text-gray-600 hover:text-primary-600 transition"
            >
              Usuarios
            </router-link>
            <button
              @click="handleLogout"
              class="px-4 py-2 text-gray-600 hover:text-red-600 transition"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div v-if="loading" class="text-center py-12">
        <p class="text-gray-600">Cargando...</p>
      </div>

      <div v-else-if="qrs.length === 0" class="text-center py-12">
        <p class="text-gray-600 mb-4">No tienes QR guardados aún</p>
        <router-link
          to="/generator"
          class="inline-block px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
        >
          Crear mi primer QR
        </router-link>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="qr in qrs"
          :key="qr.id"
          class="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition"
        >
          <div class="flex justify-center mb-4">
            <div class="w-48 h-48 flex items-center justify-center border-2 border-gray-200 rounded-lg bg-white">
              <img
                v-if="qr.preview"
                :src="qr.preview"
                alt="QR Code"
                class="w-full h-full object-contain p-2"
              />
              <p v-else class="text-gray-400 text-sm">QR #{{ qr.id }}</p>
            </div>
          </div>
          
          <div class="mb-4">
            <span
              class="inline-block px-3 py-1 rounded-full text-xs font-semibold"
              :class="qr.type === 'url' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'"
            >
              {{ qr.type.toUpperCase() }}
            </span>
          </div>

          <div class="mb-4 text-sm text-gray-600">
            <p v-if="qr.type === 'url'">
              <strong>URL:</strong> {{ qr.data }}
            </p>
            <div v-else>
              <p v-if="qr.data.firstName || qr.data.lastName">
                <strong>Nombre:</strong> {{ qr.data.firstName }} {{ qr.data.lastName }}
              </p>
              <p v-if="qr.data.organization">
                <strong>Organización:</strong> {{ qr.data.organization }}
              </p>
              <p v-if="qr.data.email">
                <strong>Email:</strong> {{ qr.data.email }}
              </p>
            </div>
            <p class="text-xs text-gray-400 mt-2">
              {{ new Date(qr.created_at).toLocaleString('es-ES') }}
            </p>
          </div>

          <div class="flex gap-2">
            <button
              @click="regenerateQR(qr)"
              :disabled="regenerating === qr.id"
              class="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition text-sm disabled:opacity-50"
            >
              {{ regenerating === qr.id ? 'Generando...' : 'Regenerar' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Modal para mostrar QR regenerado -->
      <div
        v-if="regeneratedQR"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        @click="regeneratedQR = null"
      >
        <div
          class="bg-white rounded-xl p-6 max-w-md w-full"
          @click.stop
        >
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-xl font-semibold">QR Regenerado</h3>
            <button
              @click="regeneratedQR = null"
              class="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
          
          <div class="flex justify-center mb-4">
            <img :src="regeneratedQR.png" alt="QR Code" class="max-w-full h-auto rounded-lg border" />
          </div>
          
          <div class="flex gap-4">
            <button
              @click="downloadPNG(regeneratedQR)"
              class="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
            >
              Descargar PNG
            </button>
            <button
              @click="downloadSVG(regeneratedQR)"
              class="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
            >
              Descargar SVG
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/services/api'

const router = useRouter()
const authStore = useAuthStore()

const qrs = ref([])
const loading = ref(true)
const regenerating = ref(null)
const regeneratedQR = ref(null)

const loadQRs = async () => {
  loading.value = true
  try {
    const response = await api.get('/qr/my-qrs')
    qrs.value = response.data
  } catch (error) {
    alert(error.response?.data?.error || 'Error al cargar QR')
  } finally {
    loading.value = false
  }
}

const regenerateQR = async (qr) => {
  regenerating.value = qr.id
  try {
    const response = await api.post(`/qr/regenerate/${qr.id}`)
    regeneratedQR.value = response.data
    // Actualizar el preview en la lista
    const index = qrs.value.findIndex(q => q.id === qr.id)
    if (index !== -1) {
      qrs.value[index].preview = response.data.png
    }
  } catch (error) {
    alert(error.response?.data?.error || 'Error al regenerar QR')
  } finally {
    regenerating.value = null
  }
}

const downloadPNG = (qr) => {
  const link = document.createElement('a')
  link.href = qr.png
  link.download = `qr-${Date.now()}.png`
  link.click()
}

const downloadSVG = (qr) => {
  // Asegurar que el SVG tenga la codificación correcta
  const svgContent = qr.svg
  const svgBlob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(svgBlob)
  const link = document.createElement('a')
  link.href = url
  link.download = `qr-${Date.now()}.svg`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

onMounted(() => {
  loadQRs()
})
</script>

