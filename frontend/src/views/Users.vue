<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex justify-between items-center">
          <h1 class="text-2xl font-bold text-gray-800">Gestión de Usuarios</h1>
          <div class="flex items-center gap-4">
            <router-link
              to="/generator"
              class="text-gray-600 hover:text-primary-600 transition"
            >
              Generador
            </router-link>
            <router-link
              to="/my-qrs"
              class="text-gray-600 hover:text-primary-600 transition"
            >
              Mis QR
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
      <!-- Formulario para crear usuario -->
      <div class="bg-white rounded-xl shadow-lg p-6 mb-8">
        <h2 class="text-xl font-semibold mb-6 text-gray-800">Crear nuevo usuario</h2>
        
        <form @submit.prevent="createUser" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                v-model="newUser.email"
                type="email"
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                placeholder="usuario@ejemplo.com"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Contraseña
              </label>
              <input
                v-model="newUser.password"
                type="password"
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Rol
              </label>
              <select
                v-model="newUser.role"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              >
                <option value="user">Usuario</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
          </div>

          <div v-if="createError" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {{ createError }}
          </div>

          <div v-if="createSuccess" class="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            {{ createSuccess }}
          </div>

          <button
            type="submit"
            :disabled="creating"
            class="px-6 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="!creating">Crear usuario</span>
            <span v-else>Creando...</span>
          </button>
        </form>
      </div>

      <!-- Lista de usuarios -->
      <div class="bg-white rounded-xl shadow-lg p-6">
        <h2 class="text-xl font-semibold mb-6 text-gray-800">Usuarios registrados</h2>
        
        <div v-if="loading" class="text-center py-8">
          <p class="text-gray-600">Cargando usuarios...</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rol
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fecha de creación
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="user in users" :key="user.id" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {{ user.id }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {{ user.email }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span
                    class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                    :class="user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'"
                  >
                    {{ user.role === 'admin' ? 'Administrador' : 'Usuario' }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ new Date(user.created_at).toLocaleString('es-ES') }}
                </td>
              </tr>
            </tbody>
          </table>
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

const users = ref([])
const loading = ref(true)
const creating = ref(false)
const createError = ref('')
const createSuccess = ref('')

const newUser = ref({
  email: '',
  password: '',
  role: 'user'
})

const loadUsers = async () => {
  loading.value = true
  try {
    const response = await api.get('/users')
    users.value = response.data
  } catch (error) {
    alert(error.response?.data?.error || 'Error al cargar usuarios')
  } finally {
    loading.value = false
  }
}

const createUser = async () => {
  createError.value = ''
  createSuccess.value = ''
  creating.value = true

  try {
    await api.post('/users', newUser.value)
    createSuccess.value = 'Usuario creado exitosamente'
    newUser.value = { email: '', password: '', role: 'user' }
    loadUsers()
  } catch (error) {
    createError.value = error.response?.data?.error || 'Error al crear usuario'
  } finally {
    creating.value = false
  }
}

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

onMounted(() => {
  loadUsers()
})
</script>

