import React, { useEffect, useState } from 'react';
import { clinicService } from '../services/clinic';

interface Invoice {
  id: string;
  bookingId: string;
  amount: number;
  status: 'PAID' | 'UNPAID';
  issueDate: string;
  dueDate: string;
  paidDate?: string;
  patientName: string;
  doctorName: string;
  appointmentDate: string;
}

interface FinancialStats {
  totalRevenue: number;
  paidInvoices: number;
  unpaidInvoices: number;
  averageInvoiceAmount: number;
}

const ClinicFinancialsPage: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [stats, setStats] = useState<FinancialStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [dateFilter, setDateFilter] = useState<{start: string, end: string}>({
    start: '',
    end: ''
  });
  const [sortConfig, setSortConfig] = useState<{
    key: keyof Invoice | null;
    direction: 'ascending' | 'descending';
  }>({
    key: 'issueDate',
    direction: 'descending'
  });

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await clinicService.getInvoices();
      setInvoices(data);
      
      // Calculate financial stats
      const totalRevenue = data.reduce((sum, invoice) => sum + invoice.amount, 0);
      const paidInvoices = data.filter(inv => inv.status === 'PAID').length;
      const unpaidInvoices = data.filter(inv => inv.status === 'UNPAID').length;
      const averageInvoiceAmount = totalRevenue / (data.length || 1);
      
      setStats({
        totalRevenue,
        paidInvoices,
        unpaidInvoices,
        averageInvoiceAmount
      });
    } catch (err) {
      setError('Failed to fetch financial data');
      console.error('Error fetching invoices:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsPaid = async (invoiceId: string) => {
    try {
      // Update the invoice status to PAID
      await fetch(`/api/invoices/${invoiceId}/pay`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      // Update local state
      setInvoices(invoices.map(invoice => 
        invoice.id === invoiceId 
          ? { ...invoice, status: 'PAID', paidDate: new Date().toISOString() } 
          : invoice
      ));

      // Recalculate stats
      if (stats) {
        setStats({
          ...stats,
          paidInvoices: stats.paidInvoices + 1,
          unpaidInvoices: stats.unpaidInvoices - 1
        });
      }
    } catch (err) {
      alert('Failed to update invoice. Please try again.');
      console.error('Error marking invoice as paid:', err);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const requestSort = (key: keyof Invoice) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    
    setSortConfig({ key, direction });
  };

  const filteredInvoices = invoices
    .filter(invoice => {
      // Filter by status
      if (activeTab === 'paid' && invoice.status !== 'PAID') {
        return false;
      }
      if (activeTab === 'unpaid' && invoice.status !== 'UNPAID') {
        return false;
      }
      
      // Filter by date range
      if (dateFilter.start && new Date(invoice.issueDate) < new Date(dateFilter.start)) {
        return false;
      }
      if (dateFilter.end && new Date(invoice.issueDate) > new Date(dateFilter.end)) {
        return false;
      }
      
      return true;
    })
    .sort((a, b) => {
      if (!sortConfig.key) return 0;
      
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      
      // Handle undefined values (should not happen in practice)
      if (aValue === undefined && bValue === undefined) return 0;
      if (aValue === undefined) return sortConfig.direction === 'ascending' ? -1 : 1;
      if (bValue === undefined) return sortConfig.direction === 'ascending' ? 1 : -1;
      
      if (aValue < bValue) {
        return sortConfig.direction === 'ascending' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'ascending' ? 1 : -1;
      }
      return 0;
    });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Financial Management</h1>
      
      {/* Stats Cards */}
      {!isLoading && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-500 text-sm uppercase">Total Revenue</h3>
            <p className="text-2xl font-bold text-blue-600">{formatCurrency(stats.totalRevenue)}</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-500 text-sm uppercase">Paid Invoices</h3>
            <p className="text-2xl font-bold text-green-600">{stats.paidInvoices}</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-500 text-sm uppercase">Unpaid Invoices</h3>
            <p className="text-2xl font-bold text-red-600">{stats.unpaidInvoices}</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-500 text-sm uppercase">Average Invoice</h3>
            <p className="text-2xl font-bold text-purple-600">{formatCurrency(stats.averageInvoiceAmount)}</p>
          </div>
        </div>
      )}
      
      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label htmlFor="start-date" className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              id="start-date"
              value={dateFilter.start}
              onChange={(e) => setDateFilter({...dateFilter, start: e.target.value})}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            />
          </div>
          
          <div>
            <label htmlFor="end-date" className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              id="end-date"
              value={dateFilter.end}
              onChange={(e) => setDateFilter({...dateFilter, end: e.target.value})}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            />
          </div>
          
          <div className="flex items-end">
            <button
              onClick={() => setDateFilter({start: '', end: ''})}
              className="bg-gray-100 text-gray-700 py-2 px-4 rounded hover:bg-gray-200"
            >
              Clear Filters
            </button>
          </div>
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
            {dateFilter.start || dateFilter.end
              ? 'Try adjusting your date filters.'
              : 'There are no invoices in this category yet.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th 
                  scope="col" 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                  onClick={() => requestSort('id')}
                >
                  Invoice #
                  {sortConfig.key === 'id' && (
                    <span>{sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'}</span>
                  )}
                </th>
                <th 
                  scope="col" 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                  onClick={() => requestSort('patientName')}
                >
                  Patient
                  {sortConfig.key === 'patientName' && (
                    <span>{sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'}</span>
                  )}
                </th>
                <th 
                  scope="col" 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                  onClick={() => requestSort('doctorName')}
                >
                  Doctor
                  {sortConfig.key === 'doctorName' && (
                    <span>{sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'}</span>
                  )}
                </th>
                <th 
                  scope="col" 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                  onClick={() => requestSort('amount')}
                >
                  Amount
                  {sortConfig.key === 'amount' && (
                    <span>{sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'}</span>
                  )}
                </th>
                <th 
                  scope="col" 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                  onClick={() => requestSort('issueDate')}
                >
                  Issue Date
                  {sortConfig.key === 'issueDate' && (
                    <span>{sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'}</span>
                  )}
                </th>
                <th 
                  scope="col" 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                  onClick={() => requestSort('status')}
                >
                  Status
                  {sortConfig.key === 'status' && (
                    <span>{sortConfig.direction === 'ascending' ? ' ↑' : ' ↓'}</span>
                  )}
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredInvoices.map(invoice => (
                <tr key={invoice.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                    #{invoice.id.slice(0, 8)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {invoice.patientName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {invoice.doctorName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {formatCurrency(invoice.amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(invoice.issueDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      invoice.status === 'PAID'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => alert(`View invoice ${invoice.id}`)}
                      className="text-blue-600 hover:text-blue-900 mr-4"
                    >
                      View
                    </button>
                    
                    {invoice.status === 'UNPAID' && (
                      <button
                        onClick={() => handleMarkAsPaid(invoice.id)}
                        className="text-green-600 hover:text-green-900"
                      >
                        Mark Paid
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

export default ClinicFinancialsPage;
