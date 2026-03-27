import { defineStore } from 'pinia'
import { ref } from 'vue'
import { dpmApi } from '../api/dpm'

export const useSummaryStore = defineStore('summary', () => {
  const summary = ref(null)
  const overview = ref(null)
  const ccpb = ref([])
  const tfpb = ref([])
  const dashboard = ref(null)
  const loading = ref(false)

  async function fetchOverview() {
    loading.value = true
    try {
      const res = await dpmApi.getOverview()
      overview.value = res.data
    } catch {
      // ignore
    } finally {
      loading.value = false
    }
  }

  async function fetchSummary() {
    try {
      const res = await dpmApi.getSummary()
      summary.value = res.data
    } catch {
      // ignore
    }
  }

  async function fetchCCPB() {
    loading.value = true
    try {
      const res = await dpmApi.getCCPB()
      ccpb.value = res.data
    } catch {
      // ignore
    } finally {
      loading.value = false
    }
  }

  async function fetchTFPB() {
    loading.value = true
    try {
      const res = await dpmApi.getTFPB()
      tfpb.value = res.data
    } catch {
      // ignore
    } finally {
      loading.value = false
    }
  }

  async function fetchDashboard() {
    loading.value = true
    try {
      const res = await dpmApi.getDashboard()
      dashboard.value = res.data
    } catch {
      // ignore
    } finally {
      loading.value = false
    }
  }

  return { summary, overview, ccpb, tfpb, dashboard, loading, fetchOverview, fetchSummary, fetchCCPB, fetchTFPB, fetchDashboard }
})
