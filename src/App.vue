<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

interface Catatan {
  id: number
  judul: string
  kategori: string
  isi: string
  created_at: string
}

const daftarCatatan = ref<Catatan[]>([])
const judul = ref('')
const kategori = ref('Kuliah')
const isi = ref('')
const cari = ref('')
const filterKategori = ref('Semua')
const loading = ref(false)

const daftarKategori = ['Kuliah', 'Pribadi', 'Ide Proyek', 'Penting']

const catatanTampil = computed(() => {
  return daftarCatatan.value.filter((item) => {
    const cocokKategori =
      filterKategori.value === 'Semua' || item.kategori === filterKategori.value
    const q = cari.value.toLowerCase()
    const cocokCari =
      item.judul.toLowerCase().includes(q) || item.isi.toLowerCase().includes(q)
    return cocokKategori && cocokCari
  })
})

async function muatCatatan() {
  loading.value = true
  try {
    const res = await fetch('/api/catatan')
    daftarCatatan.value = await res.json()
  } finally {
    loading.value = false
  }
}

async function simpanCatatan() {
  if (!judul.value.trim() || !isi.value.trim()) return
  await fetch('/api/catatan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      judul: judul.value.trim(),
      kategori: kategori.value,
      isi: isi.value.trim(),
    }),
  })
  judul.value = ''
  isi.value = ''
  await muatCatatan()
}

async function hapusCatatan(id: number) {
  if (!confirm('Hapus catatan ini?')) return
  await fetch(`/api/catatan/${id}`, { method: 'DELETE' })
  await muatCatatan()
}

onMounted(muatCatatan)
</script>

<template>
  <div class="container">
    <header class="header">
      <div>
        <h1>📓 Vue Buku Catatan</h1>
        <p>Simpan catatan kuliah, ide proyek, dan pengingat harian berbasis Vue 3 + Cloudflare D1</p>
      </div>
      <span class="badge">{{ catatanTampil.length }} Catatan</span>
    </header>

    <section class="card form-box">
      <h2>+ Tulis Catatan Baru</h2>
      <form @submit.prevent="simpanCatatan" class="form-grid">
        <div class="row">
          <input v-model="judul" type="text" placeholder="Judul catatan..." required class="input" />
          <select v-model="kategori" class="select">
            <option v-for="kat in daftarKategori" :key="kat" :value="kat">{{ kat }}</option>
          </select>
        </div>
        <textarea
          v-model="isi"
          rows="3"
          placeholder="Tulis isi catatan di sini..."
          required
          class="textarea"
        ></textarea>
        <div class="actions">
          <button type="submit" class="btn-primary">Simpan Catatan</button>
        </div>
      </form>
    </section>

    <div class="toolbar">
      <input v-model="cari" type="text" placeholder="Cari judul atau isi catatan..." class="input search" />
      <select v-model="filterKategori" class="select">
        <option value="Semua">Semua Kategori</option>
        <option v-for="kat in daftarKategori" :key="kat" :value="kat">{{ kat }}</option>
      </select>
    </div>

    <div v-if="loading" class="empty">Memuat catatan...</div>
    <div v-else-if="!catatanTampil.length" class="empty">
      Belum ada catatan tersimpan. Mulai tulis catatan pertamamu di atas!
    </div>

    <section v-else class="grid">
      <article v-for="item in catatanTampil" :key="item.id" class="card note-card">
        <div class="note-top">
          <span class="tag">{{ item.kategori }}</span>
          <button @click="hapusCatatan(item.id)" class="btn-del" title="Hapus">Hapus</button>
        </div>
        <h3>{{ item.judul }}</h3>
        <p class="note-body">{{ item.isi }}</p>
        <small class="date">{{ new Date(item.created_at).toLocaleDateString('id-ID') }}</small>
      </article>
    </section>
  </div>
</template>

<style scoped>
.container {
  max-width: 860px;
  margin: 0 auto;
  padding: 24px 16px;
  font-family: system-ui, -apple-system, sans-serif;
  color: #1e293b;
}
.header {
  background: linear-gradient(135deg, #0f766e, #0d9488);
  color: white;
  padding: 20px 24px;
  border-radius: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.header h1 { margin: 0 0 4px; font-size: 1.5rem; }
.header p { margin: 0; font-size: 0.875rem; opacity: 0.9; }
.badge {
  background: rgba(255, 255, 255, 0.2);
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
}
.card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 18px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}
.form-box { margin-bottom: 20px; }
.form-box h2 { margin: 0 0 12px; font-size: 1rem; color: #0f766e; }
.form-grid { display: flex; flex-direction: column; gap: 10px; }
.row { display: flex; gap: 10px; }
.input, .select, .textarea {
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.9rem;
  font-family: inherit;
}
.input { flex: 1; }
.actions { display: flex; justify-content: flex-end; }
.btn-primary {
  background: #0f766e;
  color: white;
  border: none;
  padding: 10px 18px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}
.btn-primary:hover { background: #115e59; }
.toolbar { display: flex; gap: 10px; margin-bottom: 16px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; }
.note-card { display: flex; flex-direction: column; gap: 8px; }
.note-top { display: flex; justify-content: space-between; align-items: center; }
.tag {
  background: #ccfbf1;
  color: #0f766e;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 999px;
}
.btn-del {
  background: none;
  border: none;
  color: #e11d48;
  font-size: 0.75rem;
  cursor: pointer;
}
.note-card h3 { margin: 0; font-size: 1.05rem; }
.note-body { margin: 0; font-size: 0.9rem; color: #475569; white-space: pre-wrap; flex: 1; }
.date { color: #94a3b8; font-size: 0.75rem; }
.empty {
  text-align: center;
  padding: 40px;
  background: #f8fafc;
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
  color: #64748b;
}
</style>
