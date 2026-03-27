export const formatCurrency = (value) => {
  if (value == null || isNaN(value)) return '0.00';
  return Number(value).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export const formatNumber = (value) => {
  if (value == null || isNaN(value)) return '0';
  return Number(value).toLocaleString('en-PH');
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const getBatchStatusColor = (isFullyPaid) => {
  return isFullyPaid ? 'green' : 'red';
};

export const getBatchCodeColor = (batchCode) => {
  const num = parseInt(batchCode?.replace('DPM', '') || '0');
  if (num <= 5) return '#52c41a';
  if (num <= 10) return '#1890ff';
  return '#ff4d4f';
};
