<template>
  <div>
    <!-- Loading State -->
    <div v-if="loading && !data" class="d-flex justify-center align-center" style="min-height: 400px">
      <v-progress-circular indeterminate size="48" color="primary" />
    </div>

    <template v-else-if="data">
      <!-- Page Title -->
      <div class="d-flex align-center mb-6">
        <v-icon size="28" color="primary" class="mr-3">mdi-chart-box</v-icon>
        <h4 class="text-h5 font-weight-bold">Overview</h4>
        <v-spacer />
        <OverviewExport :data="data" class="mr-2" />
        <v-btn
          variant="text"
          size="small"
          prepend-icon="mdi-refresh"
          :loading="loading"
          @click="refresh"
        >
          Refresh
        </v-btn>
      </div>

      <!-- Primary Metric Cards -->
      <v-row class="mb-2">
        <!-- Summary of Sales -->
        <v-col cols="12" sm="6" lg="3">
          <v-card
            class="metric-card"
            :class="{ 'metric-card-active': activeCard === 'sales' }"
            style="border-top: 3px solid #1890ff; cursor: pointer"
            @click="toggleCard('sales')"
          >
            <v-card-text class="pa-5">
              <div class="d-flex align-center mb-3">
                <v-avatar size="40" color="primary" variant="tonal" rounded="lg">
                  <v-icon size="22">mdi-cash-register</v-icon>
                </v-avatar>
                <v-spacer />
                <v-chip size="x-small" color="primary" variant="tonal" label>
                  {{ data.total_sold_units }} units sold
                </v-chip>
              </div>
              <div class="text-body-2 text-medium-emphasis mb-1">Total Sales</div>
              <div class="text-h5 font-weight-bold" style="color: #1890ff">
                {{ formatCurrency(data.total_sales) }}
              </div>
              <div class="text-caption text-medium-emphasis mt-1">
                Collected: {{ formatCurrency(data.total_collected) }}
              </div>
              <div class="text-caption mt-2" style="color: #1890ff">
                <v-icon size="12" class="mr-1">{{ activeCard === 'sales' ? 'mdi-chevron-up' : 'mdi-chevron-down' }}</v-icon>
                Click to {{ activeCard === 'sales' ? 'hide' : 'view' }} rows
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- Cash Left -->
        <v-col cols="12" sm="6" lg="3">
          <v-card
            class="metric-card"
            :class="{ 'metric-card-active': activeCard === 'cash' }"
            :style="'border-top: 3px solid ' + (data.cash_left >= 0 ? '#52c41a' : '#ff4d4f') + '; cursor: pointer'"
            @click="toggleCard('cash')"
          >
            <v-card-text class="pa-5">
              <div class="d-flex align-center mb-3">
                <v-avatar size="40" :color="data.cash_left >= 0 ? 'success' : 'error'" variant="tonal" rounded="lg">
                  <v-icon size="22">mdi-wallet</v-icon>
                </v-avatar>
                <v-spacer />
                <v-chip
                  size="x-small"
                  :color="data.cash_left >= 0 ? 'success' : 'error'"
                  variant="tonal"
                  label
                >
                  {{ data.cash_left >= 0 ? 'Positive' : 'Negative' }}
                </v-chip>
              </div>
              <div class="text-body-2 text-medium-emphasis mb-1">Cash Left</div>
              <div class="text-h5 font-weight-bold" :style="'color: ' + (data.cash_left >= 0 ? '#52c41a' : '#ff4d4f')">
                {{ formatCurrency(Math.abs(data.cash_left)) }}
              </div>
              <div class="text-caption text-medium-emphasis mt-1">
                Total Capital: {{ formatCurrency(data.total_capital) }}
              </div>
              <div class="text-caption mt-2" :style="'color: ' + (data.cash_left >= 0 ? '#52c41a' : '#ff4d4f')">
                <v-icon size="12" class="mr-1">{{ activeCard === 'cash' ? 'mdi-chevron-up' : 'mdi-chevron-down' }}</v-icon>
                Click to {{ activeCard === 'cash' ? 'hide' : 'view' }} rows
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- Inventory Remaining -->
        <v-col cols="12" sm="6" lg="3">
          <v-card
            class="metric-card"
            :class="{ 'metric-card-active': activeCard === 'inventory' }"
            style="border-top: 3px solid #722ed1; cursor: pointer"
            @click="toggleCard('inventory')"
          >
            <v-card-text class="pa-5">
              <div class="d-flex align-center mb-3">
                <v-avatar size="40" color="secondary" variant="tonal" rounded="lg">
                  <v-icon size="22">mdi-package-variant</v-icon>
                </v-avatar>
                <v-spacer />
                <v-chip size="x-small" color="secondary" variant="tonal" label>
                  {{ formatNumber(data.inventory_units) }} units
                </v-chip>
              </div>
              <div class="text-body-2 text-medium-emphasis mb-1">Inventory Remaining</div>
              <div class="text-h5 font-weight-bold" style="color: #722ed1">
                {{ formatCurrency(data.inventory_value) }}
              </div>
              <div class="text-caption text-medium-emphasis mt-1">
                At cost: {{ formatCurrency(data.inventory_cost) }}
              </div>
              <div class="text-caption mt-2" style="color: #722ed1">
                <v-icon size="12" class="mr-1">{{ activeCard === 'inventory' ? 'mdi-chevron-up' : 'mdi-chevron-down' }}</v-icon>
                Click to {{ activeCard === 'inventory' ? 'hide' : 'view' }} rows
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- Collectible Amounts -->
        <v-col cols="12" sm="6" lg="3">
          <v-card
            class="metric-card"
            :class="{ 'metric-card-active': activeCard === 'collectible' }"
            style="border-top: 3px solid #faad14; cursor: pointer"
            @click="toggleCard('collectible')"
          >
            <v-card-text class="pa-5">
              <div class="d-flex align-center mb-3">
                <v-avatar size="40" color="warning" variant="tonal" rounded="lg">
                  <v-icon size="22">mdi-credit-card-clock</v-icon>
                </v-avatar>
                <v-spacer />
                <v-chip size="x-small" color="warning" variant="tonal" label>
                  {{ data.total_sold_units - data.total_paid_units }} unpaid
                </v-chip>
              </div>
              <div class="text-body-2 text-medium-emphasis mb-1">Collectible Amounts</div>
              <div class="text-h5 font-weight-bold" style="color: #faad14">
                {{ formatCurrency(data.total_collectible) }}
              </div>
              <div class="text-caption text-medium-emphasis mt-1">
                {{ data.total_paid_units }} of {{ data.total_sold_units }} units paid
              </div>
              <div class="text-caption mt-2" style="color: #faad14">
                <v-icon size="12" class="mr-1">{{ activeCard === 'collectible' ? 'mdi-chevron-up' : 'mdi-chevron-down' }}</v-icon>
                Click to {{ activeCard === 'collectible' ? 'hide' : 'view' }} rows
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- Detail Rows Section -->
      <v-expand-transition>
        <v-card v-if="activeCard" class="mb-6">
          <v-card-title class="d-flex align-center pa-4">
            <v-icon :color="detailConfig.color" class="mr-2" size="20">{{ detailConfig.icon }}</v-icon>
            <span class="text-subtitle-1 font-weight-bold">{{ detailConfig.title }}</span>
            <v-spacer />
            <v-btn
              v-if="activeCard === 'inventory'"
              size="small"
              variant="text"
              prepend-icon="mdi-printer"
              class="mr-2"
              @click="printInventory"
            >
              Print
            </v-btn>
            <v-btn icon size="small" variant="text" @click="activeCard = null">
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </v-card-title>
          <v-divider />

          <!-- Loading detail data -->
          <div v-if="detailLoading" class="d-flex justify-center pa-8">
            <v-progress-circular indeterminate size="32" color="primary" />
          </div>

          <!-- Sales Detail Table -->
          <v-data-table
            v-else-if="activeCard === 'sales' && salesRows.length"
            :headers="salesHeaders"
            :items="salesRows"
            density="compact"
            :items-per-page="15"
            class="detail-table"
          >
            <template #item.batch_description="{ item }">
              <span class="font-weight-medium">{{ item.batch_description }}</span>
            </template>
            <template #item.selling_price="{ item }">
              {{ formatCurrency(item.selling_price) }}
            </template>
            <template #item.total_sales="{ item }">
              <span class="font-weight-bold" style="color: #1890ff">{{ formatCurrency(item.total_sales) }}</span>
            </template>
            <template #item.total_paid_amount="{ item }">
              <span style="color: #52c41a">{{ formatCurrency(item.total_paid_amount) }}</span>
            </template>
            <template #item.total_unpaid_amount="{ item }">
              <span style="color: #faad14">{{ formatCurrency(item.total_unpaid_amount) }}</span>
            </template>
            <template #bottom>
              <tr class="font-weight-bold" style="background: rgba(255,255,255,0.04)">
                <td class="pa-3" colspan="3">Total</td>
                <td class="pa-3 text-right">{{ salesRows.reduce((s, r) => s + r.sold_units, 0) }}</td>
                <td class="pa-3 text-right" style="color: #1890ff">{{ formatCurrency(salesRows.reduce((s, r) => s + r.total_sales, 0)) }}</td>
                <td class="pa-3 text-right" style="color: #52c41a">{{ formatCurrency(salesRows.reduce((s, r) => s + r.total_paid_amount, 0)) }}</td>
                <td class="pa-3 text-right" style="color: #faad14">{{ formatCurrency(salesRows.reduce((s, r) => s + r.total_unpaid_amount, 0)) }}</td>
              </tr>
            </template>
          </v-data-table>

          <!-- Cash Ledger Table -->
          <v-data-table
            v-else-if="activeCard === 'cash' && cashRows.length"
            :headers="cashHeaders"
            :items="cashRows"
            density="compact"
            :items-per-page="-1"
            hide-default-footer
            class="detail-table"
          >
            <template #item.description="{ item }">
              <span :class="item.editable ? 'font-weight-bold' : ''">{{ item.description }}</span>
            </template>
            <template #item.debit="{ item }">
              <span v-if="item.debit" style="color: #52c41a">{{ formatCurrency(item.debit) }}</span>
            </template>
            <template #item.credit="{ item }">
              <span v-if="item.credit" style="color: #ff4d4f">{{ formatCurrency(item.credit) }}</span>
            </template>
            <template #item.balance="{ item }">
              <span class="font-weight-bold" :style="'color: ' + (item.balance >= 0 ? '#52c41a' : '#ff4d4f')">
                {{ formatCurrency(Math.abs(item.balance)) }}
                <span class="text-caption">{{ item.balance < 0 ? '(deficit)' : '' }}</span>
              </span>
            </template>
          </v-data-table>

          <!-- Inventory Detail Table -->
          <v-data-table
            v-else-if="activeCard === 'inventory' && inventoryRows.length"
            :headers="inventoryHeaders"
            :items="inventoryRows"
            density="compact"
            :items-per-page="15"
            class="detail-table"
          >
            <template #item.batch_description="{ item }">
              <span class="font-weight-medium">{{ item.batch_description }}</span>
            </template>
            <template #item.unit_price="{ item }">
              {{ formatCurrency(item.unit_price) }}
            </template>
            <template #item.selling_price="{ item }">
              {{ formatCurrency(item.selling_price) }}
            </template>
            <template #item.total_rem_amount="{ item }">
              <span class="font-weight-bold" style="color: #722ed1">{{ formatCurrency(item.total_rem_amount) }}</span>
            </template>
            <template #item.rem_qty_x_unit_price="{ item }">
              {{ formatCurrency(item.rem_qty_x_unit_price) }}
            </template>
            <template #bottom>
              <tr class="font-weight-bold" style="background: rgba(255,255,255,0.04)">
                <td class="pa-3" colspan="3">Total</td>
                <td class="pa-3 text-right">{{ inventoryRows.reduce((s, r) => s + r.remaining_units, 0) }}</td>
                <td class="pa-3 text-right" style="color: #722ed1">{{ formatCurrency(inventoryRows.reduce((s, r) => s + r.total_rem_amount, 0)) }}</td>
                <td class="pa-3 text-right">{{ formatCurrency(inventoryRows.reduce((s, r) => s + r.rem_qty_x_unit_price, 0)) }}</td>
                <td class="pa-3"></td>
              </tr>
            </template>
          </v-data-table>

          <!-- Collectible Detail Table -->
          <v-data-table
            v-else-if="activeCard === 'collectible' && collectibleRows.length"
            :headers="collectibleHeaders"
            :items="collectibleRows"
            density="compact"
            :items-per-page="15"
            class="detail-table clickable-rows"
            @click:row="(e, { item }) => openInvoiceDialog(item)"
          >
            <template #item.batch_description="{ item }">
              <span class="font-weight-medium">{{ item.batch_description }}</span>
            </template>
            <template #item.selling_price="{ item }">
              {{ formatCurrency(item.selling_price) }}
            </template>
            <template #item.total_unpaid_amount="{ item }">
              <span class="font-weight-bold" style="color: #faad14">{{ formatCurrency(item.total_unpaid_amount) }}</span>
            </template>
            <template #bottom>
              <tr class="font-weight-bold" style="background: rgba(255,255,255,0.04)">
                <td class="pa-3" colspan="3">Total</td>
                <td class="pa-3 text-right">{{ collectibleRows.reduce((s, r) => s + r.sold_units, 0) }}</td>
                <td class="pa-3 text-right">{{ collectibleRows.reduce((s, r) => s + r.paid_units, 0) }}</td>
                <td class="pa-3 text-right">{{ collectibleRows.reduce((s, r) => s + r.unpaid_units, 0) }}</td>
                <td class="pa-3 text-right" style="color: #faad14">{{ formatCurrency(collectibleRows.reduce((s, r) => s + r.total_unpaid_amount, 0)) }}</td>
              </tr>
            </template>
          </v-data-table>

          <!-- Empty state for detail -->
          <div v-else-if="!detailLoading" class="text-center pa-8 text-medium-emphasis">
            No detail rows available
          </div>
        </v-card>
      </v-expand-transition>

      <!-- Secondary Stats Row -->
      <v-row class="mb-6">
        <v-col cols="12" sm="4">
          <v-card color="surface-variant">
            <v-card-text class="d-flex align-center pa-4">
              <v-icon color="info" class="mr-3" size="20">mdi-counter</v-icon>
              <div>
                <div class="text-caption text-medium-emphasis">Total Batches Tracked</div>
                <div class="text-h6 font-weight-bold">{{ data.batch_count }}</div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" sm="4">
          <v-card color="surface-variant">
            <v-card-text class="d-flex align-center pa-4">
              <v-icon color="info" class="mr-3" size="20">mdi-import</v-icon>
              <div>
                <div class="text-caption text-medium-emphasis">Total Units Imported</div>
                <div class="text-h6 font-weight-bold">{{ formatNumber(data.total_initial_import) }}</div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="12" sm="4">
          <v-card color="surface-variant">
            <v-card-text class="d-flex align-center pa-4">
              <v-icon color="info" class="mr-3" size="20">mdi-percent</v-icon>
              <div>
                <div class="text-caption text-medium-emphasis">Sell-Through Rate</div>
                <div class="text-h6 font-weight-bold">
                  {{ data.total_initial_import > 0 ? ((data.total_sold_units / data.total_initial_import) * 100).toFixed(1) : 0 }}%
                </div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- Per-Batch Breakdown Table -->
      <h4 class="text-h6 font-weight-bold mb-4">Per-Batch Breakdown</h4>

      <v-card>
        <v-data-table
          :headers="batchHeaders"
          :items="data.batches"
          item-value="batch_code"
          density="comfortable"
          :items-per-page="-1"
          hide-default-footer
        >
          <template #item.batch_code="{ item }">
            <span class="font-weight-bold">{{ item.batch_code }}</span>
          </template>
          <template #item.total_sales="{ item }">
            <span style="color: #1890ff">{{ formatCurrency(item.total_sales) }}</span>
          </template>
          <template #item.total_collected="{ item }">
            <span style="color: #52c41a">{{ formatCurrency(item.total_collected) }}</span>
          </template>
          <template #item.total_collectible="{ item }">
            <span style="color: #faad14">{{ formatCurrency(item.total_collectible) }}</span>
          </template>
          <template #item.remaining_value="{ item }">
            <span style="color: #722ed1">{{ formatCurrency(item.remaining_value) }}</span>
          </template>
          <template #item.remaining_units="{ item }">
            {{ formatNumber(item.remaining_units) }}
          </template>
          <template #item.capital_amount="{ item }">
            {{ formatCurrency(item.capital_amount) }}
          </template>
          <template #item.is_fully_paid="{ item }">
            <v-chip :color="item.is_fully_paid ? 'success' : 'error'" size="small" label>
              {{ item.is_fully_paid ? 'COMPLETE' : 'ACTIVE' }}
            </v-chip>
          </template>

          <!-- Totals Row -->
          <template #body.append>
            <tr class="font-weight-bold" style="background: rgba(255,255,255,0.04)">
              <td>Total</td>
              <td class="text-right" style="color: #1890ff">{{ formatCurrency(batchTotals.sales) }}</td>
              <td class="text-right" style="color: #52c41a">{{ formatCurrency(batchTotals.collected) }}</td>
              <td class="text-right" style="color: #faad14">{{ formatCurrency(batchTotals.collectible) }}</td>
              <td class="text-right">{{ formatNumber(batchTotals.remUnits) }}</td>
              <td class="text-right" style="color: #722ed1">{{ formatCurrency(batchTotals.remValue) }}</td>
              <td class="text-right">{{ formatCurrency(batchTotals.capital) }}</td>
              <td></td>
            </tr>
          </template>
        </v-data-table>
      </v-card>
    </template>

    <!-- Empty State -->
    <div v-else class="d-flex flex-column align-center justify-center" style="min-height: 400px">
      <v-icon size="64" color="grey" class="mb-4">mdi-chart-box-outline</v-icon>
      <div class="text-h6 text-medium-emphasis">No data available</div>
      <div class="text-body-2 text-medium-emphasis mb-4">Track some batches to see the overview</div>
      <v-btn color="primary" variant="flat" to="/batches">Go to Batches</v-btn>
    </div>

    <!-- Invoice Detail Dialog -->
    <v-dialog v-model="invoiceDialog" max-width="750" scrollable>
      <v-card>
        <v-card-title class="d-flex align-center pa-4">
          <v-icon color="warning" class="mr-2" size="20">mdi-receipt-text</v-icon>
          <div>
            <div class="text-subtitle-1 font-weight-bold">Unpaid Invoices</div>
            <div class="text-caption text-medium-emphasis">
              {{ invoiceDialogItem?.batch_description }} — {{ invoiceDialogItem?.item_name }}
            </div>
          </div>
          <v-spacer />
          <v-btn icon size="small" variant="text" @click="invoiceDialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-divider />

        <div v-if="invoiceLoading" class="d-flex justify-center pa-8">
          <v-progress-circular indeterminate size="32" color="warning" />
        </div>

        <v-data-table
          v-else-if="unpaidInvoices.length"
          :headers="invoiceHeaders"
          :items="unpaidInvoices"
          density="compact"
          :items-per-page="-1"
          hide-default-footer
          class="detail-table"
        >
          <template #item.invoice_date="{ item }">
            {{ formatDate(item.invoice_date) }}
          </template>
          <template #item.amount="{ item }">
            {{ formatCurrency(item.amount) }}
          </template>
          <template #item.balance="{ item }">
            <span class="font-weight-bold" style="color: #faad14">{{ formatCurrency(item.balance) }}</span>
          </template>
          <template #item.status="{ item }">
            <v-chip :color="item.status === 'PAID' ? 'success' : 'error'" size="x-small" label>
              {{ item.status }}
            </v-chip>
          </template>
          <template #body.append>
            <tr class="font-weight-bold" style="background: rgba(255,255,255,0.04)">
              <td class="pa-3" colspan="3">Total</td>
              <td class="pa-3 text-right">{{ unpaidInvoices.reduce((s, r) => s + r.quantity, 0) }}</td>
              <td class="pa-3 text-right">{{ formatCurrency(unpaidInvoices.reduce((s, r) => s + r.amount, 0)) }}</td>
              <td class="pa-3 text-right" style="color: #faad14">{{ formatCurrency(unpaidInvoices.reduce((s, r) => s + r.balance, 0)) }}</td>
              <td class="pa-3"></td>
            </tr>
          </template>
        </v-data-table>

        <div v-else class="text-center pa-8 text-medium-emphasis">
          No unpaid invoices found for this item
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useSummaryStore } from '../store/summary'
import { dpmApi } from '../api/dpm'
import { formatCurrency, formatNumber, formatDate } from '../utils/formatters'
import OverviewExport from '../components/OverviewExport.vue'

const summaryStore = useSummaryStore()
const loading = computed(() => summaryStore.loading)
const data = computed(() => summaryStore.overview)

// Detail drill-down state
const activeCard = ref(null)
const detailLoading = ref(false)
const itemsFlat = ref([])
const cashLedger = ref([])

// Invoice dialog state
const invoiceDialog = ref(false)
const invoiceDialogItem = ref(null)
const invoiceLoading = ref(false)
const unpaidInvoices = ref([])

async function openInvoiceDialog(item) {
  invoiceDialogItem.value = item
  invoiceDialog.value = true
  invoiceLoading.value = true
  unpaidInvoices.value = []
  try {
    const res = await dpmApi.getItemInvoices(item.item_id)
    // Only show unpaid invoices
    unpaidInvoices.value = res.data.filter(inv => inv.status === 'UNPAID')
  } catch {
    // ignore
  } finally {
    invoiceLoading.value = false
  }
}

// Toggle card and fetch detail data
async function toggleCard(card) {
  if (activeCard.value === card) {
    activeCard.value = null
    return
  }
  activeCard.value = card
  detailLoading.value = true
  try {
    if (card === 'cash') {
      if (!cashLedger.value.length) {
        const res = await dpmApi.getCashLedger()
        cashLedger.value = res.data
      }
    } else {
      if (!itemsFlat.value.length) {
        const res = await dpmApi.getItemsFlat()
        itemsFlat.value = res.data
      }
    }
  } catch {
    // ignore
  } finally {
    detailLoading.value = false
  }
}

// Detail config per card type
const detailConfig = computed(() => {
  const configs = {
    sales: { title: 'Sales Breakdown by Item', icon: 'mdi-cash-register', color: '#1890ff' },
    cash: { title: 'Cash Ledger', icon: 'mdi-wallet', color: '#52c41a' },
    inventory: { title: 'Inventory Items with Remaining Stock', icon: 'mdi-package-variant', color: '#722ed1' },
    collectible: { title: 'Items with Unpaid Amounts', icon: 'mdi-credit-card-clock', color: '#faad14' },
  }
  return configs[activeCard.value] || {}
})

// Filtered rows for each card
const salesRows = computed(() =>
  itemsFlat.value.filter(r => r.sold_units > 0)
)

const cashRows = computed(() => cashLedger.value)

const inventoryRows = computed(() =>
  itemsFlat.value.filter(r => r.remaining_units > 0)
)

const collectibleRows = computed(() =>
  itemsFlat.value.filter(r => r.unpaid_units > 0)
)

// Table headers
const salesHeaders = [
  { title: 'Batch', key: 'batch_description', width: 90 },
  { title: 'Item', key: 'item_name' },
  { title: 'Price', key: 'selling_price', align: 'end' },
  { title: 'Sold', key: 'sold_units', align: 'end' },
  { title: 'Total Sales', key: 'total_sales', align: 'end' },
  { title: 'Paid', key: 'total_paid_amount', align: 'end' },
  { title: 'Unpaid', key: 'total_unpaid_amount', align: 'end' },
]

const cashHeaders = [
  { title: '#', key: 'no', width: 50 },
  { title: 'Description', key: 'description' },
  { title: 'Debit (In)', key: 'debit', align: 'end' },
  { title: 'Credit (Out)', key: 'credit', align: 'end' },
  { title: 'Balance', key: 'balance', align: 'end' },
]

const inventoryHeaders = [
  { title: 'Batch', key: 'batch_description', width: 90 },
  { title: 'Item', key: 'item_name' },
  { title: 'Cost', key: 'unit_price', align: 'end' },
  { title: 'Remaining', key: 'remaining_units', align: 'end' },
  { title: 'Value (Selling)', key: 'total_rem_amount', align: 'end' },
  { title: 'Value (Cost)', key: 'rem_qty_x_unit_price', align: 'end' },
  { title: 'Location', key: 'unsold_location' },
]

const collectibleHeaders = [
  { title: 'Batch', key: 'batch_description', width: 90 },
  { title: 'Item', key: 'item_name' },
  { title: 'Price', key: 'selling_price', align: 'end' },
  { title: 'Sold', key: 'sold_units', align: 'end' },
  { title: 'Paid', key: 'paid_units', align: 'end' },
  { title: 'Unpaid', key: 'unpaid_units', align: 'end' },
  { title: 'Collectible', key: 'total_unpaid_amount', align: 'end' },
]

const invoiceHeaders = [
  { title: 'Invoice #', key: 'invoice_id', width: 90 },
  { title: 'Date', key: 'invoice_date' },
  { title: 'Customer', key: 'customer_name' },
  { title: 'Qty', key: 'quantity', align: 'end' },
  { title: 'Amount', key: 'amount', align: 'end' },
  { title: 'Balance', key: 'balance', align: 'end' },
  { title: 'Status', key: 'status', align: 'center' },
]

const batchHeaders = [
  { title: 'Batch', key: 'batch_code', width: 100 },
  { title: 'Total Sales', key: 'total_sales', align: 'end' },
  { title: 'Collected', key: 'total_collected', align: 'end' },
  { title: 'Collectible', key: 'total_collectible', align: 'end' },
  { title: 'Rem. Units', key: 'remaining_units', align: 'end' },
  { title: 'Rem. Value', key: 'remaining_value', align: 'end' },
  { title: 'Capital', key: 'capital_amount', align: 'end' },
  { title: 'Status', key: 'is_fully_paid', align: 'center' },
]

const batchTotals = computed(() => {
  const batches = data.value?.batches || []
  return {
    sales: batches.reduce((s, b) => s + (b.total_sales || 0), 0),
    collected: batches.reduce((s, b) => s + (b.total_collected || 0), 0),
    collectible: batches.reduce((s, b) => s + (b.total_collectible || 0), 0),
    remUnits: batches.reduce((s, b) => s + (b.remaining_units || 0), 0),
    remValue: batches.reduce((s, b) => s + (b.remaining_value || 0), 0),
    capital: batches.reduce((s, b) => s + (b.capital_amount || 0), 0),
  }
})

function printInventory() {
  const rows = inventoryRows.value
  const totalUnits = rows.reduce((s, r) => s + r.remaining_units, 0)
  const totalSelling = rows.reduce((s, r) => s + r.total_rem_amount, 0)
  const totalCost = rows.reduce((s, r) => s + r.rem_qty_x_unit_price, 0)
  const now = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  const html = `
    <html>
    <head>
      <title>DPM Inventory - Remaining Stock</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
        h2 { text-align: center; margin-bottom: 4px; }
        .subtitle { text-align: center; color: #666; font-size: 12px; margin-bottom: 16px; }
        table { width: 100%; border-collapse: collapse; font-size: 11px; }
        th { background: #333; color: #fff; padding: 6px 8px; text-align: left; font-size: 11px; }
        th.right { text-align: right; }
        td { padding: 5px 8px; border-bottom: 1px solid #ddd; }
        td.right { text-align: right; }
        tr:nth-child(even) { background: #f9f9f9; }
        .total-row { font-weight: bold; background: #eee !important; border-top: 2px solid #333; }
        .total-row td { padding: 8px; }
        @media print {
          body { padding: 10px; }
          @page { margin: 10mm; size: landscape; }
        }
      </style>
    </head>
    <body>
      <h2>DPM Inventory Items with Remaining Stock</h2>
      <div class="subtitle">As of ${now} &mdash; ${totalUnits} units remaining</div>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Batch</th>
            <th>Item</th>
            <th class="right">Cost</th>
            <th class="right">Remaining</th>
            <th class="right">Value (Selling)</th>
            <th class="right">Value (Cost)</th>
            <th>Location</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((r, i) => `
            <tr>
              <td>${i + 1}</td>
              <td>${r.batch_description}</td>
              <td>${r.item_name}</td>
              <td class="right">${Number(r.unit_price).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
              <td class="right">${r.remaining_units}</td>
              <td class="right">${Number(r.total_rem_amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
              <td class="right">${Number(r.rem_qty_x_unit_price).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
              <td>${r.unsold_location || ''}</td>
            </tr>
          `).join('')}
          <tr class="total-row">
            <td colspan="4">Total</td>
            <td class="right">${totalUnits}</td>
            <td class="right">${totalSelling.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
            <td class="right">${totalCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
            <td></td>
          </tr>
        </tbody>
      </table>
    </body>
    </html>
  `

  const win = window.open('', '_blank')
  win.document.write(html)
  win.document.close()
  win.onload = () => win.print()
}

function refresh() {
  activeCard.value = null
  itemsFlat.value = []
  cashLedger.value = []
  summaryStore.fetchOverview()
}

onMounted(() => {
  summaryStore.fetchOverview()
})
</script>

<style scoped>
.metric-card {
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}
.metric-card-active {
  transform: translateY(-2px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  outline: 2px solid currentColor;
}
.detail-table :deep(th) {
  white-space: nowrap;
}
.clickable-rows :deep(tbody tr) {
  cursor: pointer;
}
.clickable-rows :deep(tbody tr:hover) {
  background: rgba(250, 173, 20, 0.08) !important;
}
</style>
