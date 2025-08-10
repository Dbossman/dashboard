const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
const USERNAME = process.env.NEXT_PUBLIC_API_USERNAME;
const PASSWORD = process.env.NEXT_PUBLIC_API_PASSWORD;



export async function fetchCustomerData() {
  try {
    const response = await fetch(API_URL, {
      method: 'GET',
      headers: {
        'Authorization': 'Basic ' + btoa(`${USERNAME}:${PASSWORD}`),
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data = await response.json();
    
    if (data.error_message) {
      throw new Error(data.error_message);
    }

    return data;
  } catch (error) {
    console.error('Error fetching customer data:', error);
    throw error;
  }
}