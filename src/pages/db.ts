import localforage from 'localforage'

export const invoiceDB = localforage.createInstance({
  name: 'billing-app',
  storeName: 'invoices'
})
