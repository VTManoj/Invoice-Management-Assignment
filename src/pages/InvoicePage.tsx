import { useEffect, useMemo, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { v4 as uuidv4 } from 'uuid'
import { invoiceSchema } from './invoice.schema'
import type { Invoice } from './invoice.service'
import invoiceService from './invoice.service'

const customers = [
    { id: 1, name: 'K4 IT ', email: 'k4it@gmail.com' },
    { id: 2, name: 'Test  Solutions ', email: 'testsol@gmail.com' }
]

const InvoicePage = () => {
    const [invoiceList, setInvoiceList] = useState<Invoice[]>([])

    const {
        register,
        control,
        handleSubmit,
        watch,
        reset,
        formState: { errors }
    } = useForm({
        resolver: zodResolver(invoiceSchema),
        defaultValues: {
            customer: '',
            invoiceDate: '',
            dueDate: '',
            items: [
                { itemName: '', quantity: 1, price: '', tax: 10 }
            ]
        }
    })

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'items'
    })

    const watchedItems = watch('items')

    const subtotal = useMemo(() => {
        return watchedItems.reduce((acc: number, item: any) => {
            return acc + (item.quantity * item.price)
        }, 0)
    }, [watchedItems])

    const totalTax = useMemo(() => {
        return watchedItems.reduce((acc: number, item: any) => {
            const itemTotal = item.quantity * item.price
            return acc + (itemTotal * item.tax) / 100
        }, 0)
    }, [watchedItems])

    const grandTotal = subtotal + totalTax

    const loadInvoices = async () => {
        const data = await invoiceService.getInvoices()
        setInvoiceList(data.reverse())
    }

    useEffect(() => {
        loadInvoices()
    }, [])

    const onSubmit = async (data: any) => {
        const payload: Invoice = {
            id: uuidv4(),
            ...data,
            subtotal,
            totalTax,
            grandTotal,
            status: 'unpaid'
        }
        await invoiceService.createInvoice(payload)
        await loadInvoices()
        reset({
            customer: '',
            invoiceDate: '',
            dueDate: '',
            items: [
                { itemName: '', quantity: 1, price: 0, tax: 10 }
            ]
        })
    }


    const taxOptions = [
        { value: 0, label: '0%' },
        { value: 5, label: '5%' },
        { value: 10, label: '10%' },
        { value: 18, label: '18%' }
    ]

    return (
        <div className='min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 font-sans'>
            <div className='max-w-4xl mx-auto space-y-8'>
                <div className='bg-white rounded-xl shadow-sm border border-gray-100 p-8'>
                    <h1 className='text-2xl font-bold text-black mb-8'>Create New Invoice</h1>

                    <form onSubmit={handleSubmit(onSubmit)} className='space-y-6'>
                        <div>
                            <label className='block text-sm font-medium text-gray-700 mb-2'>Customer *</label>
                            <select
                                {...register('customer')}
                                className='w-full border border-gray-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                            >
                                <option value=''>Select Customer</option>
                                {customers.map((c) => (
                                    <option key={c.id} value={c.name}>{c.name}</option>
                                ))}
                            </select>
                            {errors.customer && <p className='text-red-500 text-sm mt-1'>{errors.customer.message as string}</p>}
                        </div>

                        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                            <div>
                                <label className='block text-sm font-medium text-gray-700 mb-2'>Invoice Date *</label>
                                <input
                                    type='date'
                                    {...register('invoiceDate')}
                                    className='w-full border border-gray-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                                />
                                {errors.invoiceDate && <p className='text-red-500 text-sm mt-1'>{errors.invoiceDate.message as string}</p>}
                            </div>
                            <div>
                                <label className='block text-sm font-medium text-gray-700 mb-2'>Due Date *</label>
                                <input
                                    type='date'
                                    {...register('dueDate')}
                                    className='w-full border border-gray-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
                                />
                                {errors.dueDate && <p className='text-red-500 text-sm mt-1'>{errors.dueDate.message as string}</p>}
                            </div>
                        </div>

                        <div className='pt-6'>
                            <h2 className='text-lg font-semibold text-gray-900 mb-4'>Items</h2>

                            <div className='space-y-4'>
                                <div className='hidden md:grid grid-cols-12 gap-4 px-4 text-sm font-medium text-gray-600'>
                                    <div className='col-span-5'>Item Name *</div>
                                    <div className='col-span-2'>Qty *</div>
                                    <div className='col-span-2'>Price *</div>
                                    <div className='col-span-2'>Tax Rate (%) *</div>
                                    <div className='col-span-1'></div>
                                </div>

                                {fields.map((field, index) => (
                                    <div key={field.id} className='grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-gray-50/50 border border-gray-100 p-4 rounded-xl'>
                                        <div className='col-span-1 md:col-span-5'>
                                            <input
                                                {...register(`items.${index}.itemName`)}
                                                placeholder='Service or product name'
                                                className='w-full border border-gray-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500'
                                            />
                                            {errors.items?.[index]?.itemName && <p className='text-red-500 text-xs mt-1'>{errors.items[index]?.itemName?.message as string}</p>}
                                        </div>
                                        <div className='col-span-1 md:col-span-2'>
                                            <input
                                                type='number'
                                                {...register(`items.${index}.quantity`)}
                                                placeholder='Qty'
                                                className='w-full border border-gray-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500'
                                            />
                                        </div>
                                        <div className='col-span-1 md:col-span-2'>
                                            <input
                                                type='number'
                                                {...register(`items.${index}.price`)}
                                                placeholder='Price'
                                                className='w-full border border-gray-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500'
                                            />
                                        </div>
                                        <div className='col-span-1 md:col-span-2'>
                                            <select
                                                {...register(`items.${index}.tax`)}
                                                className='w-full border border-gray-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500 bg-white'
                                            >
                                                {
                                                    taxOptions.map((option) => (
                                                        <option key={option.value} value={option.value}>{option.label}</option>
                                                    ))
                                                }
                                            </select>
                                        </div>
                                        <div className='col-span-1 flex justify-center'>
                                            <button
                                                type='button'
                                                onClick={() => remove(index)}
                                                className='text-red-400 hover:text-red-600 p-2 transition-colors'
                                                title='Remove item'
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <button
                                type='button'
                                onClick={() => append({ itemName: '', quantity: 1, price: 0, tax: 10 })}
                                className='mt-4 flex items-center text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-lg transition-colors'
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                                </svg>
                                Add Item
                            </button>
                        </div>

                        <div className='bg-gray-50/80 rounded-xl p-6 mt-8 border border-gray-100'>
                            <div className='flex justify-between items-center mb-3 text-gray-600'>
                                <span>Subtotal:</span>
                                <span className='font-medium'>{subtotal.toFixed(2)}</span>
                            </div>
                            <div className='flex justify-between items-center mb-4 text-gray-600'>
                                <span>Total Tax:</span>
                                <span className='font-medium'>{totalTax.toFixed(2)}</span>
                            </div>
                            <div className='border-t border-gray-200 pt-4 flex justify-between items-center text-lg font-bold text-gray-900'>
                                <span>Grand Total:</span>
                                <span>{grandTotal.toFixed(2)}</span>
                            </div>
                        </div>

                        <div className='flex justify-end pt-4'>
                            <button
                                type='submit'
                                className='bg-blue-600 hover:bg-blue-700 text-white font-medium px-8 py-3 rounded-lg shadow-sm shadow-blue-500/30 transition-all hover:shadow-md'
                            >
                                Create Invoice
                            </button>
                        </div>
                    </form>
                </div>

                <div className='bg-white rounded-xl shadow-sm border border-gray-100 p-8'>
                    <h2 className='text-xl font-bold text-gray-900 mb-6'>Recent Invoics</h2>

                    <div className='overflow-x-auto rounded-lg border border-gray-200'>
                        <table className='w-full text-sm text-left'>
                            <thead className='text-xs text-gray-500 uppercase bg-gray-50/80 border-b border-gray-200'>
                                <tr>
                                    <th className='px-6 py-4 font-medium'>Invoice #</th>
                                    <th className='px-6 py-4 font-medium'>Customer</th>
                                    <th className='px-6 py-4 font-medium'>Date</th>
                                    <th className='px-6 py-4 font-medium'>Total</th>
                                    <th className='px-6 py-4 font-medium'>Status</th>
                                </tr>
                            </thead>
                            <tbody className='divide-y divide-gray-100'>
                                {invoiceList.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className='px-6 py-8 text-center text-gray-500'>
                                            No invoices found. Create one above!
                                        </td>
                                    </tr>
                                ) : (
                                    invoiceList.map((invoice) => (
                                        <tr key={invoice.id} className='bg-white hover:bg-gray-50/50 transition-colors'>
                                            <td className='px-6 py-4 font-medium text-gray-900'>
                                                {invoice.id.slice(0, 8).toUpperCase()}
                                            </td>
                                            <td className='px-6 py-4 text-gray-600'>
                                                {invoice.customer}
                                            </td>
                                            <td className='px-6 py-4 text-gray-600'>
                                                {invoice.invoiceDate}
                                            </td>
                                            <td className='px-6 py-4 font-semibold text-gray-900'>
                                                {invoice.grandTotal.toFixed(2)}
                                            </td>
                                            <td className='px-6 py-4'>
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${invoice.status === 'unpaid'
                                                    ? 'bg-yellow-100 text-yellow-800'
                                                    : 'bg-green-100 text-green-800'
                                                    }`}>
                                                    {invoice.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default InvoicePage
