<template>
  <div>
    <h4 class="text-h6 font-weight-bold mb-4">Total Freight Per Batch (TFPB)</h4>

    <v-card>
      <v-data-table
        :headers="columns"
        :items="summaryStore.tfpb"
        :loading="summaryStore.loading"
        item-value="batch_code"
        density="comfortable"
        :items-per-page="-1"
        hide-default-footer
      >
        <template #item.batch_code="{ item }">
          <span class="font-weight-bold">{{ item.batch_code }}</span>
        </template>
        <template #item.total_freight="{ item }">
          {{ formatCurrency(item.total_freight) }}
        </template>
        <template #item.actions="{ item }">
          <v-btn
            icon="mdi-pencil"
            variant="text"
            size="small"
            @click="openEditDialog(item)"
          />
        </template>
        <template #body.append>
          <tr class="font-weight-bold" style="background: rgba(255,255,255,0.04)">
            <td>Total</td>
            <td class="text-right">{{ formatCurrency(total) }}</td>
            <td></td>
          </tr>
        </template>
      </v-data-table>
    </v-card>

    <!-- Edit Freight Dialog -->
    <v-dialog v-model="editDialog" max-width="400" persistent>
      <v-card>
        <v-card-title>Edit Freight - {{ editingBatch?.batch_code }}</v-card-title>
        <v-card-text>
          <v-text-field
            v-model.number="editFreightValue"
            label="Total Freight"
            type="number"
            prefix="PHP"
            :rules="[v => v !== '' && v !== null || 'Required', v => v >= 0 || 'Must be 0 or greater']"
            autofocus
            @keyup.enter="handleSaveFreight"
          />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="editDialog = false">Cancel</v-btn>
          <v-btn
            color="primary"
            variant="flat"
            :loading="saving"
            @click="handleSaveFreight"
          >
            Save
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, inject } from 'vue'
import { useSummaryStore } from '../store/summary'
import { useBatchStore } from '../store/batch'
import { formatCurrency } from '../utils/formatters'

const summaryStore = useSummaryStore()
const batchStore = useBatchStore()
const showSnackbar = inject('snackbar')

const columns = [
  { title: 'Batch', key: 'batch_code', width: 120 },
  { title: 'Total Freight', key: 'total_freight', align: 'end' },
  { title: '', key: 'actions', width: 60, sortable: false },
]

const total = computed(() => {
  return summaryStore.tfpb.reduce((s, r) => s + (r.total_freight || 0), 0)
})

// Edit state
const editDialog = ref(false)
const editingBatch = ref(null)
const editFreightValue = ref(0)
const saving = ref(false)

function openEditDialog(item) {
  editingBatch.value = item
  editFreightValue.value = item.total_freight || 0
  editDialog.value = true
}

async function handleSaveFreight() {
  if (editFreightValue.value === null || editFreightValue.value === '' || editFreightValue.value < 0) return

  saving.value = true
  const result = await batchStore.updateBatch(editingBatch.value.batch_id, {
    total_freight: editFreightValue.value,
  })
  saving.value = false

  if (result.success) {
    showSnackbar('Freight updated', 'success')
    editDialog.value = false
    summaryStore.fetchTFPB()
  } else {
    showSnackbar(result.message, 'error')
  }
}

onMounted(() => {
  summaryStore.fetchTFPB()
})
</script>
