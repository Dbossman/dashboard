export default function CustomerProfile({ customer, memberships }) {
   const membership = memberships[0]; // Assuming one membership per user

  const getStatusColor = (status) => {
    if (status === 'active' || status === 'Active') {
      return 'bg-green-100 text-green-800 border-green-200';
    }
    return 'bg-red-100 text-red-800 border-red-200';
  };

  const getMembershipStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };
  return (
 <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 shadow-sm border border-gray-200">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2 sm:mb-0">Customer Profile</h2>
        <div className="flex items-center space-x-2">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(customer.is_active ? 'Active' : 'Inactive')}`}>
            <div className={`w-2 h-2 rounded-full mr-2 ${customer.is_active ? 'bg-green-500' : 'bg-red-500'}`}></div>
            {customer.is_active ? 'Active' : 'Inactive'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Information Card */}
        <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-100">
          <div className="flex items-center mb-4">
            <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h3 className="ml-3 text-lg font-semibold text-gray-900">Personal Information</h3>
          </div>
          
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:justify-between">
              <span className="text-sm font-medium text-gray-500 mb-1 sm:mb-0">Full Name</span>
              <span className="text-sm text-gray-900 font-medium">{customer.first_name} {customer.last_name}</span>
            </div>
            
            <div className="flex flex-col sm:flex-row sm:justify-between">
              <span className="text-sm font-medium text-gray-500 mb-1 sm:mb-0">Email Address</span>
              <span className="text-sm text-gray-900 break-all">{customer.email}</span>
            </div>
            
            <div className="flex flex-col sm:flex-row sm:justify-between">
              <span className="text-sm font-medium text-gray-500 mb-1 sm:mb-0">Phone Number</span>
              <span className="text-sm text-gray-900">{customer.phone || 'Not provided'}</span>
            </div>
            
            <div className="flex flex-col sm:flex-row sm:justify-between">
              <span className="text-sm font-medium text-gray-500 mb-1 sm:mb-0">Region</span>
              <span className="text-sm text-gray-900 uppercase font-medium">{customer.region}</span>
            </div>
          </div>
        </div>

        {/* Membership Information Card */}
        {membership ? (
          <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-100">
            <div className="flex items-center mb-4">
              <div className="flex-shrink-0 w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <h3 className="ml-3 text-lg font-semibold text-gray-900">Membership Details</h3>
            </div>
            
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center">
                <span className="text-sm font-medium text-gray-500 mb-1 sm:mb-0">Status</span>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getMembershipStatusColor(membership.chargebee_subscription_status)}`}>
                  {membership.chargebee_subscription_status}
                </span>
              </div>
              
              <div className="flex flex-col sm:flex-row sm:justify-between">
                <span className="text-sm font-medium text-gray-500 mb-1 sm:mb-0">Plan Type</span>
                <span className="text-sm text-gray-900 font-medium capitalize">{membership.season_type}</span>
              </div>
              
              <div className="flex flex-col sm:flex-row sm:justify-between">
                <span className="text-sm font-medium text-gray-500 mb-1 sm:mb-0">Member Since</span>
                <span className="text-sm text-gray-900">{new Date(membership.member_since).toLocaleDateString()}</span>
              </div>
              
              <div className="flex flex-col sm:flex-row sm:justify-between">
                <span className="text-sm font-medium text-gray-500 mb-1 sm:mb-0">Next Renewal</span>
                <span className="text-sm text-gray-900 font-medium">{new Date(membership.next_renewal).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-100 flex items-center justify-center">
            <div className="text-center">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364" />
                </svg>
              </div>
              <p className="text-gray-500 text-sm">No membership information available</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}