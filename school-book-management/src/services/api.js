const API_BASE_URL = 'http://localhost:5226/api';

export const api = {
  // Dashboard
  getDashboardStats: () => fetch(`${API_BASE_URL}/dashboard/stats`).then(r => {
    if (!r.ok) throw new Error('Failed to fetch dashboard stats');
    return r.json();
  }),

  // Books
  getBooks: () => fetch(`${API_BASE_URL}/books`).then(r => {
    if (!r.ok) throw new Error('Failed to fetch books');
    return r.json();
  }),
  getBookById: (id) => fetch(`${API_BASE_URL}/books/${id}`).then(r => {
    if (!r.ok) throw new Error('Failed to fetch book');
    return r.json();
  }),
  createBook: (book) => fetch(`${API_BASE_URL}/books`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(book)
  }).then(r => {
    if (!r.ok) throw new Error('Failed to create book');
    return r.json();
  }),
  updateBook: (id, book) => fetch(`${API_BASE_URL}/books/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(book)
  }).then(r => {
    if (!r.ok) throw new Error('Failed to update book');
    return r.json();
  }),
  deleteBook: (id) => fetch(`${API_BASE_URL}/books/${id}`, { method: 'DELETE' }).then(r => {
    if (!r.ok) throw new Error('Failed to delete book');
    return r.ok;
  }),

  // Clients
  getClients: () => fetch(`${API_BASE_URL}/clients`).then(r => {
    if (!r.ok) throw new Error('Failed to fetch clients');
    return r.json();
  }),
  getClientById: (id) => fetch(`${API_BASE_URL}/clients/${id}`).then(r => {
    if (!r.ok) throw new Error('Failed to fetch client');
    return r.json();
  }),
  createClient: (client) => fetch(`${API_BASE_URL}/clients`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(client)
  }).then(r => {
    if (!r.ok) throw new Error('Failed to create client');
    return r.json();
  }),
  updateClient: (id, client) => fetch(`${API_BASE_URL}/clients/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(client)
  }).then(r => {
    if (!r.ok) throw new Error('Failed to update client');
    return r.json();
  }),
  deleteClient: (id) => fetch(`${API_BASE_URL}/clients/${id}`, { method: 'DELETE' }).then(r => {
    if (!r.ok) throw new Error('Failed to delete client');
    return r.ok;
  }),

  // Inventory
  getInventory: () => fetch(`${API_BASE_URL}/inventory`).then(r => {
    if (!r.ok) throw new Error('Failed to fetch inventory');
    return r.json();
  }),
  updateMaxStock: (id, maxStock) => fetch(`${API_BASE_URL}/inventory/${id}/maxstock`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ maxStock })
  }).then(r => {
    if (!r.ok) throw new Error('Failed to update max stock');
    return r.json();
  }),
  reorderStock: (id) => fetch(`${API_BASE_URL}/inventory/${id}/reorder`, {
    method: 'POST'
  }).then(r => {
    if (!r.ok) throw new Error('Failed to reorder stock');
    return r.json();
  }),
  completeReorder: (id) => fetch(`${API_BASE_URL}/inventory/${id}/complete`, {
    method: 'POST'
  }).then(r => {
    if (!r.ok) throw new Error('Failed to complete reorder');
    return r.json();
  }),
  updateStock: (id, payload) => fetch(`${API_BASE_URL}/inventory/${id}/stock`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then(r => {
    if (!r.ok) throw new Error('Failed to update stock');
    return r.json();
  }),

  // Orders
  getOrders: () => fetch(`${API_BASE_URL}/orders`).then(r => {
    if (!r.ok) throw new Error('Failed to fetch orders');
    return r.json();
  }),
  createOrder: (order) => fetch(`${API_BASE_URL}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order)
  }).then(r => {
    if (!r.ok) throw new Error('Failed to create order');
    return r.json();
  }),
  updateOrderStatus: (id, status) => fetch(`${API_BASE_URL}/orders/${id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  }).then(r => {
    if (!r.ok) throw new Error('Failed to update order status');
    return r.json();
  }),
  updateOrder: (id, order) => fetch(`${API_BASE_URL}/orders/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order)
  }).then(r => {
    if (!r.ok) throw new Error('Failed to update order');
    return r.json();
  }),
  reorderOrderItem: (orderId, itemId) => fetch(`${API_BASE_URL}/orders/${orderId}/items/${itemId}/reorder`, {
    method: 'POST'
  }).then(r => {
    if (!r.ok) throw new Error('Failed to reorder order item');
    return r.json().catch(() => ({}));
  }),
  assignOrderItem: (orderId, itemId) => fetch(`${API_BASE_URL}/orders/${orderId}/items/${itemId}/assign`, {
    method: 'POST'
  }).then(async r => {
    if (!r.ok) {
      const err = await r.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to assign stock');
    }
    return r.json().catch(() => ({}));
  }),

  // Deliveries
  getDeliveries: () => fetch(`${API_BASE_URL}/deliveries`).then(r => {
    if (!r.ok) throw new Error('Failed to fetch deliveries');
    return r.json();
  }),
  createDelivery: (delivery) => fetch(`${API_BASE_URL}/deliveries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(delivery)
  }).then(r => {
    if (!r.ok) throw new Error('Failed to create delivery');
    return r.json();
  }),
  updateDeliveryStatus: (id, status) => fetch(`${API_BASE_URL}/deliveries/${id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  }).then(r => {
    if (!r.ok) throw new Error('Failed to update delivery status');
    return r.json();
  }),

  // Invoices
  getInvoices: () => fetch(`${API_BASE_URL}/invoices`).then(r => {
    if (!r.ok) throw new Error('Failed to fetch invoices');
    return r.json();
  }),
  createInvoice: (invoice) => fetch(`${API_BASE_URL}/invoices`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(invoice)
  }).then(r => {
    if (!r.ok) throw new Error('Failed to create invoice');
    return r.json();
  }),
  recordPayment: (id, payment) => fetch(`${API_BASE_URL}/invoices/${id}/payment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payment)
  }).then(r => {
    if (!r.ok) throw new Error('Failed to record payment');
    return r.json();
  }),

  // Client Categories
  getCategories: () => fetch(`${API_BASE_URL}/clientcategories`).then(r => {
    if (!r.ok) throw new Error('Failed to fetch categories');
    return r.json();
  }),
  createCategory: (category) => fetch(`${API_BASE_URL}/clientcategories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(category)
  }).then(r => {
    if (!r.ok) throw new Error('Failed to create category');
    return r.json();
  }),
  deleteCategory: (id) => fetch(`${API_BASE_URL}/clientcategories/${id}`, { method: 'DELETE' }).then(r => {
    if (!r.ok) throw new Error('Failed to delete category');
    return r.ok;
  }),

  // Returns
  getReturns: () => fetch(`${API_BASE_URL}/returns`).then(r => {
    if (!r.ok) throw new Error('Failed to fetch returns');
    return r.json();
  }),
  createReturn: (ret) => fetch(`${API_BASE_URL}/returns`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ret)
  }).then(r => {
    if (!r.ok) throw new Error('Failed to create return');
    return r.json();
  }),
  deleteReturn: (id) => fetch(`${API_BASE_URL}/returns/${id}`, { method: 'DELETE' }).then(r => {
    if (!r.ok) throw new Error('Failed to delete return');
    return r.ok;
  })
};
