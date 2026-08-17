<template>
  <div>
    <div v-if="batchStore.loading && !batch" class="d-flex justify-center align-center" style="min-height: 300px">
      <v-progress-circular indeterminate size="48" color="primary" />
    </div>

    <template v-else-if="batch">
      <!-- Header -->
      <div class="d-flex align-center flex-wrap ga-3 mb-4">
        <v-btn icon="mdi-arrow-left" variant="text" @click="router.push('/batches')" />
        <h4
          class="text-h6 font-weight-bold"
          :style="{ color: getBatchCodeColor(batch.batch_description) }"
        >
          {{ batch.batch_description }}
        </h4>
        <v-chip :color="batch.is_fully_paid ? 'success' : 'error'" size="small" label>
          {{ batch.is_fully_paid ? 'FULLY PAID' : 'UNPAID' }}
        </v-chip>
      </div>

      <!-- Batch Info Card -->
      <v-card class="mb-4" color="surface-variant">
        <v-card-text>
          <v-row dense>
            <v-col cols="12" sm="6" md="3">
              <div class="text-caption text-medium-emphasis">Supplier</div>
              <div class="text-body-2">{{ batch.supplier?.name || '-' }}</div>
            </v-col>
            <v-col cols="12" sm="6" md="3">
              <div class="text-caption text-medium-emphasis">Date Ordered</div>
              <div class="text-body-2">{{ formatDate(batch.date_ordered) }}</div>
            </v-col>
            <v-col cols="12" sm="6" md="3">
              <div class="text-caption text-medium-emphasis">Date Arrived</div>
              <div class="text-body-2">{{ formatDate(batch.date_arrived) }}</div>
            </v-col>
            <v-col cols="12" sm="6" md="3">
              <div class="text-caption text-medium-emphasis">Last Checked</div>
              <div class="text-body-2">
                {{ batch.date_last_checked ? `${formatDate(batch.date_last_checked)} by ${batch.checked_by || '-'}` : '-' }}
              </div>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>

      <!-- Tabs -->
      <v-card>
        <v-tabs v-model="activeTab" color="primary">
          <v-tab value="items">Items</v-tab>
          <v-tab value="expenses">Expenses</v-tab>
          <v-tab value="ledger">Cash Ledger</v-tab>
        </v-tabs>

        <v-divider />

        <v-window v-model="activeTab">
          <!-- Items Tab -->
          <v-window-item value="items">
            <v-data-table
              :headers="itemHeaders"
              :items="batch.items || []"
              item-value="id"
              density="comfortable"
              :items-per-page="-1"
              hide-default-footer
              show-expand
              :expanded="expandedItems"
            >
              <template #item.sold_units="{ item }">
                <span style="color: #1890ff">{{ item.sold_units || 0 }}</span>
              </template>
              <template #item.paid_units="{ item }">
                <span style="color: #52c41a">{{ item.paid_units || 0 }}</span>
              </template>
              <template #item.remaining_units="{ item }">
                <span :style="{ color: (item.remaining_units || 0) > 0 ? '#faad14' : '#52c41a' }">
                  {{ item.remaining_units || 0 }}
                </span>
              </template>
              <template #item.unit_price="{ item }">
                {{ formatCurrency(item.unit_price) }}
              </template>
              <template #item.selling_price="{ item }">
                {{ formatCurrency(item.selling_price) }}
              </template>
              <template #item.vatable_amount="{ item }">
                {{ formatCurrency(item.vatable_amount) }}
              </template>
              <template #item.vat_12pct="{ item }">
                {{ formatCurrency(item.vat_12pct) }}
              </template>
              <template #item.total_sales="{ item }">
                {{ formatCurrency(item.total_sales) }}
              </template>
              <template #item.total_expected_sales="{ item }">
                <span style="color: #ff4d4f">{{ formatCurrency(item.total_expected_sales) }}</span>
              </template>

              <!-- Expanded Row: Stock Lots + Payments -->
              <template #expanded-row="{ columns: cols, item }">
                <td :colspan="cols.length" class="pa-4" style="background: rgba(0,0,0,0.15)">
                  <div class="text-subtitle-2 font-weight-bold mb-2">Stock Batches</div>
                  <v-table density="compact" class="mb-4">
                    <thead>
                      <tr>
                        <th>Batch ID</th>
                        <th class="text-center">Initial Qty</th>
                        <th class="text-center">Remaining</th>
                        <th class="text-right">Unit Cost</th>
                        <th class="text-right">Shipping</th>
                        <th class="text-center">Paid Qty</th>
                        <th class="text-center">Unpaid Qty</th>
                        <th>Location</th>
                        <th class="text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="lot in (item.stock_lots || [])" :key="lot.id">
                        <td>{{ lot.id }}</td>
                        <td class="text-center">{{ lot.initial_quantity }}</td>
                        <td class="text-center">{{ lot.remaining_quantity }}</td>
                        <td class="text-right">{{ formatCurrency(lot.unit_cost) }}</td>
                        <td class="text-right">{{ formatCurrency(lot.shipping_cost) }}</td>
                        <td class="text-center">
                          <span style="color: #52c41a; font-weight: bold">{{ lot.paid_quantity || 0 }}</span>
                        </td>
                        <td class="text-center">
                          <span
                            v-if="(lot.unpaid_quantity || 0) > 0"
                            style="color: #ff4d4f; font-weight: bold"
                          >{{ lot.unpaid_quantity }}</span>
                          <span v-else>0</span>
                        </td>
                        <td>
                          <div class="d-flex align-center ga-1">
                            <span>{{ lot.unsold_location || '-' }}</span>
                            <v-btn
                              icon="mdi-pencil"
                              variant="text"
                              size="x-small"
                              @click="openLocationEdit(lot)"
                            />
                          </div>
                        </td>
                        <td class="text-center">
                          <template v-if="getUnpaidCount(lot) > 0">
                            <v-btn
                              color="primary"
                              size="small"
                              variant="tonal"
                              prepend-icon="mdi-currency-usd"
                              @click="openPaymentModal(lot, item)"
                            >
                              Pay
                            </v-btn>
                          </template>
                          <v-chip v-else color="success" size="small" label prepend-icon="mdi-check-circle">
                            PAID
                          </v-chip>
                        </td>
                      </tr>
                    </tbody>
                  </v-table>

                  <!-- Payment History -->
                  <template v-if="hasPayments(item)">
                    <div class="text-subtitle-2 font-weight-bold mb-2">Payment History</div>
                    <v-table density="compact">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th class="text-center">Qty Paid</th>
                          <th>Customer</th>
                          <th>Remarks</th>
                          <th class="text-center" style="width: 60px"></th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="payment in getAllPayments(item)" :key="payment.id">
                          <td>{{ formatDate(payment.payment_date) }}</td>
                          <td class="text-center">{{ payment.paid_quantity }}</td>
                          <td>{{ payment.customer_name || '-' }}</td>
                          <td>{{ payment.remarks || '-' }}</td>
                          <td class="text-center">
                            <v-btn
                              icon="mdi-delete"
                              variant="text"
                              size="x-small"
                              color="error"
                              @click="confirmDeletePayment(payment.id)"
                            />
                          </td>
                        </tr>
                      </tbody>
                    </v-table>
                  </template>
                </td>
              </template>
            </v-data-table>
          </v-window-item>

          <!-- Expenses Tab -->
          <v-window-item value="expenses">
            <v-card flat>
              <v-card-text>
                <v-row dense>
                  <v-col cols="12" sm="6">
                    <div class="text-caption text-medium-emphasis">Capital Amount</div>
                    <div class="text-body-1">{{ formatCurrency(batch.capital_amount) }}</div>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <div class="text-caption text-medium-emphasis">Total Freight</div>
                    <div class="text-body-1">{{ formatCurrency(batch.total_freight) }}</div>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <div class="text-caption text-medium-emphasis">Travel Expenses</div>
                    <div class="text-body-1">{{ formatCurrency(batch.total_travel_expenses) }}</div>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <div class="text-caption text-medium-emphasis">Gross Amount</div>
                    <div class="text-body-1">{{ formatCurrency(batch.gross_amount) }}</div>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <div class="text-caption text-medium-emphasis">Net Amount</div>
                    <div
                      class="text-body-1 font-weight-bold"
                      :style="{ color: (batch.net_amount || 0) >= 0 ? '#52c41a' : '#ff4d4f' }"
                    >
                      {{ formatCurrency(batch.net_amount) }}
                    </div>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <div class="text-caption text-medium-emphasis">Break-Even Date</div>
                    <div class="text-body-1">{{ formatDate(batch.break_even_date) }}</div>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
          </v-window-item>

          <!-- Cash Ledger Tab -->
          <v-window-item value="ledger">
            <div class="pa-4">
              <v-btn
                variant="tonal"
                :loading="ledgerStore.loading"
                @click="ledgerStore.fetchCashLedger()"
                class="mb-4"
              >
                Load Cash Ledger
              </v-btn>

              <v-data-table
                :headers="ledgerHeaders"
                :items="ledgerStore.ledger"
                :loading="ledgerStore.loading"
                item-value="no"
                density="comfortable"
                :items-per-page="-1"
                hide-default-footer
              >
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
              </v-data-table>
            </div>
          </v-window-item>
        </v-window>
      </v-card>
    </template>

    <!-- Payment Dialog -->
    <v-dialog v-model="paymentDialog" max-width="500" persistent>
      <v-card>
        <v-card-title>Record Payment -- {{ selectedLot?.item_name || '' }}</v-card-title>
        <v-card-text>
          <v-form ref="paymentFormRef" @submit.prevent="handleRecordPayment">
            <v-text-field
              v-model.number="paymentForm.paid_quantity"
              label="Quantity to Pay"
              type="number"
              :hint="`Max: ${selectedLot?.max_payable || 0}`"
              persistent-hint
              :rules="[
                v => !!v || 'Required',
                v => v > 0 || 'Must be greater than 0',
                v => v <= (selectedLot?.max_payable || 0) || `Max ${selectedLot?.max_payable}`,
              ]"
              class="mb-2"
            />
            <v-text-field
              v-model="paymentForm.payment_date"
              label="Payment Date"
              type="date"
              :rules="[v => !!v || 'Required']"
              class="mb-2"
            />
            <v-text-field
              v-model="paymentForm.customer_name"
              label="Customer Name"
              placeholder="Optional"
              class="mb-2"
            />
            <v-textarea
              v-model="paymentForm.remarks"
              label="Remarks"
              placeholder="Optional"
              rows="2"
              variant="outlined"
            />
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="paymentDialog = false">Cancel</v-btn>
          <v-btn color="primary" variant="flat" :loading="paymentLoading" @click="handleRecordPayment">
            Record Payment
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Location Edit Dialog -->
    <v-dialog v-model="locationDialog" max-width="400">
      <v-card>
        <v-card-title>Edit Location</v-card-title>
        <v-card-text>
          <v-text-field v-model="locationValue" label="Location" autofocus />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="locationDialog = false">Cancel</v-btn>
          <v-btn color="primary" variant="flat" :loading="locationLoading" @click="handleUpdateLocation">
            Save
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete Confirm Dialog -->
    <v-dialog v-model="deleteDialog" max-width="400">
      <v-card>
        <v-card-title>Delete Payment</v-card-title>
        <v-card-text>Are you sure you want to delete this payment?</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" variant="flat" :loading="deleteLoading" @click="handleDeletePayment">
            Delete
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBatchStore } from '../store/batch'
import { useLedgerStore } from '../store/journal'
import { formatCurrency, formatDate, getBatchCodeColor } from '../utils/formatters'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()
const batchStore = useBatchStore()
const ledgerStore = useLedgerStore()
const showSnackbar = inject('snackbar')

const activeTab = ref('items')
const expandedItems = ref([])

// Payment modal state
const paymentDialog = ref(false)
const paymentFormRef = ref(null)
const paymentLoading = ref(false)
const selectedLot = ref(null)
const paymentForm = ref({
  paid_quantity: 0,
  payment_date: dayjs().format('YYYY-MM-DD'),
  customer_name: '',
  remarks: '',
})

// Location edit state
const locationDialog = ref(false)
const locationLoading = ref(false)
const locationLotId = ref(null)
const locationValue = ref('')

// Delete state
const deleteDialog = ref(false)
const deleteLoading = ref(false)
const deletePaymentId = ref(null)

const batch = computed(() => batchStore.selectedBatch)
const batchId = computed(() => route.params.id)

const itemHeaders = [
  { title: 'Item ID', key: 'id', width: 90, align: 'center' },
  { title: 'Item Name', key: 'item_name', width: 200 },
  { title: 'Initial Import', key: 'initial_import', width: 100, align: 'center' },
  { title: 'Sold', key: 'sold_units', width: 70, align: 'center' },
  { title: 'Paid', key: 'paid_units', width: 70, align: 'center' },
  { title: 'Remaining', key: 'remaining_units', width: 80, align: 'center' },
  { title: 'Unit Price', key: 'unit_price', align: 'end' },
  { title: 'JMB-SRP', key: 'selling_price', align: 'end' },
  { title: 'Vatable Amt', key: 'vatable_amount', align: 'end' },
  { title: '12%', key: 'vat_12pct', align: 'end' },
  { title: 'Total Sales', key: 'total_sales', align: 'end' },
  { title: 'Total Expected', key: 'total_expected_sales', align: 'end' },
]

const ledgerHeaders = [
  { title: 'No.', key: 'no', width: 60, align: 'center' },
  { title: 'Description', key: 'description' },
  { title: 'Debit', key: 'debit', width: 150, align: 'end' },
  { title: 'Credit', key: 'credit', width: 150, align: 'end' },
  { title: 'Balance', key: 'balance', width: 150, align: 'end' },
]

function getUnpaidCount(lot) {
  // Use invoice-based sold_units and paid_quantity from backend
  // Falls back to stock-level calculation if sold_units not available
  const sold = lot.sold_units ?? (lot.initial_quantity - lot.remaining_quantity)
  return Math.max(0, sold - (lot.paid_quantity || 0))
}

function hasPayments(item) {
  return (item.stock_lots || []).some((l) => l.dpm_payments?.length > 0)
}

function getAllPayments(item) {
  return (item.stock_lots || []).flatMap((l) => l.dpm_payments || [])
}

function openPaymentModal(lot, item) {
  const unpaid = getUnpaidCount(lot)
  selectedLot.value = { ...lot, max_payable: unpaid, item_name: item.item_name }
  paymentForm.value = {
    paid_quantity: unpaid,
    payment_date: dayjs().format('YYYY-MM-DD'),
    customer_name: '',
    remarks: '',
  }
  paymentDialog.value = true
}

async function handleRecordPayment() {
  const { valid } = await paymentFormRef.value.validate()
  if (!valid) return

  paymentLoading.value = true
  const result = await batchStore.recordPayment({
    item_stock_lot_id: selectedLot.value.id,
    paid_quantity: paymentForm.value.paid_quantity,
    payment_date: paymentForm.value.payment_date,
    customer_name: paymentForm.value.customer_name || null,
    remarks: paymentForm.value.remarks || null,
  })
  paymentLoading.value = false

  if (result.success) {
    showSnackbar('Payment recorded', 'success')
    paymentDialog.value = false
    batchStore.fetchBatchDetail(batchId.value)
  } else {
    showSnackbar(result.message, 'error')
  }
}

function openLocationEdit(lot) {
  locationLotId.value = lot.id
  locationValue.value = lot.unsold_location || ''
  locationDialog.value = true
}

async function handleUpdateLocation() {
  locationLoading.value = true
  const result = await batchStore.updateLotLocation(locationLotId.value, locationValue.value)
  locationLoading.value = false

  if (result.success) {
    showSnackbar('Location updated', 'success')
    locationDialog.value = false
    batchStore.fetchBatchDetail(batchId.value)
  } else {
    showSnackbar(result.message, 'error')
  }
}

function confirmDeletePayment(id) {
  deletePaymentId.value = id
  deleteDialog.value = true
}

async function handleDeletePayment() {
  deleteLoading.value = true
  const result = await batchStore.deletePayment(deletePaymentId.value)
  deleteLoading.value = false

  if (result.success) {
    showSnackbar('Payment deleted', 'success')
    deleteDialog.value = false
    batchStore.fetchBatchDetail(batchId.value)
  } else {
    showSnackbar(result.message, 'error')
  }
}

onMounted(() => {
  batchStore.fetchBatchDetail(batchId.value)
})

onUnmounted(() => {
  batchStore.clearSelectedBatch()
})
</script>
