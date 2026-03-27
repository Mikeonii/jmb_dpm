<template>
  <div>
    <div v-if="loading && !summaryStore.summary" class="d-flex justify-center align-center" style="min-height: 300px">
      <v-progress-circular indeterminate size="48" color="primary" />
    </div>

    <template v-else>
      <h4 class="text-h6 font-weight-bold mb-4">Sales Summary</h4>

      <v-row class="mb-6">
        <v-col cols="12" sm="6" lg="3">
          <v-card color="surface-variant">
            <v-card-text>
              <div class="d-flex align-center mb-2">
                <v-icon color="primary" class="mr-2">mdi-currency-usd</v-icon>
                <span class="text-body-2 text-medium-emphasis">Total Rem. Gross Sales</span>
              </div>
              <div class="text-h5 font-weight-bold" style="color: #1890ff">
                {{ formatCurrency(summaryStore.summary?.total_remaining_gross_sales || 0) }}
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" sm="6" lg="3">
          <v-card color="surface-variant">
            <v-card-text>
              <div class="d-flex align-center mb-2">
                <v-icon color="success" class="mr-2">mdi-shopping</v-icon>
                <span class="text-body-2 text-medium-emphasis">Total Rem. Merchandise</span>
              </div>
              <div class="text-h5 font-weight-bold" style="color: #52c41a">
                {{ formatCurrency(summaryStore.summary?.total_remaining_merchandise || 0) }}
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" sm="6" lg="3">
          <v-card color="surface-variant">
            <v-card-text>
              <div class="d-flex align-center mb-2">
                <v-icon color="warning" class="mr-2">mdi-credit-card</v-icon>
                <span class="text-body-2 text-medium-emphasis">Total Collectible</span>
              </div>
              <div class="text-h5 font-weight-bold" style="color: #faad14">
                {{ formatCurrency(summaryStore.summary?.total_collectible || 0) }}
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" sm="6" lg="3">
          <v-card color="surface-variant">
            <v-card-text>
              <div class="d-flex align-center mb-2">
                <v-icon color="secondary" class="mr-2">mdi-chart-line</v-icon>
                <span class="text-body-2 text-medium-emphasis">Grand Total</span>
              </div>
              <div class="text-h5 font-weight-bold" style="color: #722ed1">
                {{ formatCurrency(summaryStore.summary?.grand_total || 0) }}
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <h4 class="text-h6 font-weight-bold mb-4">Cash Collected Per Batch (CCPB)</h4>

      <v-card>
        <v-data-table
          :headers="ccpbHeaders"
          :items="summaryStore.ccpb"
          :loading="loading"
          item-value="batch_code"
          density="comfortable"
          :items-per-page="-1"
          hide-default-footer
        >
          <template #item.total_collected="{ item }">
            <span>{{ formatCurrency(item.total_collected) }}</span>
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
            <span>{{ formatCurrency(item.total_collectible) }}</span>
          </template>
          <template #body.append>
            <tr class="font-weight-bold" style="background: rgba(255,255,255,0.04)">
              <td>Total</td>
              <td class="text-right">{{ formatCurrency(ccpbTotals.collected) }}</td>
              <td class="text-right" style="color: #ff4d4f">{{ formatCurrency(ccpbTotals.expected) }}</td>
              <td></td>
              <td class="text-right">{{ formatCurrency(ccpbTotals.collectible) }}</td>
            </tr>
          </template>
        </v-data-table>
      </v-card>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useSummaryStore } from '../store/summary'
import { formatCurrency } from '../utils/formatters'

const summaryStore = useSummaryStore()
const loading = computed(() => summaryStore.loading)

const ccpbHeaders = [
  { title: 'Batch', key: 'batch_code', width: 100 },
  { title: 'Total Collected', key: 'total_collected', align: 'end' },
  { title: 'Total Expected', key: 'total_expected', align: 'end' },
  { title: 'Fully Paid?', key: 'is_fully_paid', align: 'center' },
  { title: 'Collectible + Rem. Sales', key: 'total_collectible', align: 'end' },
]

const ccpbTotals = computed(() => {
  const data = summaryStore.ccpb
  return {
    collected: data.reduce((s, r) => s + (r.total_collected || 0), 0),
    expected: data.reduce((s, r) => s + (r.total_expected || 0), 0),
    collectible: data.reduce((s, r) => s + (r.total_collectible || 0), 0),
  }
})

onMounted(() => {
  summaryStore.fetchSummary()
  summaryStore.fetchCCPB()
})
</script>
