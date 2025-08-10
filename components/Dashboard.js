"use client"

import { useState, useEffect } from 'react';
import { fetchCustomerData } from '../lib/api';
import SearchBar from '../components/SearchBar';
import CustomerProfile from '../components/CustomerProfile';
import OrderManagement from '../components/OrderManagement';
import ReturnsExchanges from '../components/ReturnExchanges';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [activeTab, setActiveTab] = useState('orders');

  useEffect(() => {
    async function loadData() {
      try {
        const apiData = await fetchCustomerData();
        setData(apiData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);
  

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return <ErrorMessage message="No data available" />;

  const filteredCustomers = data.users.filter(user => 
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    `${user.first_name} ${user.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.user_uuid.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getCustomerStatusColor = (isActive) => {
    return isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="md:flex md:items-center md:justify-between">
              <div className="min-w-0 flex-1">
                <h1 className="text-3xl font-bold text-gray-900">Customer Service Dashboard</h1>
                <p className="mt-2 text-gray-600">Manage customer information, orders, and support requests</p>
              </div>
              <div className="mt-4 md:mt-0 md:ml-4">
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span className="flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    {filteredCustomers.length} Customers
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Section */}
        <div className="mb-8">
          <SearchBar 
            searchTerm={searchTerm} 
            setSearchTerm={setSearchTerm} 
          />
        </div>
        
        {filteredCustomers.length > 0 ? (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            {/* Customer List Panel */}
            <div className="xl:col-span-4">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">Customers</h2>
                  <p className="text-sm text-gray-600 mt-1">{filteredCustomers.length} customers found</p>
                </div>
                
                <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
                  {filteredCustomers.map(customer => (
                    <div 
                      key={customer.user_uuid} 
                      className={`p-4 cursor-pointer transition-all duration-200 hover:bg-gray-50 ${
                        selectedCustomer?.user_uuid === customer.user_uuid 
                          ? 'bg-blue-50 border-r-4 border-blue-500' 
                          : ''
                      }`}
                      onClick={() => setSelectedCustomer(customer)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
                                {customer.first_name?.[0]}{customer.last_name?.[0]}
                              </div>
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-gray-900 truncate">
                                {customer.first_name} {customer.last_name}
                              </p>
                              <p className="text-sm text-gray-500 truncate">{customer.email}</p>
                              <div className="flex items-center mt-1">
                                <span className="text-xs text-gray-400 uppercase tracking-wide mr-2">
                                  {customer.region}
                                </span>
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getCustomerStatusColor(customer.is_active)}`}>
                                  {customer.is_active ? 'Active' : 'Inactive'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {selectedCustomer?.user_uuid === customer.user_uuid && (
                          <div className="flex-shrink-0">
                            <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Customer Details Panel */}
            <div className="xl:col-span-8">
              {selectedCustomer ? (
                <div className="space-y-6">
                  {/* Customer Profile */}
                  <CustomerProfile 
                    customer={selectedCustomer} 
                    memberships={data.ledgerMemberships.filter(m => m.user_id === selectedCustomer.id)} 
                  />
                  
                  {/* Tabs and Content */}
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    {/* Tab Navigation */}
                    <div className="bg-gray-50 border-b border-gray-200">
                      <nav className="flex space-x-8 px-6" aria-label="Tabs">
                        <button
                          onClick={() => setActiveTab('orders')}
                          className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                            activeTab === 'orders' 
                              ? 'border-blue-500 text-blue-600' 
                              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-center space-x-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                            </svg>
                            <span>Orders</span>
                          </div>
                        </button>
                        <button
                          onClick={() => setActiveTab('returns')}
                          className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                            activeTab === 'returns' 
                              ? 'border-blue-500 text-blue-600' 
                              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-center space-x-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            <span>Returns & Exchanges</span>
                          </div>
                        </button>
                      </nav>
                    </div>
                    
                    {/* Tab Content */}
                    <div className="p-6">
                      {activeTab === 'orders' ? (
                        <OrderManagement 
                          customer={selectedCustomer} 
                          orders={data.orders.filter(o => o.user_id === selectedCustomer.id)} 
                          lineItems={data.orderLineItems} 
                          shipments={data.orderShipments} 
                        />
                      ) : (
                        <ReturnsExchanges 
                          customer={selectedCustomer}
                          orders={data.orders}
                          returns={data.returns}
                          exchanges={data.exchanges}
                          exchangeLineItems={data.exchangeLineItems}
                          reverseShipments={data.reverseShipments}
                        />
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                  <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a customer</h3>
                  <p className="text-gray-500">Choose a customer from the list to view their profile, orders, and support history.</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm ? 'No customers found' : 'Start by searching'}
            </h3>
            <p className="text-gray-500 max-w-md mx-auto">
              {searchTerm 
                ? `No customers match your search for "${searchTerm}". Try adjusting your search terms.`
                : 'Use the search bar above to find customers by name, email, or UUID.'
              }
            </p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="mt-4 inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}