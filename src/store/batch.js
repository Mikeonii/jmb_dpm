import { defineStore } from 'pinia'
import { ref } from 'vue'
import { dpmApi } from '../api/dpm'

export const useBatchStore = defineStore('batch', () => {
  const batches = ref([])
  const selectedBatch = ref(null)
  const loading = ref(false)
  const availableBatches = ref([])
  const flatItems = ref([])

  async function fetchBatches() {
    loading.value = true
    try {
      const res = await dpmApi.getBatches()
      batches.value = res.data
    } catch {
      // ignore
    } finally {
      loading.value = false
    }
  }

  async function fetchBatchDetail(id) {
    loading.value = true
    try {
      const res = await dpmApi.getBatchDetail(id)
      selectedBatch.value = res.data
    } catch {
      // ignore
    } finally {
      loading.value = false
    }
  }

  async function updateBatch(id, data) {
    try {
      const res = await dpmApi.updateBatch(id, data)
      batches.value = batches.value.map((b) => (b.id === id ? { ...b, ...res.data } : b))
      if (selectedBatch.value?.id === id) {
        selectedBatch.value = { ...selectedBatch.value, ...res.data }
      }
      return { success: true }
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Update failed' }
    }
  }

  async function recordPayment(data) {
    try {
      const res = await dpmApi.recordPayment(data)
      return { success: true, data: res.data }
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Payment failed' }
    }
  }

  async function updatePayment(id, data) {
    try {
      const res = await dpmApi.updatePayment(id, data)
      return { success: true, data: res.data }
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Update failed' }
    }
  }

  async function deletePayment(id) {
    try {
      await dpmApi.deletePayment(id)
      return { success: true }
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Delete failed' }
    }
  }

  async function updateLotLocation(lotId, location) {
    try {
      await dpmApi.updateLotLocation(lotId, location)
      return { success: true }
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Update failed' }
    }
  }

  async function fetchAvailableBatches() {
    try {
      const res = await dpmApi.getAvailableBatches()
      availableBatches.value = res.data
    } catch {
      // ignore
    }
  }

  async function trackBatch(importBatchId) {
    try {
      await dpmApi.trackBatch(importBatchId)
      await fetchBatches()
      availableBatches.value = availableBatches.value.filter((b) => b.id !== importBatchId)
      return { success: true }
    } catch (error) {
      return { success: false, message: error.response?.data?.message || error.response?.data?.error || 'Track failed' }
    }
  }

  async function untrackBatch(importBatchId) {
    try {
      await dpmApi.untrackBatch(importBatchId)
      batches.value = batches.value.filter((b) => b.id !== importBatchId)
      return { success: true }
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Untrack failed' }
    }
  }

  async function fetchFlatItems() {
    loading.value = true
    try {
      const res = await dpmApi.getItemsFlat()
      flatItems.value = res.data
    } catch {
      // ignore
    } finally {
      loading.value = false
    }
  }

  function clearSelectedBatch() {
    selectedBatch.value = null
  }

  return {
    batches, selectedBatch, loading, availableBatches, flatItems,
    fetchBatches, fetchBatchDetail, updateBatch,
    recordPayment, updatePayment, deletePayment,
    updateLotLocation, clearSelectedBatch,
    fetchAvailableBatches, trackBatch, untrackBatch, fetchFlatItems,
  }
})
