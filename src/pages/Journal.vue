<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-4">
      <h4 class="text-h6 font-weight-bold">DPM Cash Position Ledger</h4>
      <v-btn
        prepend-icon="mdi-refresh"
        variant="tonal"
        :loading="ledgerStore.loading"
        @click="ledgerStore.fetchCashLedger()"
      >
        Refresh
      </v-btn>
    </div>

    <v-card>
      <v-data-table
        :headers="columns"
        :items="ledgerStore.ledger"
        :loading="ledgerStore.loading"
        item-value="no"
        density="comfortable"
        :items-per-page="-1"
        hide-default-footer
      >
        <template #item.description="{ item }">
          <div class="d-flex align-center">
            <span
              :style="descriptionStyle(item.description)"
              :class="{ 'sales-row': item.is_sales, 'cursor-pointer': item.is_sales }"
              @click="item.is_sales ? toggleSalesDetail(item) : null"
            >
              <v-icon
                v-if="item.is_sales"
                :icon="expandedBatches[item.batch_id] ? 'mdi-chevron-down' : 'mdi-chevron-right'"
                size="small"
                class="mr-1"
              />
              {{ item.description }}
            </span>
            <v-btn
              v-if="item.editable"
              icon="mdi-pencil"
              size="x-small"
              variant="text"
              class="ml-1"
              @click="openEditDialog(item)"
            />
          </div>
        </template>
        <template #item.debit="{ item }">
          <span v-if="item.debit" style="color: #1890ff">{{ formatCurrency(item.debit) }}</span>
        </template>
        <template #item.credit="{ item }">
          <span v-if="item.credit" style="color: #ff4d4f">{{ formatCurrency(item.credit) }}</span>
        </template>
        <template #item.balance="{ item }">
          <span
            :style="{ color: (item.balance || 0) >= 0 ? '#52c41a' : '#ff4d4f', fontWeight: 'bold' }"
          >{{ formatCurrency(item.balance) }}</span>
        </template>

        <!-- Expanded sales detail row -->
        <template #item.data-table-expand="{ item }">
          <!-- hidden, we handle expand manually -->
        </template>
      </v-data-table>
    </v-card>

    <!-- Sales Detail Dialog -->
    <v-dialog v-model="salesDialog" max-width="850" scrollable>
      <v-card>
        <v-card-title class="d-flex align-center justify-space-between">
          <span class="text-subtitle-1 font-weight-bold">
            {{ salesDialogTitle }} - Paid Invoice Items
          </span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="salesDialog = false" />
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-0">
          <v-progress-linear
            v-if="currentBatchLoading"
            indeterminate
            color="primary"
          />
          <div v-else-if="currentSalesData && currentSalesData.items && currentSalesData.items.length > 0">
            <v-data-table
              :headers="salesColumns"
              :items="currentSalesData.items"
              density="compact"
              :items-per-page="-1"
              hide-default-footer
            >
              <template #item.selling_price="{ item }">
                {{ formatCurrency(item.selling_price) }}
              </template>
              <template #item.line_total="{ item }">
                <span style="font-weight: 600">{{ formatCurrency(item.line_total) }}</span>
              </template>
              <template #item.invoice_date="{ item }">
                {{ formatDate(item.invoice_date) }}
              </template>
              <template #bottom></template>
            </v-data-table>
            <v-divider />
            <div class="d-flex align-center justify-end pa-4 font-weight-bold text-subtitle-1" style="background: rgba(var(--v-theme-surface-variant), 0.15);">
              <span class="mr-2">Total Amount:</span>
              <span class="text-success text-h6 font-weight-bold">{{ formatCurrency(currentSalesData.total_amount) }}</span>
            </div>
          </div>
          <div v-else class="pa-6 text-center text-medium-emphasis">
            No paid invoice items found for this batch.
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Edit Initial Capital Dialog -->
    <v-dialog v-model="editDialog" max-width="400">
      <v-card>
        <v-card-title>Edit Initial Capital</v-card-title>
        <v-card-text>
          <v-text-field
            v-model.number="editValue"
            label="Initial Capital Amount"
            type="number"
            prefix="₱"
            variant="outlined"
            density="comfortable"
            hide-details
          />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="editDialog = false">Cancel</v-btn>
          <v-btn color="primary" variant="flat" :loading="saving" @click="saveCapital">Save</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useLedgerStore } from '../store/journal'
import { formatCurrency, formatDate } from '../utils/formatters'

const ledgerStore = useLedgerStore()

const columns = [
  { title: 'No.', key: 'no', width: 60, align: 'center' },
  { title: 'Description', key: 'description' },
  { title: 'Debit', key: 'debit', width: 150, align: 'end' },
  { title: 'Credit', key: 'credit', width: 150, align: 'end' },
  { title: 'Balance', key: 'balance', width: 150, align: 'end' },
]

const salesColumns = [
  { title: 'Item Name', key: 'item_name' },
  { title: 'Unit Price', key: 'selling_price', width: 120, align: 'end' },
  { title: 'Qty', key: 'quantity', width: 70, align: 'center' },
  { title: 'Total', key: 'line_total', width: 130, align: 'end' },
  { title: 'Invoice Date', key: 'invoice_date', width: 130 },
  { title: 'Customer', key: 'customer_name', width: 150 },
]

function descriptionStyle(desc) {
  if (desc === 'Initial Capital') return { fontWeight: 'bold' }
  if (desc.includes('Sales')) return { color: '#1890ff' }
  if (desc.startsWith('Purchase of')) return { color: '#fa8c16' }
  return {}
}

// Sales detail expansion
const expandedBatches = ref({})
const salesDialog = ref(false)
const salesDialogBatchId = ref(null)

const salesDialogTitle = computed(() => {
  const data = currentSalesData.value
  return data?.batch_description || 'Batch Sales'
})

const currentBatchLoading = computed(() => {
  if (!salesDialogBatchId.value) return false
  return ledgerStore.salesDetailLoading[salesDialogBatchId.value] || false
})

const currentSalesData = computed(() => {
  if (!salesDialogBatchId.value) return null
  return ledgerStore.salesDetail[salesDialogBatchId.value] || null
})

async function toggleSalesDetail(item) {
  if (!item.batch_id) return

  salesDialogBatchId.value = item.batch_id
  salesDialog.value = true
  expandedBatches.value = { ...expandedBatches.value, [item.batch_id]: true }

  // Fetch if not already cached
  if (!ledgerStore.salesDetail[item.batch_id]) {
    await ledgerStore.fetchBatchSalesItems(item.batch_id)
  }
}

// Edit initial capital
const editDialog = ref(false)
const editValue = ref(0)
const saving = ref(false)

function openEditDialog(item) {
  editValue.value = item.debit || 0
  editDialog.value = true
}

async function saveCapital() {
  saving.value = true
  try {
    await ledgerStore.updateInitialCapital(editValue.value)
    editDialog.value = false
  } catch {
    // ignore
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  ledgerStore.fetchCashLedger()
})
</script>

<style scoped>
.sales-row {
  text-decoration: underline;
  text-decoration-style: dotted;
  text-underline-offset: 3px;
}
.cursor-pointer {
  cursor: pointer;
}
.sales-row:hover {
  text-decoration-style: solid;
  opacity: 0.85;
}
</style>
