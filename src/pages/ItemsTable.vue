<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-4">
      <h4 class="text-h6 font-weight-bold">DPM Items Table</h4>
      <v-btn
        prepend-icon="mdi-refresh"
        variant="tonal"
        :loading="batchStore.loading"
        @click="batchStore.fetchFlatItems()"
      >
        Refresh
      </v-btn>
    </div>

    <v-card>
      <v-data-table
        :headers="columns"
        :items="batchStore.flatItems"
        :loading="batchStore.loading"
        density="compact"
        :items-per-page="-1"
        hide-default-footer
        class="items-flat-table"
      >
        <!-- BATCH ID -->
        <template #item.batch_description="{ item }">
          <span :style="{ color: getBatchCodeColor(item.batch_description), fontWeight: 'bold' }">
            {{ item.batch_description }}
          </span>
        </template>

        <!-- Quantity columns -->
        <template #item.initial_import="{ item }">
          {{ item.initial_import }}
        </template>
        <template #item.sold_units="{ item }">
          <span style="color: #1890ff; font-weight: bold">{{ item.sold_units }}</span>
        </template>
        <template #item.paid_units="{ item }">
          <span style="color: #52c41a; font-weight: bold">{{ item.paid_units }}</span>
        </template>
        <template #item.remaining_units="{ item }">
          <span :style="{ color: item.remaining_units > 0 ? '#faad14' : '#52c41a', fontWeight: 'bold' }">
            {{ item.remaining_units }}
          </span>
        </template>

        <!-- Status -->
        <template #item.status="{ item }">
          <div class="d-flex ga-1">
            <v-chip
              v-if="item.remaining_units <= 0 && item.initial_import > 0"
              color="info"
              size="x-small"
              label
            >
              SOLD OUT
            </v-chip>
            <v-chip
              v-if="item.sold_units > 0 && item.paid_units >= item.sold_units"
              color="success"
              size="x-small"
              label
              style="cursor: pointer"
              @click="openInvoiceDialog(item, 'PAID')"
            >
              PAID
            </v-chip>
            <v-chip
              v-else-if="item.sold_units > 0 && item.paid_units < item.sold_units"
              color="error"
              size="x-small"
              label
              style="cursor: pointer"
              @click="openInvoiceDialog(item, 'UNPAID')"
            >
              UNPAID
            </v-chip>
          </div>
        </template>

        <!-- Totals Row -->
        <template #body.append>
          <tr class="font-weight-bold" style="background: rgba(255,255,255,0.06)">
            <td>Totals</td>
            <td></td>
            <td class="text-center">{{ totals.initial_import }}</td>
            <td class="text-center" style="color: #1890ff">{{ totals.sold_units }}</td>
            <td class="text-center" style="color: #52c41a">{{ totals.paid_units }}</td>
            <td class="text-center" style="color: #faad14">{{ totals.remaining_units }}</td>
            <td></td>
          </tr>
        </template>
      </v-data-table>
    </v-card>

    <!-- Invoice Dialog -->
    <v-dialog v-model="invoiceDialog" max-width="750" scrollable>
      <v-card>
        <v-card-title class="d-flex align-center justify-space-between">
          <span class="text-subtitle-1 font-weight-bold">
            {{ dialogTitle }}
          </span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="invoiceDialog = false" />
        </v-card-title>

        <v-card-text class="pa-0">
          <v-data-table
            :headers="invoiceColumns"
            :items="invoiceRows"
            :loading="invoiceLoading"
            density="compact"
            :items-per-page="-1"
            hide-default-footer
            class="items-flat-table"
            no-data-text="No invoices found for this item."
          >
            <template #item.status="{ item }">
              <v-chip
                :color="item.status === 'PAID' ? 'success' : 'error'"
                size="x-small"
                label
              >
                {{ item.status }}
              </v-chip>
            </template>
            <template #item.amount="{ item }">
              {{ formatCurrency(item.amount) }}
            </template>
            <template #item.balance="{ item }">
              {{ formatCurrency(item.balance) }}
            </template>
          </v-data-table>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useBatchStore } from '../store/batch'
import { dpmApi } from '../api/dpm'
import { getBatchCodeColor } from '../utils/formatters'

const batchStore = useBatchStore()

const columns = [
  { title: 'Batch ID', key: 'batch_description', width: 100 },
  { title: 'Item Name', key: 'item_name', minWidth: 175 },
  { title: 'Initial Import', key: 'initial_import', width: 110, align: 'center' },
  { title: 'Sold Units', key: 'sold_units', width: 100, align: 'center' },
  { title: 'Paid Units', key: 'paid_units', width: 100, align: 'center' },
  { title: 'Rem. Units', key: 'remaining_units', width: 100, align: 'center' },
  { title: 'Status', key: 'status', width: 160, align: 'center', sortable: false },
]

const invoiceColumns = [
  { title: 'Invoice #', key: 'invoice_id', width: 90, align: 'center' },
  { title: 'Date', key: 'invoice_date', width: 120 },
  { title: 'Customer', key: 'customer_name', minWidth: 150 },
  { title: 'Qty', key: 'quantity', width: 60, align: 'center' },
  { title: 'Amount', key: 'amount', width: 110, align: 'end' },
  { title: 'Balance', key: 'balance', width: 110, align: 'end' },
  { title: 'Status', key: 'status', width: 100, align: 'center' },
]

const invoiceDialog = ref(false)
const invoiceLoading = ref(false)
const invoiceRows = ref([])
const dialogTitle = ref('')

function formatCurrency(value) {
  return Number(value).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

async function openInvoiceDialog(item, statusLabel) {
  dialogTitle.value = `${item.item_name} - ${statusLabel} Invoices`
  invoiceRows.value = []
  invoiceDialog.value = true
  invoiceLoading.value = true

  try {
    const res = await dpmApi.getItemInvoices(item.item_id)
    invoiceRows.value = res.data
  } catch {
    invoiceRows.value = []
  } finally {
    invoiceLoading.value = false
  }
}

const totals = computed(() => {
  const data = batchStore.flatItems
  const sum = (key) => data.reduce((s, r) => s + (r[key] || 0), 0)
  return {
    initial_import: sum('initial_import'),
    sold_units: sum('sold_units'),
    paid_units: sum('paid_units'),
    remaining_units: sum('remaining_units'),
  }
})

onMounted(() => {
  batchStore.fetchFlatItems()
})
</script>

<style scoped>
.items-flat-table :deep(th),
.items-flat-table :deep(td) {
  white-space: nowrap;
  font-size: 0.8rem !important;
}
</style>
