<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-4">
      <h4 class="text-h6 font-weight-bold">DPM Batches</h4>
      <v-btn
        prepend-icon="mdi-refresh"
        variant="tonal"
        :loading="batchStore.loading"
        @click="batchStore.fetchBatches()"
      >
        Refresh
      </v-btn>
    </div>

    <v-card>
      <v-data-table
        :headers="columns"
        :items="sortedBatches"
        :loading="batchStore.loading"
        item-value="id"
        density="comfortable"
        :items-per-page="-1"
        hide-default-footer
        hover
        @click:row="(e, { item }) => router.push(`/batches/${item.id}`)"
        class="cursor-pointer-rows"
      >
        <template #item.batch_description="{ item }">
          <span :style="{ color: getBatchCodeColor(item.batch_description), fontWeight: 'bold' }">
            {{ item.batch_description }}
          </span>
        </template>
        <template #item.date_ordered="{ item }">
          {{ formatDate(item.date_ordered) }}
        </template>
        <template #item.status="{ item }">
          <v-chip :color="item.status === 'completed' ? 'success' : 'info'" size="small" label>
            {{ (item.status || 'active').toUpperCase() }}
          </v-chip>
        </template>
        <template #item.capital_amount="{ item }">
          {{ formatCurrency(item.capital_amount) }}
        </template>
        <template #item.total_expected_sales="{ item }">
          {{ formatCurrency(item.total_expected_sales) }}
        </template>
        <template #item.total_collected="{ item }">
          <span style="color: #52c41a">{{ formatCurrency(item.total_collected) }}</span>
        </template>
        <template #item.total_collectible="{ item }">
          <span style="color: #ff4d4f">{{ formatCurrency(item.total_collectible) }}</span>
        </template>
        <template #item.is_fully_paid="{ item }">
          <v-chip :color="item.is_fully_paid ? 'success' : 'error'" size="small" label>
            {{ item.is_fully_paid ? 'PAID' : 'UNPAID' }}
          </v-chip>
        </template>
        <template #item.actions="{ item }">
          <div class="d-flex ga-1">
            <v-btn
              icon="mdi-eye"
              variant="text"
              size="small"
              @click.stop="router.push(`/batches/${item.id}`)"
            />
          </div>
        </template>
        <template #body.append>
          <tr class="font-weight-bold" style="background: rgba(255,255,255,0.04)">
            <td colspan="4">Totals</td>
            <td class="text-right">{{ formatCurrency(totals.capital) }}</td>
            <td class="text-right">{{ formatCurrency(totals.expected) }}</td>
            <td class="text-right" style="color: #52c41a">{{ formatCurrency(totals.collected) }}</td>
            <td class="text-right" style="color: #ff4d4f">{{ formatCurrency(totals.collectible) }}</td>
            <td colspan="2"></td>
          </tr>
        </template>
      </v-data-table>
    </v-card>

  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useBatchStore } from '../store/batch'
import { formatCurrency, formatDate, getBatchCodeColor } from '../utils/formatters'

const router = useRouter()
const batchStore = useBatchStore()

const sortedBatches = computed(() => {
  return [...batchStore.batches].sort((a, b) => a.id - b.id)
})

const columns = [
  { title: 'Batch Code', key: 'batch_description', width: 120 },
  { title: 'Purchase Date', key: 'date_ordered', width: 130 },
  { title: 'Status', key: 'status', width: 100 },
  { title: 'Items', key: 'total_items_count', width: 80, align: 'center' },
  { title: 'Total Capital', key: 'capital_amount', align: 'end' },
  { title: 'Total Expected Sales', key: 'total_expected_sales', align: 'end' },
  { title: 'Total Collected', key: 'total_collected', align: 'end' },
  { title: 'Total Collectible', key: 'total_collectible', align: 'end' },
  { title: 'Fully Paid', key: 'is_fully_paid', width: 100, align: 'center' },
  { title: '', key: 'actions', width: 100, sortable: false },
]

const totals = computed(() => {
  const data = batchStore.batches
  return {
    capital: data.reduce((s, r) => s + (r.capital_amount || 0), 0),
    expected: data.reduce((s, r) => s + (r.total_expected_sales || 0), 0),
    collected: data.reduce((s, r) => s + (r.total_collected || 0), 0),
    collectible: data.reduce((s, r) => s + (r.total_collectible || 0), 0),
  }
})


onMounted(() => {
  batchStore.fetchBatches()
})
</script>

<style scoped>
.cursor-pointer-rows :deep(tbody tr) {
  cursor: pointer;
}
</style>
