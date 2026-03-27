import { defineStore } from 'pinia'
import { ref } from 'vue'
import { dpmApi } from '../api/dpm'

export const useLedgerStore = defineStore('ledger', () => {
  const ledger = ref([])
  const loading = ref(false)

  // Sales detail expansion state
  const salesDetail = ref({})
  const salesDetailLoading = ref({})

  async function fetchCashLedger() {
    loading.value = true
    try {
      const res = await dpmApi.getCashLedger()
      ledger.value = res.data
    } catch {
      // ignore
    } finally {
      loading.value = false
    }
  }

  async function updateInitialCapital(value) {
    await dpmApi.updateSetting('initial_capital', value)
    await fetchCashLedger()
  }

  async function fetchBatchSalesItems(batchId) {
    salesDetailLoading.value = { ...salesDetailLoading.value, [batchId]: true }
    try {
      const res = await dpmApi.getBatchSalesItems(batchId)
      salesDetail.value = { ...salesDetail.value, [batchId]: res.data }
    } catch {
      salesDetail.value = { ...salesDetail.value, [batchId]: null }
    } finally {
      salesDetailLoading.value = { ...salesDetailLoading.value, [batchId]: false }
    }
  }

  return {
    ledger, loading,
    salesDetail, salesDetailLoading,
    fetchCashLedger, updateInitialCapital, fetchBatchSalesItems,
  }
})
