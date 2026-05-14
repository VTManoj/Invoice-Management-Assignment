import { z } from 'zod'

export const invoiceSchema = z.object({
  customer: z.string().min(1, 'Customer is required'),
  invoiceDate: z.string().min(1, 'Invoice date is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  items: z.array(
    z.object({
      itemName: z.string().min(2, 'Item name required'),
      quantity: z.coerce.number().min(1, 'Minimum quantity is 1'),
      price: z.coerce.number().min(0, 'Price must be greater than or equal to 0'),
      tax: z.coerce.number()
    })
  )
})

export type InvoiceSchema = z.infer<typeof invoiceSchema>
