<template>
  <div>
    <!-- Export Button -->
    <v-btn
      variant="outlined"
      size="small"
      prepend-icon="mdi-export-variant"
      @click="dialog = true"
    >
      Export
    </v-btn>

    <!-- Export Dialog -->
    <v-dialog v-model="dialog" max-width="900" scrollable>
      <v-card>
        <v-card-title class="d-flex align-center pa-4">
          <v-icon color="primary" class="mr-2" size="22">mdi-file-export</v-icon>
          <span class="text-subtitle-1 font-weight-bold">Export Overview Report</span>
          <v-spacer />
          <v-btn
            variant="tonal"
            size="small"
            prepend-icon="mdi-printer"
            color="primary"
            class="mr-2"
            :loading="printing"
            @click="printReport"
          >
            Print / PDF
          </v-btn>
          <v-btn
            variant="tonal"
            size="small"
            prepend-icon="mdi-image"
            color="secondary"
            class="mr-2"
            :loading="capturing"
            @click="copyAsImage"
          >
            Copy as Image
          </v-btn>
          <v-btn icon size="small" variant="text" @click="dialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-divider />

        <v-card-text class="pa-0">
          <!-- Printable Report Content -->
          <div ref="reportEl" class="report-container pa-6">
            <!-- Report Header -->
            <div class="report-header mb-6">
              <div class="text-h5 font-weight-bold">DPM Overview Report</div>
              <div class="text-caption text-medium-emphasis">Generated: {{ generatedDate }}</div>
            </div>

            <!-- Key Financial Metrics -->
            <div class="text-subtitle-1 font-weight-bold mb-3" style="color: #1890ff">
              Key Financial Metrics
            </div>
            <div class="metrics-grid metrics-grid-5 mb-6">
              <div class="metric-box" style="border-left: 4px solid #389e0d">
                <div class="metric-label">Initial Capital</div>
                <div class="metric-value" style="color: #389e0d">{{ fmt(data.initial_capital) }}</div>
                <div class="metric-sub">Starting investment</div>
              </div>
              <div class="metric-box" style="border-left: 4px solid #1890ff">
                <div class="metric-label">Total Sales</div>
                <div class="metric-value" style="color: #1890ff">{{ fmt(data.total_sales) }}</div>
                <div class="metric-sub">{{ formatNumber(data.total_sold_units) }} units sold</div>
              </div>
              <div class="metric-box" style="border-left: 4px solid #52c41a">
                <div class="metric-label">Total Collected</div>
                <div class="metric-value" style="color: #52c41a">{{ fmt(data.total_collected) }}</div>
                <div class="metric-sub">{{ formatNumber(data.total_paid_units) }} units paid</div>
              </div>
              <div class="metric-box" style="border-left: 4px solid #faad14">
                <div class="metric-label">Total Collectible</div>
                <div class="metric-value" style="color: #faad14">{{ fmt(data.total_collectible) }}</div>
                <div class="metric-sub">{{ data.total_sold_units - data.total_paid_units }} unpaid units</div>
              </div>
              <div class="metric-box" style="border-left: 4px solid #722ed1">
                <div class="metric-label">Total Capital (Batches)</div>
                <div class="metric-value" style="color: #722ed1">{{ fmt(data.total_capital) }}</div>
                <div class="metric-sub">across {{ data.batch_count }} batches</div>
              </div>
            </div>

            <!-- Profitability Analysis -->
            <div class="text-subtitle-1 font-weight-bold mb-3" style="color: #52c41a">
              Profitability Analysis
            </div>
            <div class="metrics-grid mb-6">
              <div class="metric-box" style="border-left: 4px solid #52c41a">
                <div class="metric-label">Gross Profit</div>
                <div class="metric-value" :style="'color: ' + (grossProfit >= 0 ? '#52c41a' : '#ff4d4f')">
                  {{ fmt(Math.abs(grossProfit)) }}
                  <span v-if="grossProfit < 0" class="metric-sub" style="color: #ff4d4f">(Loss)</span>
                </div>
                <div class="metric-sub">Sales minus Capital</div>
              </div>
              <div class="metric-box" style="border-left: 4px solid #13c2c2">
                <div class="metric-label">Net Profit (Collected - Capital)</div>
                <div class="metric-value" :style="'color: ' + (netProfit >= 0 ? '#52c41a' : '#ff4d4f')">
                  {{ fmt(Math.abs(netProfit)) }}
                  <span v-if="netProfit < 0" class="metric-sub" style="color: #ff4d4f">(Loss)</span>
                </div>
                <div class="metric-sub">Cash collected minus total capital</div>
              </div>
              <div class="metric-box highlight-box" style="border-left: 4px solid #eb2f96">
                <div class="metric-label font-weight-bold">Net Profit Margin</div>
                <div class="metric-value" :style="'color: ' + (netProfitMargin >= 0 ? '#52c41a' : '#ff4d4f')">
                  {{ netProfitMargin.toFixed(2) }}%
                </div>
                <div class="metric-sub">(Net Profit / Total Sales) x 100</div>
              </div>
              <div class="metric-box" style="border-left: 4px solid #fa8c16">
                <div class="metric-label">Gross Profit Margin</div>
                <div class="metric-value" :style="'color: ' + (grossProfitMargin >= 0 ? '#52c41a' : '#ff4d4f')">
                  {{ grossProfitMargin.toFixed(2) }}%
                </div>
                <div class="metric-sub">(Gross Profit / Total Sales) x 100</div>
              </div>
            </div>

            <!-- Additional KPIs -->
            <div class="text-subtitle-1 font-weight-bold mb-3" style="color: #722ed1">
              Additional KPIs
            </div>
            <div class="metrics-grid mb-6">
              <div class="metric-box" style="border-left: 4px solid #2f54eb">
                <div class="metric-label">Cash Left</div>
                <div class="metric-value" :style="'color: ' + (data.cash_left >= 0 ? '#52c41a' : '#ff4d4f')">
                  {{ fmt(Math.abs(data.cash_left)) }}
                  <span v-if="data.cash_left < 0" class="metric-sub" style="color: #ff4d4f">(Deficit)</span>
                </div>
              </div>
              <div class="metric-box" style="border-left: 4px solid #722ed1">
                <div class="metric-label">Inventory Value (at Selling)</div>
                <div class="metric-value" style="color: #722ed1">{{ fmt(data.inventory_value) }}</div>
                <div class="metric-sub">{{ formatNumber(data.inventory_units) }} units remaining</div>
              </div>
              <div class="metric-box" style="border-left: 4px solid #597ef7">
                <div class="metric-label">Inventory Value (at Cost)</div>
                <div class="metric-value" style="color: #597ef7">{{ fmt(data.inventory_cost) }}</div>
              </div>
              <div class="metric-box" style="border-left: 4px solid #36cfc9">
                <div class="metric-label">ROI (Return on Investment)</div>
                <div class="metric-value" :style="'color: ' + (roi >= 0 ? '#52c41a' : '#ff4d4f')">
                  {{ roi.toFixed(2) }}%
                </div>
                <div class="metric-sub">(Net Profit / Capital) x 100</div>
              </div>
            </div>

            <!-- Sell-Through & Collection -->
            <div class="text-subtitle-1 font-weight-bold mb-3" style="color: #fa8c16">
              Performance Rates
            </div>
            <div class="rates-row mb-6">
              <div class="rate-item">
                <div class="rate-label">Sell-Through Rate</div>
                <div class="rate-bar-bg">
                  <div class="rate-bar" :style="{ width: sellThroughRate + '%', background: '#1890ff' }" />
                </div>
                <div class="rate-value">{{ sellThroughRate.toFixed(1) }}%</div>
              </div>
              <div class="rate-item">
                <div class="rate-label">Collection Rate</div>
                <div class="rate-bar-bg">
                  <div class="rate-bar" :style="{ width: collectionRate + '%', background: '#52c41a' }" />
                </div>
                <div class="rate-value">{{ collectionRate.toFixed(1) }}%</div>
              </div>
              <div class="rate-item">
                <div class="rate-label">Net Profit Margin</div>
                <div class="rate-bar-bg">
                  <div class="rate-bar" :style="{ width: Math.min(Math.abs(netProfitMargin), 100) + '%', background: netProfitMargin >= 0 ? '#52c41a' : '#ff4d4f' }" />
                </div>
                <div class="rate-value">{{ netProfitMargin.toFixed(1) }}%</div>
              </div>
            </div>

            <!-- Per-Batch Table -->
            <div class="text-subtitle-1 font-weight-bold mb-3">Per-Batch Breakdown</div>
            <table class="report-table">
              <thead>
                <tr>
                  <th>Batch</th>
                  <th class="text-right">Total Sales</th>
                  <th class="text-right">Collected</th>
                  <th class="text-right">Collectible</th>
                  <th class="text-right">Rem. Units</th>
                  <th class="text-right">Rem. Value</th>
                  <th class="text-right">Capital</th>
                  <th class="text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="b in data.batches" :key="b.batch_code">
                  <td class="font-weight-bold">{{ b.batch_code }}</td>
                  <td class="text-right" style="color: #1890ff">{{ fmt(b.total_sales) }}</td>
                  <td class="text-right" style="color: #52c41a">{{ fmt(b.total_collected) }}</td>
                  <td class="text-right" style="color: #faad14">{{ fmt(b.total_collectible) }}</td>
                  <td class="text-right">{{ formatNumber(b.remaining_units) }}</td>
                  <td class="text-right" style="color: #722ed1">{{ fmt(b.remaining_value) }}</td>
                  <td class="text-right">{{ fmt(b.capital_amount) }}</td>
                  <td class="text-center">
                    <span :class="b.is_fully_paid ? 'status-complete' : 'status-active'">
                      {{ b.is_fully_paid ? 'COMPLETE' : 'ACTIVE' }}
                    </span>
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr class="font-weight-bold">
                  <td>Total</td>
                  <td class="text-right" style="color: #1890ff">{{ fmt(batchTotals.sales) }}</td>
                  <td class="text-right" style="color: #52c41a">{{ fmt(batchTotals.collected) }}</td>
                  <td class="text-right" style="color: #faad14">{{ fmt(batchTotals.collectible) }}</td>
                  <td class="text-right">{{ formatNumber(batchTotals.remUnits) }}</td>
                  <td class="text-right" style="color: #722ed1">{{ fmt(batchTotals.remValue) }}</td>
                  <td class="text-right">{{ fmt(batchTotals.capital) }}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Snackbar -->
    <v-snackbar v-model="snackbar" :color="snackColor" :timeout="3000" location="bottom">
      {{ snackMsg }}
    </v-snackbar>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import html2canvas from 'html2canvas'
import { formatCurrency, formatNumber } from '../utils/formatters'

const props = defineProps({
  data: { type: Object, required: true },
})

const dialog = ref(false)
const printing = ref(false)
const capturing = ref(false)
const reportEl = ref(null)

const snackbar = ref(false)
const snackMsg = ref('')
const snackColor = ref('success')

const fmt = formatCurrency

const generatedDate = computed(() =>
  new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
)

// Profitability computations
const grossProfit = computed(() => (props.data.total_sales || 0) - (props.data.total_capital || 0))
const netProfit = computed(() => (props.data.total_collected || 0) - (props.data.total_capital || 0))
const grossProfitMargin = computed(() => props.data.total_sales ? (grossProfit.value / props.data.total_sales) * 100 : 0)
const netProfitMargin = computed(() => props.data.total_sales ? (netProfit.value / props.data.total_sales) * 100 : 0)
const roi = computed(() => props.data.total_capital ? (netProfit.value / props.data.total_capital) * 100 : 0)
const sellThroughRate = computed(() => props.data.total_initial_import ? (props.data.total_sold_units / props.data.total_initial_import) * 100 : 0)
const collectionRate = computed(() => props.data.total_sales ? (props.data.total_collected / props.data.total_sales) * 100 : 0)

const batchTotals = computed(() => {
  const batches = props.data.batches || []
  return {
    sales: batches.reduce((s, b) => s + (b.total_sales || 0), 0),
    collected: batches.reduce((s, b) => s + (b.total_collected || 0), 0),
    collectible: batches.reduce((s, b) => s + (b.total_collectible || 0), 0),
    remUnits: batches.reduce((s, b) => s + (b.remaining_units || 0), 0),
    remValue: batches.reduce((s, b) => s + (b.remaining_value || 0), 0),
    capital: batches.reduce((s, b) => s + (b.capital_amount || 0), 0),
  }
})

function showSnack(msg, color = 'success') {
  snackMsg.value = msg
  snackColor.value = color
  snackbar.value = true
}

async function printReport() {
  printing.value = true
  try {
    const el = reportEl.value
    const printWindow = window.open('', '_blank', 'width=900,height=700')
    printWindow.document.write(`<!DOCTYPE html><html><head><title>DPM Overview Report</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 24px; color: #1a1a1a; background: #fff; }
        .report-header { margin-bottom: 24px; border-bottom: 2px solid #1890ff; padding-bottom: 12px; }
        .report-header .text-h5 { font-size: 22px; font-weight: 700; }
        .report-header .text-caption { font-size: 12px; color: #888; }
        .text-subtitle-1 { font-size: 15px; font-weight: 700; margin-bottom: 12px; }
        .metrics-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
        .metrics-grid-5 { grid-template-columns: repeat(5, 1fr); }
        .metric-box { background: #fafafa; border-radius: 6px; padding: 14px; }
        .highlight-box { background: #fff0f6; }
        .metric-label { font-size: 11px; color: #666; text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 4px; }
        .metric-value { font-size: 18px; font-weight: 700; }
        .metric-sub { font-size: 11px; color: #999; margin-top: 2px; }
        .rates-row { display: flex; gap: 16px; margin-bottom: 24px; }
        .rate-item { flex: 1; }
        .rate-label { font-size: 12px; color: #666; margin-bottom: 4px; }
        .rate-bar-bg { height: 8px; background: #f0f0f0; border-radius: 4px; overflow: hidden; }
        .rate-bar { height: 100%; border-radius: 4px; transition: width 0.3s; }
        .rate-value { font-size: 13px; font-weight: 600; margin-top: 4px; }
        .report-table { width: 100%; border-collapse: collapse; font-size: 13px; }
        .report-table th { background: #fafafa; padding: 10px 12px; text-align: left; font-weight: 600; border-bottom: 2px solid #e8e8e8; font-size: 11px; text-transform: uppercase; letter-spacing: 0.3px; color: #666; }
        .report-table td { padding: 8px 12px; border-bottom: 1px solid #f0f0f0; }
        .report-table tfoot td { border-top: 2px solid #e8e8e8; background: #fafafa; padding: 10px 12px; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .font-weight-bold { font-weight: 700; }
        .status-complete { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; background: #f6ffed; color: #52c41a; border: 1px solid #b7eb8f; }
        .status-active { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; background: #fff2f0; color: #ff4d4f; border: 1px solid #ffa39e; }
        @media print { body { padding: 12px; } .metrics-grid { grid-template-columns: repeat(4, 1fr); } }
      </style>
    </head><body>${el.innerHTML}</body></html>`)
    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => {
      printWindow.print()
      printing.value = false
    }, 500)
  } catch {
    showSnack('Failed to open print window', 'error')
    printing.value = false
  }
}

async function copyAsImage() {
  capturing.value = true
  try {
    const canvas = await html2canvas(reportEl.value, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      logging: false,
    })

    canvas.toBlob(async (blob) => {
      try {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob }),
        ])
        showSnack('Copied to clipboard!')
      } catch {
        // Fallback: download as file
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `DPM_Overview_${new Date().toISOString().slice(0, 10)}.png`
        a.click()
        URL.revokeObjectURL(url)
        showSnack('Downloaded as image (clipboard not available)')
      } finally {
        capturing.value = false
      }
    }, 'image/png')
  } catch {
    showSnack('Failed to capture image', 'error')
    capturing.value = false
  }
}
</script>

<style scoped>
.report-container {
  background: #ffffff;
  color: #1a1a1a;
  min-height: 400px;
}

.report-header {
  border-bottom: 2px solid #1890ff;
  padding-bottom: 12px;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.metrics-grid-5 {
  grid-template-columns: repeat(5, 1fr);
}

.metric-box {
  background: #fafafa;
  border-radius: 6px;
  padding: 14px;
}

.highlight-box {
  background: #fff0f6;
}

.metric-label {
  font-size: 11px;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  margin-bottom: 4px;
}

.metric-value {
  font-size: 18px;
  font-weight: 700;
}

.metric-sub {
  font-size: 11px;
  color: #999;
  margin-top: 2px;
}

.rates-row {
  display: flex;
  gap: 16px;
}

.rate-item {
  flex: 1;
}

.rate-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.rate-bar-bg {
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
}

.rate-bar {
  height: 100%;
  border-radius: 4px;
}

.rate-value {
  font-size: 13px;
  font-weight: 600;
  margin-top: 4px;
}

.report-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.report-table th {
  background: #fafafa;
  padding: 10px 12px;
  text-align: left;
  font-weight: 600;
  border-bottom: 2px solid #e8e8e8;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  color: #666;
}

.report-table td {
  padding: 8px 12px;
  border-bottom: 1px solid #f0f0f0;
}

.report-table tfoot td {
  border-top: 2px solid #e8e8e8;
  background: #fafafa;
  padding: 10px 12px;
}

.status-complete {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  background: #f6ffed;
  color: #52c41a;
  border: 1px solid #b7eb8f;
}

.status-active {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  background: #fff2f0;
  color: #ff4d4f;
  border: 1px solid #ffa39e;
}
</style>
