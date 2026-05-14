import { invoiceDB } from './db'

export interface Invoice {
    id: string;
    customer: string;
    invoiceDate: string;
    dueDate: string;
    items: Array<{
        itemName: string;
        quantity: number;
        price: number;
        tax: number;
    }>;
    subtotal: number;
    totalTax: number;
    grandTotal: number;
    status: string;
}

class InvoiceService {
  async createInvoice(invoice: Invoice) {
    await invoiceDB.setItem(invoice.id, invoice)
  }

  async getInvoices(): Promise<Invoice[]> {
    const invoices: Invoice[] = []
    await invoiceDB.iterate((value: Invoice) => {
      invoices.push(value)
    })
    return invoices
  }
}

export default new InvoiceService()
