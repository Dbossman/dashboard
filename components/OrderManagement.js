"use client"
import { useState } from 'react';

export default function OrderManagement({ customer, orders, lineItems, shipments }) {
  const [expandedOrder, setExpandedOrder] = useState(null);

  const toggleOrderDetails = (orderId) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const getOrderStatus = (order) => {
    if (order.fulfillment_status === 'FULFILLED' && order.delivery_status === 'DELIVERED') {
      return { text: 'Delivered', class: 'bg-green-100 text-green-800' };
    } else if (order.fulfillment_status === 'FULFILLED') {
      return { text: 'Shipped', class: 'bg-blue-100 text-blue-800' };
    } else if (order.fulfillment_status === 'ON_HOLD') {
      return { text: 'On Hold', class: 'bg-red-100 text-red-800' };
    } else {
      return { text: 'Processing', class: 'bg-yellow-100 text-yellow-800' };
    }
  };

  const getDeliveryDate = (order) => {
    if (order.delivered_at) {
      return new Date(order.delivered_at).toLocaleDateString();
    }
    if (order.fulfilled_at) {
      const fulfilledDate = new Date(order.fulfilled_at);
      const estimatedDelivery = new Date(fulfilledDate);
      estimatedDelivery.setDate(estimatedDelivery.getDate() + (customer.region === 'GB' ? 3 : 7));
      return `Estimated by ${estimatedDelivery.toLocaleDateString()}`;
    }
    return 'Not shipped yet';
  };

  return (
    <div className="mt-4">
      <h3 className="text-xl font-semibold mb-4">Order History</h3>
      
      {orders.length === 0 ? (
        <p className="text-gray-500">No orders found for this customer</p>
      ) : (
        <div className="space-y-4">
          {orders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).map(order => {
            const status = getOrderStatus(order);
            const orderShipments = shipments.filter(s => s.order_id === order.id);
            
            return (
              <div key={order.id} className="border rounded-lg overflow-hidden">
                <div 
                  className="bg-gray-50 px-4 py-3 flex justify-between items-center cursor-pointer"
                  onClick={() => toggleOrderDetails(order.id)}
                >
                  <div>
                    <span className="font-medium">{order.shopify_order_name || `Order #${order.id}`}</span>
                    <span className="ml-4 text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center">
                    <span className={`px-2 py-1 text-xs rounded-full ${status.class}`}>
                      {status.text}
                    </span>
                    <svg
                      className={`ml-2 h-5 w-5 text-gray-500 transform ${expandedOrder === order.id ? 'rotate-180' : ''}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                
                {expandedOrder === order.id && (
                  <div className="p-4">
                    <div className="mb-4">
                      <h4 className="font-medium mb-2">Items</h4>
                      <div className="border rounded-md">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tax</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {lineItems.filter(item => item.order_id === order.id).map(item => (
                              <tr key={`${item.order_id}-${item.product_id}`}>
                                <td className="px-4 py-2 whitespace-nowrap">Product #{item.product_id}</td>
                                <td className="px-4 py-2 whitespace-nowrap">{item.quantity}</td>
                                <td className="px-4 py-2 whitespace-nowrap">£{item.price}</td>
                                <td className="px-4 py-2 whitespace-nowrap">£{item.tax}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium mb-2">Order Details</h4>
                        <div className="space-y-1">
                          <p><span className="font-medium">Order Date:</span> {new Date(order.created_at).toLocaleDateString()}</p>
                          <p><span className="font-medium">Fulfillment Status:</span> {order.fulfillment_status}</p>
                          <p><span className="font-medium">Delivery Status:</span> {order.delivery_status || 'Pending'}</p>
                          <p><span className="font-medium">Estimated Delivery:</span> {getDeliveryDate(order)}</p>
                          {order.tracking_number && (
                            <p><span className="font-medium">Tracking Number:</span> {order.tracking_number}</p>
                          )}
                        </div>
                      </div>
                      
                      {orderShipments.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-2">Shipment Information</h4>
                          {orderShipments.map(shipment => (
                            <div key={shipment.tracking_number} className="border rounded-md p-3 mb-2">
                              <p><span className="font-medium">Carrier:</span> {shipment.delivery_service}</p>
                              <p><span className="font-medium">Tracking Number:</span> {shipment.tracking_number}</p>
                              {shipment.tracking_url && (
                                <p>
                                  <span className="font-medium">Tracking Link:</span>{' '}
                                  <a href={shipment.tracking_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                    View Tracking
                                  </a>
                                </p>
                              )}
                              {shipment.delivered_at && (
                                <p><span className="font-medium">Delivered:</span> {new Date(shipment.delivered_at).toLocaleDateString()}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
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
