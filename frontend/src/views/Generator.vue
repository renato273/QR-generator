<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex justify-between items-center">
          <h1 class="text-2xl font-bold text-gray-800">Generador de QR</h1>
          <div class="flex items-center gap-4">
            <router-link
              to="/my-qrs"
              class="text-gray-600 hover:text-primary-600 transition"
            >
              Mis QR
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
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Formulario -->
        <div class="bg-white rounded-xl shadow-lg p-6">
          <h2 class="text-xl font-semibold mb-6 text-gray-800">Configuración del QR</h2>

          <!-- Tipo de QR -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Tipo de QR
            </label>
            <div class="flex gap-4">
              <label class="flex items-center">
                <input
                  v-model="qrType"
                  type="radio"
                  value="url"
                  class="mr-2"
                />
                <span>URL</span>
              </label>
              <label class="flex items-center">
                <input
                  v-model="qrType"
                  type="radio"
                  value="vcard"
                  class="mr-2"
                />
                <span>vCard</span>
              </label>
            </div>
          </div>

          <!-- Formulario URL -->
          <div v-if="qrType === 'url'" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                URL
              </label>
              <input
                v-model="urlData"
                type="url"
                placeholder="https://ejemplo.com"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>
          </div>

          <!-- Formulario vCard -->
          <div v-if="qrType === 'vcard'" class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Nombre
                </label>
                <input
                  v-model="vcardData.firstName"
                  type="text"
                  placeholder="Juan"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Apellido
                </label>
                <input
                  v-model="vcardData.lastName"
                  type="text"
                  placeholder="Pérez"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                />
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Organización
              </label>
              <input
                v-model="vcardData.organization"
                type="text"
                placeholder="Mi Empresa"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Cargo
              </label>
              <input
                v-model="vcardData.title"
                type="text"
                placeholder="Desarrollador"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Teléfono
              </label>
              <input
                v-model="vcardData.phone"
                type="tel"
                placeholder="+34 123 456 789"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                v-model="vcardData.email"
                type="email"
                placeholder="juan@ejemplo.com"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Sitio web
              </label>
              <input
                v-model="vcardData.website"
                type="url"
                placeholder="https://ejemplo.com"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Dirección
              </label>
              <input
                v-model="vcardData.address"
                type="text"
                placeholder="Calle, Ciudad, País"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>
          </div>

          <!-- Imagen central -->
          <div class="mt-6">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Imagen central (opcional)
            </label>
            <input
              ref="imageInput"
              type="file"
              accept="image/*"
              @change="handleImageSelect"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            />
            <p class="text-xs text-gray-500 mt-1">Formatos: JPG, PNG, GIF (máx. 5MB)</p>
            <div v-if="selectedImage" class="mt-2">
              <img :src="selectedImagePreview" alt="Preview" class="w-24 h-24 object-cover rounded-lg border" />
            </div>
          </div>

          <!-- Botones -->
          <div class="mt-6 flex gap-4">
            <button
              @click="generateQR"
              :disabled="loading || !isFormValid"
              class="flex-1 bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span v-if="!loading">Generar QR</span>
              <span v-else>Generando...</span>
            </button>
            <button
              v-if="generatedQR"
              @click="saveQR"
              :disabled="saving"
              class="px-6 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span v-if="!saving">Guardar</span>
              <span v-else>Guardando...</span>
            </button>
          </div>
        </div>

        <!-- Preview del QR -->
        <div class="bg-white rounded-xl shadow-lg p-6">
          <h2 class="text-xl font-semibold mb-6 text-gray-800">Vista previa</h2>
          
          <div v-if="generatedQR" class="space-y-4">
            <div class="flex justify-center">
              <img :src="generatedQR.png" alt="QR Code" class="max-w-full h-auto rounded-lg border-4 border-gray-200" />
            </div>
            
            <div class="flex gap-4 justify-center">
              <button
                @click="downloadPNG"
                class="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
              >
                Descargar PNG
              </button>
              <button
                @click="downloadSVG"
                class="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
              >
                Descargar SVG
              </button>
            </div>
          </div>
          
          <div v-else class="flex items-center justify-center h-64 border-2 border-dashed border-gray-300 rounded-lg">
            <p class="text-gray-400">El QR aparecerá aquí</p>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import api from '@/services/api'

const router = useRouter()
const authStore = useAuthStore()

const qrType = ref('url')
const urlData = ref('')
const vcardData = ref({
  firstName: '',
  lastName: '',
  organization: '',
  title: '',
  phone: '',
  email: '',
  website: '',
  address: ''
})

const selectedImage = ref(null)
const selectedImagePreview = ref(null)
const imageInput = ref(null)
const generatedQR = ref(null)
const loading = ref(false)
const saving = ref(false)

const isFormValid = computed(() => {
  if (qrType.value === 'url') {
    return urlData.value.trim() !== ''
  } else {
    return vcardData.value.firstName.trim() !== '' || vcardData.value.email.trim() !== ''
  }
})

const handleImageSelect = (event) => {
  const file = event.target.files[0]
  if (file) {
    selectedImage.value = file
    const reader = new FileReader()
    reader.onload = (e) => {
      selectedImagePreview.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const generateQR = async () => {
  loading.value = true
  generatedQR.value = null

  try {
    const formData = new FormData()
    formData.append('type', qrType.value)
    
    if (qrType.value === 'url') {
      formData.append('data', urlData.value)
    } else {
      formData.append('data', JSON.stringify(vcardData.value))
    }
    
    if (selectedImage.value) {
      formData.append('image', selectedImage.value)
    }

    const response = await api.post('/qr/generate', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })

    generatedQR.value = response.data
  } catch (error) {
    alert(error.response?.data?.error || 'Error al generar QR')
  } finally {
    loading.value = false
  }
}

const saveQR = async () => {
  if (!generatedQR.value) return

  saving.value = true
  try {
    const dataToSave = qrType.value === 'url' ? urlData.value : vcardData.value
    
    await api.post('/qr/save', {
      type: qrType.value,
      data: dataToSave,
      imageUrl: generatedQR.value.imageUrl
    })

    alert('QR guardado exitosamente')
  } catch (error) {
    alert(error.response?.data?.error || 'Error al guardar QR')
  } finally {
    saving.value = false
  }
}

const downloadPNG = () => {
  if (!generatedQR.value) return
  
  const link = document.createElement('a')
  link.href = generatedQR.value.png
  link.download = `qr-${Date.now()}.png`
  link.click()
}

const downloadSVG = () => {
  if (!generatedQR.value) return
  
  // Asegurar que el SVG tenga la codificación correcta
  const svgContent = generatedQR.value.svg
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
</script>

