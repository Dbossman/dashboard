"use client"
import { useState } from 'react';

export default function ReturnsExchanges({ customer, orders, returns, exchanges, exchangeLineItems, reverseShipments }) {
  const [expandedReturn, setExpandedReturn] = useState(null);

  const toggleReturnDetails = (returnId) => {
    setExpandedReturn(expandedReturn === returnId ? null : returnId);
  };

  const customerReturns = returns.filter(r => {
    const order = orders.find(o => o.id === r.order_id);
    return order && order.user_id === customer.id;
  });

  const getReturnStatus = (returnItem) => {
    if (returnItem.processed_at) {
      return { text: 'Processed', class: 'bg-green-100 text-green-800' };
    } else if (returnItem.hold_processing) {
      return { text: 'On Hold', class: 'bg-red-100 text-red-800' };
    } else {
      return { text: 'In Progress', class: 'bg-yellow-100 text-yellow-800' };
    }
  };

  return (
    <div className="mt-4">
      <h3 className="text-xl font-semibold mb-4">Returns & Exchanges</h3>
      
      {customerReturns.length === 0 ? (
        <p className="text-gray-500">No returns or exchanges found for this customer</p>
      ) : (
        <div className="space-y-4">
          {customerReturns.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).map(returnItem => {
            const originalOrder = orders.find(o => o.id === returnItem.order_id);
            const exchange = exchanges.find(e => e.return_id === returnItem.id);
            const exchangeOrder = exchange ? orders.find(o => o.id === exchange.order_id) : null;
            const reverseShipment = reverseShipments.find(s => s.return_id === returnItem.id);
            const status = getReturnStatus(returnItem);
            const exchangeItems = exchangeLineItems.filter(item => item.exchange_id === exchange?.id);

            return (
              <div key={returnItem.id} className="border rounded-lg overflow-hidden">
                <div 
                  className="bg-gray-50 px-4 py-3 flex justify-between items-center cursor-pointer"
                  onClick={() => toggleReturnDetails(returnItem.id)}
                >
                  <div>
                    <span className="font-medium">Return #{returnItem.id}</span>
                    <span className="ml-4 text-sm text-gray-500">
                      Original Order: {originalOrder?.shopify_order_name || 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className={`px-2 py-1 text-xs rounded-full ${status.class}`}>
                      {status.text}
                    </span>
                    <svg
                      className={`ml-2 h-5 w-5 text-gray-500 transform ${expandedReturn === returnItem.id ? 'rotate-180' : ''}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                
                {expandedReturn === returnItem.id && (
                  <div className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <h4 className="font-medium mb-2">Return Details</h4>
                        <div className="space-y-1">
                          <p><span className="font-medium">Return Date:</span> {new Date(returnItem.created_at).toLocaleDateString()}</p>
                          <p><span className="font-medium">Status:</span> {status.text}</p>
                          {returnItem.processed_at && (
                            <p><span className="font-medium">Processed:</span> {new Date(returnItem.processed_at).toLocaleDateString()}</p>
                          )}
                          {returnItem.hold_processing && (
                            <p className="text-red-600">Processing on hold</p>
                          )}
                        </div>
                      </div>
                      
                      {reverseShipment && (
                        <div>
                          <h4 className="font-medium mb-2">Return Shipment</h4>
                          <div className="space-y-1">
                            <p><span className="font-medium">Carrier:</span> {reverseShipment.carrier}</p>
                            <p><span className="font-medium">Tracking Number:</span> {reverseShipment.tracking_code}</p>
                            {reverseShipment.tracking_url && (
                              <p>
                                <span className="font-medium">Tracking:</span>{' '}
                                <a href={reverseShipment.tracking_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                  View Tracking
                                </a>
                              </p>
                            )}
                            {reverseShipment.received_at && (
                              <p><span className="font-medium">Received:</span> {new Date(reverseShipment.received_at).toLocaleDateString()}</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {exchange && (
                      <div className="border-t pt-4">
                        <h4 className="font-medium mb-2">Exchange Details</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p><span className="font-medium">Type:</span> Exchange</p>
                            {exchangeOrder ? (
                              <>
                                <p><span className="font-medium">Replacement Order:</span> {exchangeOrder.shopify_order_name || `Order #${exchangeOrder.id}`}</p>
                                <p>
                                  <span className="font-medium">Status:</span>{' '}
                                  <span className={`px-2 py-1 text-xs rounded-full ${
                                    exchangeOrder.fulfillment_status === 'FULFILLED' ? 'bg-green-100 text-green-800' :
                                    'bg-yellow-100 text-yellow-800'
                                  }`}>
                                    {exchangeOrder.fulfillment_status || 'Processing'}
                                  </span>
                                </p>
                                {exchangeOrder.tracking_number && (
                                  <p>
                                    <span className="font-medium">Tracking:</span>{' '}
                                    {exchangeOrder.tracking_url ? (
                                      <a href={exchangeOrder.tracking_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                        {exchangeOrder.tracking_number}
                                      </a>
                                    ) : (
                                      exchangeOrder.tracking_number
                                    )}
                                  </p>
                                )}
                              </>
                            ) : (
                              <p>Replacement order not yet created</p>
                            )}
                          </div>
                          
                          <div>
                            <h5 className="font-medium mb-1">Items</h5>
                            {exchangeItems.length > 0 ? (
                              <ul className="list-disc pl-5">
                                {exchangeItems.map(item => (
                                  <li key={item.id}>
                                    Product #{item.product_id} (Qty: {item.quantity})
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p>No items specified</p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {!exchange && returnItem.processed_at && (
                      <div className="border-t pt-4">
                        <h4 className="font-medium mb-2">Refund Details</h4>
                        <div className="space-y-1">
                          <p><span className="font-medium">Refund Status:</span> Processed</p>
                          <p><span className="font-medium">Refund Amount:</span> 
                            {exchangeItems.length > 0 ? (
                              `£${exchangeItems.reduce((total, item) => total + (item.amount * item.quantity), 0)}`
                            ) : 'Full order amount'}
                          </p>
                          <p><span className="font-medium">Refund Method:</span> Original payment method</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}