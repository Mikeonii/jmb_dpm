<template>
  <div>
    <h4 class="text-h6 font-weight-bold mb-4">Cash Collected Per Batch (CCPB)</h4>

    <v-card>
      <v-data-table
        :headers="columns"
        :items="summaryStore.ccpb"
        :loading="summaryStore.loading"
        item-value="batch_code"
        density="comfortable"
        :items-per-page="-1"
        hide-default-footer
      >
        <template #item.batch_code="{ item }">
          <span class="font-weight-bold">{{ item.batch_code }}</span>
        </template>
        <template #item.total_collected="{ item }">
          <span style="color: #52c41a">{{ formatCurrency(item.total_collected) }}</span>
        </template>
        <template #item.total_expected="{ item }">
          <span style="color: #ff4d4f">{{ formatCurrency(item.total_expected) }}</span>
        </template>
        <template #item.is_fully_paid="{ item }">
          <v-chip :color="item.is_fully_paid ? 'success' : 'error'" size="small" label>
            {{ item.is_fully_paid ? 'YES' : 'NO' }}
          </v-chip>
        </template>
        <template #item.total_collectible="{ item }">
          {{ formatCurrency(item.total_collectible) }}
        </template>
        <template #body.append>
          <tr class="font-weight-bold" style="background: rgba(255,255,255,0.04)">
            <td>Total</td>
            <td class="text-right" style="color: #52c41a">{{ formatCurrency(totals.collected) }}</td>
            <td class="text-right" style="color: #ff4d4f">{{ formatCurrency(totals.expected) }}</td>
            <td></td>
            <td class="text-right">{{ formatCurrency(totals.collectible) }}</td>
          </tr>
        </template>
      </v-data-table>
    </v-card>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useSummaryStore } from '../store/summary'
import { formatCurrency } from '../utils/formatters'

const summaryStore = useSummaryStore()

const columns = [
  { title: 'Batch', key: 'batch_code', width: 120 },
  { title: 'Total Collected', key: 'total_collected', align: 'end' },
  { title: 'Total Expected', key: 'total_expected', align: 'end' },
  { title: 'Fully Paid?', key: 'is_fully_paid', width: 120, align: 'center' },
  { title: 'Total Collectible + Rem. Gross Sales', key: 'total_collectible', align: 'end' },
]

const totals = computed(() => {
  const data = summaryStore.ccpb
  return {
    collected: data.reduce((s, r) => s + (r.total_collected || 0), 0),
    expected: data.reduce((s, r) => s + (r.total_expected || 0), 0),
    collectible: data.reduce((s, r) => s + (r.total_collectible || 0), 0),
  }
})

onMounted(() => {
  summaryStore.fetchCCPB()
})
</script>
