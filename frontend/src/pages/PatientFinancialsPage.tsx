import React, { useEffect, useState } from 'react';
import { Invoice } from '../types';

const PatientFinancialsPage: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInvoices = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // This would be replaced with a real API call
        const mockInvoices: Invoice[] = [
          {
            id: '1',
            bookingId: '101',
            clinicId: '201',
            patientId: '301',
            amount: 75.00,
            status: 'PAID',
            issueDate: '2025-08-01',
            dueDate: '2025-08-15',
            paidDate: '2025-08-05',
            notes: 'Regular checkup'
          },
          {
            id: '2',
            bookingId: '102',
            clinicId: '201',
            patientId: '301',
            amount: 120.00,
            status: 'UNPAID',
            issueDate: '2025-08-10',
            dueDate: '2025-08-25',
            notes: 'Specialist consultation'
          },
          {
            id: '3',
            bookingId: '103',
            clinicId: '202',
            patientId: '301',
            amount: 45.00,
            status: 'PAID',
            issueDate: '2025-07-20',
            dueDate: '2025-08-03',
            paidDate: '2025-07-25',
            notes: 'Blood test'
          }
        ];
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));
        setInvoices(mockInvoices);
      } catch (err) {
        setError('Failed to fetch invoices');
        console.error('Error fetching invoices:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInvoices();
  }, []);

  const handlePayInvoice = async (invoiceId: string) => {
    try {
      // This would be replaced with a real API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Update the invoice status locally
      setInvoices(invoices.map(invoice => 
        invoice.id === invoiceId 
          ? { 
              ...invoice, 
              status: 'PAID', 
              paidDate: new Date().toISOString().split('T')[0]
            } 
          : invoice
      ));
    } catch (err) {
      alert('Failed to process payment. Please try again.');
      console.error('Error paying invoice:', err);
    }
  };

  const filteredInvoices = invoices.filter(invoice => {
    if (activeTab === 'all') return true;
    if (activeTab === 'paid') return invoice.status === 'PAID';
    if (activeTab === 'unpaid') return invoice.status === 'UNPAID';
    return true;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Financials</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-600 mb-2">Total Billed</h2>
          <p className="text-3xl font-bold text-gray-800">
            ${invoices.reduce((sum, invoice) => sum + invoice.amount, 0).toFixed(2)}
          </p>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-600 mb-2">Paid</h2>
          <p className="text-3xl font-bold text-green-600">
            ${invoices
              .filter(invoice => invoice.status === 'PAID')
              .reduce((sum, invoice) => sum + invoice.amount, 0)
              .toFixed(2)}
          </p>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-600 mb-2">Outstanding</h2>
          <p className="text-3xl font-bold text-red-600">
            ${invoices
              .filter(invoice => invoice.status === 'UNPAID')
              .reduce((sum, invoice) => sum + invoice.amount, 0)
              .toFixed(2)}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b mb-6">
        <button
          className={`py-2 px-4 font-medium ${
            activeTab === 'all'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('all')}
        >
          All Invoices
        </button>
        <button
          className={`py-2 px-4 font-medium ${
            activeTab === 'paid'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('paid')}
        >
          Paid
        </button>
        <button
          className={`py-2 px-4 font-medium ${
            activeTab === 'unpaid'
              ? 'border-b-2 border-blue-500 text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('unpaid')}
        >
          Unpaid
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center my-8">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : error ? (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      ) : filteredInvoices.length === 0 ? (
        <div className="text-center py-8 bg-white rounded-lg shadow-md">
          <p className="text-gray-600 text-lg mb-2">No invoices found.</p>
          <p className="text-gray-500">
            {activeTab === 'unpaid' 
              ? 'You have no outstanding payments.' 
              : activeTab === 'paid'
              ? 'You have no paid invoices yet.'
              : 'You have no invoices yet.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Invoice #
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredInvoices.map(invoice => (
                <tr key={invoice.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                    INV-{invoice.id.padStart(4, '0')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(invoice.issueDate)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {invoice.notes || 'Medical services'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    ${invoice.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      invoice.status === 'PAID' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {invoice.status}
                    </span>
                    {invoice.status === 'PAID' && invoice.paidDate && (
                      <p className="text-xs text-gray-500 mt-1">
                        Paid on {formatDate(invoice.paidDate)}
                      </p>
                    )}
                    {invoice.status === 'UNPAID' && (
                      <p className="text-xs text-gray-500 mt-1">
                        Due by {formatDate(invoice.dueDate)}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {invoice.status === 'UNPAID' ? (
                      <button
                        onClick={() => handlePayInvoice(invoice.id)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Pay Now
                      </button>
                    ) : (
                      <button
                        onClick={() => alert(`Download receipt for invoice INV-${invoice.id.padStart(4, '0')}`)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Download Receipt
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PatientFinancialsPage;
