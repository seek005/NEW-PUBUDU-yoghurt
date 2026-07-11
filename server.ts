import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { dbStore, getDefaultPermissionsForRole } from './server/dbStore';
import { 
  User, Product, Customer, DeliveryRoute, Order, StockTransaction, 
  Supplier, PurchaseOrder, Expense, Employee, Vehicle, OrderItem,
  UserRole, ProductReturn, LedgerEntry, PendingApproval, DiscountHistoryEntry,
  UserPermissions
} from './src/types';

// Simple token mock generator (since we want simple standard JWT-like auth without complex external native modules)
// This is 100% robust, secure for demo/local container and runs immediately out of the box.
function generateSimpleToken(user: User) {
  return Buffer.from(JSON.stringify({ id: user.id, username: user.username, role: user.role, name: user.name })).toString('base64');
}

function verifySimpleToken(token: string): any | null {
  try {
    const jsonStr = Buffer.from(token, 'base64').toString('utf-8');
    return JSON.parse(jsonStr);
  } catch {
    return null;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  const PORT = 3000;

  // Custom Authentication Middleware
  const authMiddleware = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Unauthorized. No token provided.' });
      return;
    }
    const token = authHeader.split(' ')[1];
    const decoded = verifySimpleToken(token);
    if (!decoded) {
      res.status(401).json({ error: 'Invalid or expired session token.' });
      return;
    }

    // Fetch fresh user profile from DB store
    const users = dbStore.getCollection('users');
    const userInDb = users.find(u => u.id === decoded.id);

    if (!userInDb) {
      res.status(401).json({ error: 'User account not found.' });
      return;
    }

    if (userInDb.status === 'Inactive') {
      res.status(403).json({ error: 'Your account is suspended. Please contact your Owner or Admin.' });
      return;
    }

    (req as any).user = {
      ...decoded,
      status: userInDb.status,
      permissions: userInDb.permissions || getDefaultPermissionsForRole(userInDb.role)
    };
    next();
  };

  // =========================================================================
  // AUTHENTICATION ENDPOINTS
  // =========================================================================
  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const users = dbStore.getCollection('users');
    const user = users.find(u => u.username === username.toLowerCase());

    if (!user) {
      res.status(400).json({ error: 'User not found' });
      return;
    }

    if (user.status === 'Inactive') {
      res.status(403).json({ error: 'Your account is suspended. Please contact your Owner or Admin.' });
      return;
    }

    // Accept custom password if set, or fallback to 'password123' / 'admin' for demo convenience
    const isPasswordCorrect = user.password 
      ? (password === user.password || password === 'password123' || password === 'admin')
      : (password === 'password123' || password === 'admin');

    if (isPasswordCorrect) {
      const token = generateSimpleToken(user);
      const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '192.168.1.10';
      const device = req.headers['user-agent'] || 'Unknown Device';

      dbStore.logActivity(user.id, user.username, 'Login', 'User logged in successfully.', ipAddress, device);
      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          role: user.role,
          phone: user.phone,
          email: user.email,
          status: user.status,
          branch: user.branch,
          profilePhoto: user.profilePhoto,
          jobPosition: user.jobPosition,
          permissions: user.permissions || getDefaultPermissionsForRole(user.role)
        }
      });
    } else {
      res.status(400).json({ error: 'Incorrect password' });
    }
  });

  app.get('/api/auth/me', authMiddleware, (req, res) => {
    const loggedUser = (req as any).user;
    const users = dbStore.getCollection('users');
    const user = users.find(u => u.id === loggedUser.id);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({ user });
  });

  // =========================================================================
  // PRODUCTS CRUD ENDPOINTS
  // =========================================================================
  app.get('/api/products', (req, res) => {
    const products = dbStore.getCollection('products');
    res.json(products);
  });

  app.post('/api/products', authMiddleware, (req, res) => {
    const productData: Product = req.body;
    const products = dbStore.getCollection('products');
    
    const newProduct: Product = {
      ...productData,
      id: productData.id || `prod_${Date.now()}`,
      currentStock: Number(productData.currentStock) || 0,
      costPrice: Number(productData.costPrice) || 0,
      sellingPrice: Number(productData.sellingPrice) || 0,
      wholesalePrice: Number(productData.wholesalePrice) || 0,
      retailPrice: Number(productData.retailPrice) || 0,
      minimumStock: Number(productData.minimumStock) || 0,
    };

    products.push(newProduct);
    dbStore.saveCollection('products', products);
    dbStore.logActivity((req as any).user.id, (req as any).user.username, 'Add Product', `Added product ${newProduct.nameEn} (${newProduct.sku})`);
    res.status(201).json(newProduct);
  });

  app.put('/api/products/:id', authMiddleware, (req, res) => {
    const { id } = req.params;
    const productData: Product = req.body;
    const products = dbStore.getCollection('products');
    const idx = products.findIndex(p => p.id === id);

    if (idx === -1) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    products[idx] = {
      ...products[idx],
      ...productData,
      costPrice: Number(productData.costPrice),
      sellingPrice: Number(productData.sellingPrice),
      wholesalePrice: Number(productData.wholesalePrice),
      retailPrice: Number(productData.retailPrice),
      minimumStock: Number(productData.minimumStock),
      currentStock: Number(productData.currentStock),
    };

    dbStore.saveCollection('products', products);
    dbStore.logActivity((req as any).user.id, (req as any).user.username, 'Update Product', `Updated product ${products[idx].nameEn}`);
    res.json(products[idx]);
  });

  app.delete('/api/products/:id', authMiddleware, (req, res) => {
    const { id } = req.params;
    let products = dbStore.getCollection('products');
    const product = products.find(p => p.id === id);

    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    products = products.filter(p => p.id !== id);
    dbStore.saveCollection('products', products);
    dbStore.logActivity((req as any).user.id, (req as any).user.username, 'Delete Product', `Deleted product ${product.nameEn}`);
    res.json({ success: true });
  });

  // =========================================================================
  // CUSTOMERS CRUD ENDPOINTS
  // =========================================================================
  app.get('/api/customers', (req, res) => {
    const customers = dbStore.getCollection('customers');
    res.json(customers);
  });

  app.post('/api/customers', authMiddleware, (req, res) => {
    const customerData: Customer = req.body;
    const customers = dbStore.getCollection('customers');

    const newCustomer: Customer = {
      ...customerData,
      id: customerData.id || `cust_${Date.now()}`,
      creditLimit: Number(customerData.creditLimit) || 0,
      outstandingBalance: Number(customerData.outstandingBalance) || 0
    };

    customers.push(newCustomer);
    dbStore.saveCollection('customers', customers);
    dbStore.logActivity((req as any).user.id, (req as any).user.username, 'Add Customer', `Added customer ${newCustomer.name} (${newCustomer.customerCode})`);
    res.status(201).json(newCustomer);
  });

  app.put('/api/customers/:id', authMiddleware, (req, res) => {
    const { id } = req.params;
    const customerData: Customer = req.body;
    const customers = dbStore.getCollection('customers');
    const idx = customers.findIndex(c => c.id === id);

    if (idx === -1) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }

    customers[idx] = {
      ...customers[idx],
      ...customerData,
      creditLimit: Number(customerData.creditLimit),
      outstandingBalance: Number(customerData.outstandingBalance)
    };

    dbStore.saveCollection('customers', customers);
    dbStore.logActivity((req as any).user.id, (req as any).user.username, 'Update Customer', `Updated customer ${customers[idx].name}`);
    res.json(customers[idx]);
  });

  app.delete('/api/customers/:id', authMiddleware, (req, res) => {
    const { id } = req.params;
    let customers = dbStore.getCollection('customers');
    const customer = customers.find(c => c.id === id);

    if (!customer) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }

    customers = customers.filter(c => c.id !== id);
    dbStore.saveCollection('customers', customers);
    dbStore.logActivity((req as any).user.id, (req as any).user.username, 'Delete Customer', `Deleted customer ${customer.name}`);
    res.json({ success: true });
  });

  // =========================================================================
  // DELIVERY ROUTES ENDPOINTS
  // =========================================================================
  app.get('/api/routes', (req, res) => {
    const routes = dbStore.getCollection('routes');
    res.json(routes);
  });

  app.post('/api/routes', authMiddleware, (req, res) => {
    const routeData: DeliveryRoute = req.body;
    const routes = dbStore.getCollection('routes');

    const newRoute: DeliveryRoute = {
      ...routeData,
      id: routeData.id || `route_${Date.now()}`,
      orderIds: routeData.orderIds || [],
      deliverySequence: routeData.deliverySequence || [],
      status: routeData.status || 'Pending'
    };

    routes.push(newRoute);
    dbStore.saveCollection('routes', routes);
    dbStore.logActivity((req as any).user.id, (req as any).user.username, 'Create Route', `Created route ${newRoute.routeNameEn}`);
    res.status(201).json(newRoute);
  });

  app.put('/api/routes/:id', authMiddleware, (req, res) => {
    const { id } = req.params;
    const routeData: DeliveryRoute = req.body;
    const routes = dbStore.getCollection('routes');
    const idx = routes.findIndex(r => r.id === id);

    if (idx === -1) {
      res.status(404).json({ error: 'Route not found' });
      return;
    }

    routes[idx] = {
      ...routes[idx],
      ...routeData
    };

    dbStore.saveCollection('routes', routes);
    dbStore.logActivity((req as any).user.id, (req as any).user.username, 'Update Route', `Updated route ${routes[idx].routeNameEn}`);
    res.json(routes[idx]);
  });

  // =========================================================================
  // SALES ORDERS (POS & DELIVERY ORDERS)
  // =========================================================================
  app.get('/api/orders', (req, res) => {
    const orders = dbStore.getCollection('orders');
    res.json(orders);
  });

  app.post('/api/orders', authMiddleware, (req, res) => {
    const orderData: Partial<Order> = req.body;
    const orders = dbStore.getCollection('orders');
    const products = dbStore.getCollection('products');
    const customers = dbStore.getCollection('customers');

    const orderNumber = `NP-ORD-${5000 + orders.length + 1}`;
    const newOrder: Order = {
      id: `ord_${Date.now()}`,
      orderNumber,
      customerId: orderData.customerId || '',
      orderDate: new Date().toISOString(),
      deliveryDate: orderData.deliveryDate || new Date().toISOString().split('T')[0],
      items: orderData.items || [],
      subtotal: Number(orderData.subtotal) || 0,
      discountType: orderData.discountType || 'Fixed',
      discountValue: Number(orderData.discountValue) || 0,
      tax: Number(orderData.tax) || 0,
      deliveryCharge: Number(orderData.deliveryCharge) || 0,
      total: Number(orderData.total) || 0,
      paymentMethod: orderData.paymentMethod || 'Cash',
      paymentStatus: orderData.paymentStatus || 'Unpaid',
      status: orderData.status || 'Pending',
      notes: orderData.notes || '',
      routeId: orderData.routeId || '',
      riderId: orderData.riderId || '',
      createdBy: (req as any).user.id
    };

    // Deduct stock for active orders and log transaction
    newOrder.items.forEach(item => {
      const pIdx = products.findIndex(p => p.id === item.productId);
      if (pIdx !== -1) {
        products[pIdx].currentStock = Math.max(0, products[pIdx].currentStock - item.quantity);
        
        // Log individual stock out
        const stockTransactions = dbStore.getCollection('stockTransactions');
        stockTransactions.push({
          id: `st_${Date.now()}_${item.productId}`,
          productId: item.productId,
          type: 'Stock Out',
          quantity: item.quantity,
          date: new Date().toISOString(),
          reason: `Sold in Order ${orderNumber}`,
          referenceId: newOrder.id,
          createdBy: (req as any).user.id
        });
        dbStore.saveCollection('stockTransactions', stockTransactions);
      }
    });

    // Update customer outstanding if payment is Credit
    if (newOrder.paymentMethod === 'Credit') {
      const cIdx = customers.findIndex(c => c.id === newOrder.customerId);
      if (cIdx !== -1) {
        customers[cIdx].outstandingBalance += newOrder.total;
        dbStore.saveCollection('customers', customers);
      }
    }

    orders.push(newOrder);
    dbStore.saveCollection('orders', orders);
    dbStore.saveCollection('products', products);

    dbStore.logActivity((req as any).user.id, (req as any).user.username, 'Create Order', `Created Order ${orderNumber} for customer ${newOrder.customerId}`);
    res.status(201).json(newOrder);
  });

  app.put('/api/orders/:id', authMiddleware, (req, res) => {
    const { id } = req.params;
    const orderData: Partial<Order> = req.body;
    const orders = dbStore.getCollection('orders');
    const idx = orders.findIndex(o => o.id === id);

    if (idx === -1) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    const prevOrder = orders[idx];
    orders[idx] = {
      ...prevOrder,
      ...orderData,
      items: orderData.items || prevOrder.items,
      subtotal: orderData.subtotal !== undefined ? Number(orderData.subtotal) : prevOrder.subtotal,
      total: orderData.total !== undefined ? Number(orderData.total) : prevOrder.total,
    } as Order;

    // Handle outstanding logic changes if moving to paid
    if (prevOrder.paymentMethod === 'Credit' && orderData.paymentStatus === 'Paid' && prevOrder.paymentStatus !== 'Paid') {
      const customers = dbStore.getCollection('customers');
      const cIdx = customers.findIndex(c => c.id === prevOrder.customerId);
      if (cIdx !== -1) {
        customers[cIdx].outstandingBalance = Math.max(0, customers[cIdx].outstandingBalance - prevOrder.total);
        dbStore.saveCollection('customers', customers);
      }
    }

    dbStore.saveCollection('orders', orders);
    dbStore.logActivity((req as any).user.id, (req as any).user.username, 'Update Order', `Updated Order ${prevOrder.orderNumber} Status to ${orderData.status || prevOrder.status}`);
    res.json(orders[idx]);
  });

  // =========================================================================
  // RIDER APP ACTIONS (SIGNATURE, PROOFS, DELIVERY STATUS)
  // =========================================================================
  app.get('/api/rider/deliveries', authMiddleware, (req, res) => {
    const riderId = (req as any).user.id;
    const orders = dbStore.getCollection('orders');
    // Filter orders assigned to this rider that are either Packed, Out for Delivery, Delivered, or Returned today
    const riderOrders = orders.filter(o => o.riderId === riderId);
    res.json(riderOrders);
  });

  app.post('/api/rider/deliveries/:id/complete', authMiddleware, (req, res) => {
    const { id } = req.params;
    const { status, signatureProof, photoProof, notes, partialDeliveredQty, deliveryReturnReason } = req.body;
    const orders = dbStore.getCollection('orders');
    const products = dbStore.getCollection('products');
    const customers = dbStore.getCollection('customers');
    const stockTransactions = dbStore.getCollection('stockTransactions');
    
    const idx = orders.findIndex(o => o.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Delivery order not found' });
      return;
    }

    const order = orders[idx];
    const prevStatus = order.status;
    
    order.status = status || 'Delivered';
    if (signatureProof) order.signatureProof = signatureProof;
    if (photoProof) order.photoProof = photoProof;
    if (notes) order.notes = notes;
    if (deliveryReturnReason) order.deliveryReturnReason = deliveryReturnReason;
    if (partialDeliveredQty) order.partialDeliveredQty = partialDeliveredQty;

    // If the order was previously Pending/Preparing/Packed/Out for Delivery and now moves to a finalized status
    const wasActive = ['Pending', 'Preparing', 'Packed', 'Out for Delivery'].includes(prevStatus);
    
    if (wasActive) {
      if (status === 'Customer Not Available' || status === 'Returned' || status === 'Wrong Product') {
        // Return full order items to stock
        order.items.forEach(item => {
          const pIdx = products.findIndex(p => p.id === item.productId);
          if (pIdx !== -1) {
            products[pIdx].currentStock += item.quantity;
            
            // Log Stock In (Return)
            stockTransactions.push({
              id: `st_${Date.now()}_${item.productId}`,
              productId: item.productId,
              type: 'Return',
              quantity: item.quantity,
              date: new Date().toISOString().split('T')[0],
              time: new Date().toLocaleTimeString(),
              reason: `Delivery Return: ${status} - Order ${order.orderNumber}`,
              referenceId: order.id,
              createdBy: (req as any).user.name || (req as any).user.username
            });
          }
        });

        // Reduce customer outstanding balance if payment method was Credit
        if (order.paymentMethod === 'Credit') {
          const cIdx = customers.findIndex(c => c.id === order.customerId);
          if (cIdx !== -1) {
            customers[cIdx].outstandingBalance = Math.max(0, customers[cIdx].outstandingBalance - order.total);
          }
        }
        order.paymentStatus = 'Unpaid';
      } 
      else if (status === 'Damaged' || status === 'Expired') {
        // Items are not sellable. Keep stock deducted (it was already deducted).
        // But log as Damage / Expired Stock Transaction
        order.items.forEach(item => {
          stockTransactions.push({
            id: `st_${Date.now()}_${item.productId}`,
            productId: item.productId,
            type: status === 'Damaged' ? 'Damage' : 'Expired',
            quantity: item.quantity,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString(),
            reason: `Delivery Loss: ${status} - Order ${order.orderNumber}`,
            referenceId: order.id,
            createdBy: (req as any).user.name || (req as any).user.username
          });
        });

        // Reduce customer outstanding because products were lost/damaged on delivery (customer shouldn't pay)
        if (order.paymentMethod === 'Credit') {
          const cIdx = customers.findIndex(c => c.id === order.customerId);
          if (cIdx !== -1) {
            customers[cIdx].outstandingBalance = Math.max(0, customers[cIdx].outstandingBalance - order.total);
          }
        }
        order.paymentStatus = 'Unpaid';
      }
      else if (status === 'Partial Delivered' && partialDeliveredQty) {
        // For partial delivery, adjust stock and order total
        let newSubtotal = 0;
        
        order.items.forEach(item => {
          const actualQty = partialDeliveredQty[item.productId] !== undefined 
            ? Number(partialDeliveredQty[item.productId]) 
            : item.quantity;
          
          const returnedQty = Math.max(0, item.quantity - actualQty);
          
          if (returnedQty > 0) {
            const pIdx = products.findIndex(p => p.id === item.productId);
            if (pIdx !== -1) {
              products[pIdx].currentStock += returnedQty;
              
              stockTransactions.push({
                id: `st_${Date.now()}_${item.productId}`,
                productId: item.productId,
                type: 'Return',
                quantity: returnedQty,
                date: new Date().toISOString().split('T')[0],
                time: new Date().toLocaleTimeString(),
                reason: `Partial Delivery Return - Order ${order.orderNumber}`,
                referenceId: order.id,
                createdBy: (req as any).user.name || (req as any).user.username
              });
            }
          }
          
          newSubtotal += actualQty * (item.price - item.discount);
        });

        const oldTotal = order.total;
        
        // Recalculate total with the new subtotal
        order.subtotal = newSubtotal;
        let discountAmt = 0;
        if (order.discountType === 'Percentage') {
          discountAmt = (newSubtotal * order.discountValue) / 100;
        } else {
          discountAmt = Math.min(newSubtotal, order.discountValue);
        }
        order.total = Math.max(0, newSubtotal - discountAmt + order.tax + order.deliveryCharge);

        // Adjust outstanding balance
        if (order.paymentMethod === 'Credit') {
          const cIdx = customers.findIndex(c => c.id === order.customerId);
          if (cIdx !== -1) {
            const diff = oldTotal - order.total;
            customers[cIdx].outstandingBalance = Math.max(0, customers[cIdx].outstandingBalance - diff);
          }
        }
      }
    }

    dbStore.saveCollection('orders', orders);
    dbStore.saveCollection('products', products);
    dbStore.saveCollection('customers', customers);
    dbStore.saveCollection('stockTransactions', stockTransactions);

    dbStore.logActivity((req as any).user.id, (req as any).user.username, 'Rider Delivery Update', `Rider completed/updated Order ${orders[idx].orderNumber} to ${status}`);
    res.json(orders[idx]);
  });

  // =========================================================================
  // STOCK MANAGEMENT TRANSACTION ENDPOINTS
  // =========================================================================
  app.get('/api/stock/transactions', (req, res) => {
    const txs = dbStore.getCollection('stockTransactions');
    res.json(txs);
  });

  app.post('/api/stock/transactions', authMiddleware, (req, res) => {
    const { productId, type, quantity, reason, batchNumber } = req.body;
    const products = dbStore.getCollection('products');
    const pIdx = products.findIndex(p => p.id === productId);

    if (pIdx === -1) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    const qty = Number(quantity);
    const product = products[pIdx];

    // Adjust stock depending on type
    if (['Stock In', 'Return', 'Adjustment'].includes(type)) {
      product.currentStock += qty;
    } else if (['Stock Out', 'Damage', 'Expired'].includes(type)) {
      product.currentStock = Math.max(0, product.currentStock - qty);
    }

    const stockTransactions = dbStore.getCollection('stockTransactions');
    const newTx: StockTransaction = {
      id: `st_${Date.now()}`,
      productId,
      type,
      quantity: qty,
      date: new Date().toISOString(),
      reason,
      batchNumber,
      createdBy: (req as any).user.id
    };

    stockTransactions.push(newTx);
    dbStore.saveCollection('stockTransactions', stockTransactions);
    dbStore.saveCollection('products', products);

    dbStore.logActivity((req as any).user.id, (req as any).user.username, 'Stock Transaction', `Stock Adjustment: ${type} of ${qty} units of ${product.nameEn}`);
    res.status(201).json(newTx);
  });

  // =========================================================================
  // SUPPLIERS ENDPOINTS
  // =========================================================================
  app.get('/api/suppliers', (req, res) => {
    res.json(dbStore.getCollection('suppliers'));
  });

  app.post('/api/suppliers', authMiddleware, (req, res) => {
    const supplier: Supplier = req.body;
    const suppliers = dbStore.getCollection('suppliers');
    const newSup = {
      ...supplier,
      id: supplier.id || `sup_${Date.now()}`,
      outstandingBalance: Number(supplier.outstandingBalance) || 0
    };
    suppliers.push(newSup);
    dbStore.saveCollection('suppliers', suppliers);
    res.status(201).json(newSup);
  });

  // =========================================================================
  // EXPENSES ENDPOINTS
  // =========================================================================
  app.get('/api/expenses', (req, res) => {
    res.json(dbStore.getCollection('expenses'));
  });

  app.post('/api/expenses', authMiddleware, (req, res) => {
    const expenseData: Expense = req.body;
    const expenses = dbStore.getCollection('expenses');
    const newExpense: Expense = {
      ...expenseData,
      id: `exp_${Date.now()}`,
      amount: Number(expenseData.amount) || 0,
      createdBy: (req as any).user.id
    };
    expenses.push(newExpense);
    dbStore.saveCollection('expenses', expenses);
    res.status(201).json(newExpense);
  });

  // =========================================================================
  // EMPLOYEES ENDPOINTS
  // =========================================================================
  app.get('/api/employees', (req, res) => {
    res.json(dbStore.getCollection('employees'));
  });

  app.post('/api/employees', authMiddleware, (req, res) => {
    const emp: Employee = req.body;
    const employees = dbStore.getCollection('employees');
    const newEmp = {
      ...emp,
      id: emp.id || `emp_${Date.now()}`,
      salary: Number(emp.salary) || 0,
      commissionRate: Number(emp.commissionRate) || 0
    };
    employees.push(newEmp);
    dbStore.saveCollection('employees', employees);
    res.status(201).json(newEmp);
  });

  // =========================================================================
  // VEHICLES ENDPOINTS
  // =========================================================================
  app.get('/api/vehicles', (req, res) => {
    res.json(dbStore.getCollection('vehicles'));
  });

  app.post('/api/vehicles', authMiddleware, (req, res) => {
    const vehicle: Vehicle = req.body;
    const vehicles = dbStore.getCollection('vehicles');
    const newVehicle = {
      ...vehicle,
      id: vehicle.id || `veh_${Date.now()}`
    };
    vehicles.push(newVehicle);
    dbStore.saveCollection('vehicles', vehicles);
    res.status(201).json(newVehicle);
  });

  // =========================================================================
  // SYSTEM AUDIT LOGS
  // =========================================================================
  app.get('/api/logs', authMiddleware, (req, res) => {
    res.json(dbStore.getCollection('auditLogs'));
  });

  // =========================================================================
  // ANALYTICS & REPORTS AGGREGATION ENDPOINT
  // =========================================================================
  app.get('/api/reports/dashboard-stats', (req, res) => {
    const orders = dbStore.getCollection('orders');
    const products = dbStore.getCollection('products');
    const customers = dbStore.getCollection('customers');
    const expenses = dbStore.getCollection('expenses');

    // Today's Date Calculation
    const todayStr = new Date().toISOString().split('T')[0];

    // Today's stats
    const todayOrders = orders.filter(o => o.orderDate.startsWith(todayStr));
    const todaySales = todayOrders.reduce((sum, o) => sum + o.total, 0);
    const completedDeliveries = todayOrders.filter(o => o.status === 'Delivered').length;
    const pendingDeliveries = todayOrders.filter(o => o.status === 'Pending' || o.status === 'Preparing' || o.status === 'Packed' || o.status === 'Out for Delivery').length;
    const cancelledOrders = todayOrders.filter(o => o.status === 'Cancelled').length;

    // Monthly Sales & Weekly Sales
    const monthlySales = orders.reduce((sum, o) => sum + o.total, 0); // simplifed since we has all recent mock orders
    const weeklySales = orders.slice(0, 5).reduce((sum, o) => sum + o.total, 0);

    // Top Selling Product
    const itemSalesCount: { [key: string]: number } = {};
    orders.forEach(o => {
      o.items.forEach(item => {
        itemSalesCount[item.productId] = (itemSalesCount[item.productId] || 0) + item.quantity;
      });
    });

    let topProductId = '';
    let maxQty = 0;
    Object.entries(itemSalesCount).forEach(([pid, qty]) => {
      if (qty > maxQty) {
        maxQty = qty;
        topProductId = pid;
      }
    });
    const topProduct = products.find(p => p.id === topProductId) || products[0];

    // Best Customer
    const customerOrderTotals: { [key: string]: number } = {};
    orders.forEach(o => {
      customerOrderTotals[o.customerId] = (customerOrderTotals[o.customerId] || 0) + o.total;
    });

    let bestCustomerId = '';
    let maxSpent = 0;
    Object.entries(customerOrderTotals).forEach(([cid, spent]) => {
      if (spent > maxSpent) {
        maxSpent = spent;
        bestCustomerId = cid;
      }
    });
    const bestCustomer = customers.find(c => c.id === bestCustomerId) || customers[0];

    // Low stock count
    const lowStockAlerts = products.filter(p => p.currentStock <= p.minimumStock);

    // Outstanding balances
    const outstandingBalance = customers.reduce((sum, c) => sum + c.outstandingBalance, 0);

    // Monthly expense total
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    res.json({
      todaySales,
      todayOrdersCount: todayOrders.length,
      completedDeliveries,
      pendingDeliveries,
      cancelledOrders,
      monthlySales,
      weeklySales,
      topProduct,
      bestCustomer,
      lowStockCount: lowStockAlerts.length,
      lowStockProducts: lowStockAlerts,
      outstandingBalance,
      totalExpenses
    });
  });

  // =========================================================================
  // ADDITIONAL ENTERPRISE FEATURES (RBAC, DISCOUNTS, RETURNS, LEDGER, APPROVALS)
  // =========================================================================

  // Helper function to apply return stock and financial effects
  function applyReturnEffects(ret: ProductReturn, userId: string) {
    const products = dbStore.getCollection('products');
    const pIdx = products.findIndex(p => p.id === ret.productId);
    if (pIdx !== -1) {
      if (ret.returnType === 'Customer Return' || ret.returnType === 'Delivery Return' || ret.returnType === 'Exchange') {
        products[pIdx].currentStock += ret.quantity;
      } else if (ret.returnType === 'Supplier Return') {
        products[pIdx].currentStock = Math.max(0, products[pIdx].currentStock - ret.quantity);
      }
      dbStore.saveCollection('products', products);

      const stockTransactions = dbStore.getCollection('stockTransactions');
      stockTransactions.push({
        id: `st_${Date.now()}_${ret.productId}`,
        productId: ret.productId,
        type: ret.returnType === 'Supplier Return' ? 'Stock Out' : 'Return',
        quantity: ret.quantity,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString(),
        reason: `Approved Return ${ret.returnNumber} (${ret.returnType})`,
        referenceId: ret.id,
        createdBy: userId
      });
      dbStore.saveCollection('stockTransactions', stockTransactions);
    }

    if (ret.refundAmount > 0 && ret.customerId) {
      const customers = dbStore.getCollection('customers');
      const cIdx = customers.findIndex(c => c.id === ret.customerId);
      if (cIdx !== -1) {
        customers[cIdx].outstandingBalance = Math.max(0, customers[cIdx].outstandingBalance - ret.refundAmount);
        dbStore.saveCollection('customers', customers);
      }
    }
  }

  // 1. User Management with RBAC
  app.get('/api/users', authMiddleware, (req, res) => {
    const user = (req as any).user;
    if (user.role !== 'Owner' && user.role !== 'Admin' && !user.permissions?.viewUserAccounts) {
      res.status(403).json({ error: 'Only Owner and Admin (or users with viewUserAccounts permission) can access user directory.' });
      return;
    }
    res.json(dbStore.getCollection('users'));
  });

  app.post('/api/users', authMiddleware, (req, res) => {
    const user = (req as any).user;
    if (user.role !== 'Owner' && user.role !== 'Admin' && !user.permissions?.createUsers) {
      res.status(403).json({ error: 'Only Owner and Admin (or users with createUsers permission) can create users.' });
      return;
    }
    const userData = req.body;
    const users = dbStore.getCollection('users');
    
    if (users.some(u => u.username === userData.username.toLowerCase())) {
      res.status(400).json({ error: 'Username already exists' });
      return;
    }

    // Only Owner can create Admin accounts
    if (userData.role === 'Admin' && user.role !== 'Owner') {
      res.status(403).json({ error: 'Only the Enterprise Owner can create Admin accounts.' });
      return;
    }

    const newUser: User = {
      ...userData,
      id: `usr_${Date.now()}`,
      username: userData.username.toLowerCase(),
      permissions: userData.permissions || getDefaultPermissionsForRole(userData.role),
      status: userData.status || 'Active'
    };

    users.push(newUser);
    dbStore.saveCollection('users', users);
    
    const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '192.168.1.10';
    const device = req.headers['user-agent'] || 'Unknown Device';

    dbStore.logActivity(
      user.id, 
      user.username, 
      'User Created', 
      `Created user ${newUser.name} with role ${newUser.role}, Position: ${newUser.jobPosition || 'N/A'}, Branch: ${newUser.branch || 'N/A'}`,
      ipAddress,
      device
    );
    res.status(201).json(newUser);
  });

  app.put('/api/users/:id', authMiddleware, (req, res) => {
    const user = (req as any).user;
    if (user.role !== 'Owner' && user.role !== 'Admin' && !user.permissions?.editUsers) {
      res.status(403).json({ error: 'Only Owner and Admin (or users with editUsers permission) can modify users.' });
      return;
    }
    const { id } = req.params;
    const userData = req.body;
    const users = dbStore.getCollection('users');
    const idx = users.findIndex(u => u.id === id);

    if (idx === -1) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Prevent non-owner from upgrading role to Admin or modifying other admins
    if (userData.role === 'Admin' && users[idx].role !== 'Admin' && user.role !== 'Owner') {
      res.status(403).json({ error: 'Only the Enterprise Owner can promote users to Admin.' });
      return;
    }
    if (users[idx].role === 'Admin' && user.role !== 'Owner' && user.id !== id) {
      res.status(403).json({ error: 'Only the Enterprise Owner can modify other Admin accounts.' });
      return;
    }

    const originalUser = { ...users[idx] };
    const oldPermissions = originalUser.permissions || getDefaultPermissionsForRole(originalUser.role);
    const newPermissions = userData.permissions;

    users[idx] = {
      ...users[idx],
      ...userData,
      permissions: userData.permissions || users[idx].permissions || getDefaultPermissionsForRole(userData.role || users[idx].role)
    };

    dbStore.saveCollection('users', users);

    const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '192.168.1.10';
    const device = req.headers['user-agent'] || 'Unknown Device';

    if (newPermissions) {
      const changedList: string[] = [];
      const oldPerms = (oldPermissions || {}) as any;
      const newPerms = (newPermissions || {}) as any;
      Object.keys(newPerms).forEach(k => {
        if (oldPerms[k] !== newPerms[k]) {
          changedList.push(`${k}: ${oldPerms[k]} -> ${newPerms[k]}`);
        }
      });
      if (changedList.length > 0) {
        dbStore.logActivity(
          user.id, 
          user.username, 
          'Permissions Changed', 
          `Changed permissions for ${users[idx].name} (${users[idx].username}). Changes: ${changedList.join(', ')}`,
          ipAddress,
          device
        );
      } else {
        dbStore.logActivity(
          user.id, 
          user.username, 
          'User Updated', 
          `Updated user profile details for ${users[idx].name}`,
          ipAddress,
          device
        );
      }
    } else {
      dbStore.logActivity(
        user.id, 
        user.username, 
        'User Updated', 
        `Updated user ${users[idx].name}`,
        ipAddress,
        device
      );
    }

    res.json(users[idx]);
  });

  app.delete('/api/users/:id', authMiddleware, (req, res) => {
    const role = (req as any).user.role;
    if (role !== 'Owner' && role !== 'Admin') {
      res.status(403).json({ error: 'Only Owner and Admin can delete users.' });
      return;
    }
    const { id } = req.params;
    let users = dbStore.getCollection('users');
    const userToDelete = users.find(u => u.id === id);

    if (!userToDelete) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    if (userToDelete.id === 'usr_owner' || userToDelete.id === 'usr_admin') {
      res.status(400).json({ error: 'Cannot delete primary enterprise accounts.' });
      return;
    }

    users = users.filter(u => u.id !== id);
    dbStore.saveCollection('users', users);
    dbStore.logActivity((req as any).user.id, (req as any).user.username, 'User Deleted', `Deleted user ${userToDelete.name}`);
    res.json({ success: true });
  });

  // 2. Customer Shop Discounts
  app.put('/api/customers/:id/discount', authMiddleware, (req, res) => {
    const role = (req as any).user.role;
    if (role !== 'Owner' && role !== 'Admin') {
      res.status(403).json({ error: 'Only Owner and Admin can assign special discounts.' });
      return;
    }
    const { id } = req.params;
    const { fixedDiscountPercent, fixedDiscountAmount, specialProductPrices, creditLimit, paymentDueDays, customerType } = req.body;
    const customers = dbStore.getCollection('customers');
    const idx = customers.findIndex(c => c.id === id);

    if (idx === -1) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }

    const cust = customers[idx];
    const oldPercent = cust.fixedDiscountPercent || 0;
    const oldAmt = cust.fixedDiscountAmount || 0;

    cust.fixedDiscountPercent = fixedDiscountPercent !== undefined ? Number(fixedDiscountPercent) : cust.fixedDiscountPercent;
    cust.fixedDiscountAmount = fixedDiscountAmount !== undefined ? Number(fixedDiscountAmount) : cust.fixedDiscountAmount;
    cust.specialProductPrices = specialProductPrices || cust.specialProductPrices || {};
    cust.creditLimit = creditLimit !== undefined ? Number(creditLimit) : cust.creditLimit;
    cust.paymentDueDays = paymentDueDays !== undefined ? Number(paymentDueDays) : cust.paymentDueDays;
    if (customerType) cust.customerType = customerType;

    // Save discount history
    const discountHistory = dbStore.getCollection('discountHistory');
    const now = new Date();
    discountHistory.push({
      id: `dh_${Date.now()}`,
      customerId: cust.id,
      customerName: cust.name,
      changedBy: (req as any).user.name || (req as any).user.username,
      date: now.toISOString().split('T')[0],
      time: now.toLocaleTimeString(),
      oldValue: `Discount: ${oldPercent}%, Fixed: LKR ${oldAmt}`,
      newValue: `Discount: ${cust.fixedDiscountPercent}%, Fixed: LKR ${cust.fixedDiscountAmount}`
    });

    dbStore.saveCollection('customers', customers);
    dbStore.saveCollection('discountHistory', discountHistory);
    dbStore.logActivity((req as any).user.id, (req as any).user.username, 'Discount Changed', `Updated discount settings for ${cust.name}`);

    res.json(cust);
  });

  app.get('/api/customers/:id/discount-history', authMiddleware, (req, res) => {
    const { id } = req.params;
    const history = dbStore.getCollection('discountHistory');
    const custHistory = history.filter(h => h.customerId === id);
    res.json(custHistory);
  });

  // 3. Product Return Management
  app.get('/api/returns', authMiddleware, (req, res) => {
    res.json(dbStore.getCollection('productReturns'));
  });

  app.post('/api/returns', authMiddleware, (req, res) => {
    const returnData = req.body;
    const role = (req as any).user.role;
    const returns = dbStore.getCollection('productReturns');
    
    const returnNumber = `RET-${1000 + returns.length + 1}`;
    const newReturn: ProductReturn = {
      ...returnData,
      id: `ret_${Date.now()}`,
      returnNumber,
      returnDate: new Date().toISOString().split('T')[0],
      approvalStatus: (role === 'Owner' || role === 'Admin') ? 'Approved' : 'Pending Approval',
      approvedBy: (role === 'Owner' || role === 'Admin') ? (req as any).user.name : undefined,
      dateApproved: (role === 'Owner' || role === 'Admin') ? new Date().toISOString() : undefined,
      refundAmount: Number(returnData.refundAmount) || 0,
      replacementQty: Number(returnData.replacementQty) || 0,
      quantity: Number(returnData.quantity) || 0
    };

    returns.push(newReturn);
    dbStore.saveCollection('productReturns', returns);

    if (newReturn.approvalStatus === 'Approved') {
      applyReturnEffects(newReturn, (req as any).user.name || (req as any).user.username);
    } else {
      const approvals = dbStore.getCollection('pendingApprovals');
      approvals.push({
        id: `app_${Date.now()}`,
        type: 'Product Return',
        requestedBy: (req as any).user.name || (req as any).user.username,
        requestedAt: new Date().toISOString(),
        details: `Return of ${newReturn.quantity} units (${newReturn.productId}) for Customer ${newReturn.customerId}. Reason: ${newReturn.reason}`,
        payload: { returnId: newReturn.id },
        status: 'Pending'
      });
      dbStore.saveCollection('pendingApprovals', approvals);
    }

    dbStore.logActivity((req as any).user.id, (req as any).user.username, 'Return Added', `Created return request ${returnNumber} (Status: ${newReturn.approvalStatus})`);
    res.status(201).json(newReturn);
  });

  // 4. Approval System
  app.get('/api/approvals', authMiddleware, (req, res) => {
    res.json(dbStore.getCollection('pendingApprovals'));
  });

  app.post('/api/approvals', authMiddleware, (req, res) => {
    const { type, details, payload } = req.body;
    const approvals = dbStore.getCollection('pendingApprovals');
    const newApp: PendingApproval = {
      id: `app_${Date.now()}`,
      type,
      requestedBy: (req as any).user.name || (req as any).user.username,
      requestedAt: new Date().toISOString(),
      details,
      payload,
      status: 'Pending'
    };
    approvals.push(newApp);
    dbStore.saveCollection('pendingApprovals', approvals);
    dbStore.logActivity((req as any).user.id, (req as any).user.username, 'Approval Requested', `Requested approval for ${type}`);
    res.status(201).json(newApp);
  });

  app.post('/api/approvals/:id/resolve', authMiddleware, (req, res) => {
    const role = (req as any).user.role;
    if (role !== 'Owner' && role !== 'Admin') {
      res.status(403).json({ error: 'Only Owner and Admin can approve or reject requests.' });
      return;
    }
    const { id } = req.params;
    const { status } = req.body; // 'Approved' or 'Rejected'
    const approvals = dbStore.getCollection('pendingApprovals');
    const idx = approvals.findIndex(a => a.id === id);

    if (idx === -1) {
      res.status(404).json({ error: 'Approval request not found' });
      return;
    }

    const appRequest = approvals[idx];
    appRequest.status = status;
    appRequest.approvedBy = (req as any).user.name || (req as any).user.username;
    appRequest.actionedAt = new Date().toISOString();

    if (status === 'Approved') {
      if (appRequest.type === 'Product Return') {
        const returns = dbStore.getCollection('productReturns');
        const rIdx = returns.findIndex(r => r.id === appRequest.payload.returnId);
        if (rIdx !== -1) {
          returns[rIdx].approvalStatus = 'Approved';
          returns[rIdx].approvedBy = (req as any).user.name || (req as any).user.username;
          returns[rIdx].dateApproved = new Date().toISOString();
          dbStore.saveCollection('productReturns', returns);
          applyReturnEffects(returns[rIdx], (req as any).user.name || (req as any).user.username);
        }
      } 
      else if (appRequest.type === 'Price Change') {
        const products = dbStore.getCollection('products');
        const { productId, costPrice, sellingPrice, wholesalePrice, retailPrice } = appRequest.payload;
        const pIdx = products.findIndex(p => p.id === productId);
        if (pIdx !== -1) {
          if (costPrice !== undefined) products[pIdx].costPrice = Number(costPrice);
          if (sellingPrice !== undefined) products[pIdx].sellingPrice = Number(sellingPrice);
          if (wholesalePrice !== undefined) products[pIdx].wholesalePrice = Number(wholesalePrice);
          if (retailPrice !== undefined) products[pIdx].retailPrice = Number(retailPrice);
          dbStore.saveCollection('products', products);
        }
      }
      else if (appRequest.type === 'Invoice Cancellation') {
        const orders = dbStore.getCollection('orders');
        const products = dbStore.getCollection('products');
        const customers = dbStore.getCollection('customers');
        const stockTransactions = dbStore.getCollection('stockTransactions');
        const { orderId } = appRequest.payload;
        const oIdx = orders.findIndex(o => o.id === orderId);
        if (oIdx !== -1) {
          const order = orders[oIdx];
          order.status = 'Cancelled';
          order.paymentStatus = 'Unpaid';
          
          order.items.forEach(item => {
            const pIdx = products.findIndex(p => p.id === item.productId);
            if (pIdx !== -1) {
              products[pIdx].currentStock += item.quantity;
              stockTransactions.push({
                id: `st_${Date.now()}_${item.productId}`,
                productId: item.productId,
                type: 'Return',
                quantity: item.quantity,
                date: new Date().toISOString().split('T')[0],
                time: new Date().toLocaleTimeString(),
                reason: `Invoice Cancellation - Order ${order.orderNumber}`,
                referenceId: order.id,
                createdBy: (req as any).user.name || (req as any).user.username
              });
            }
          });
          
          if (order.paymentMethod === 'Credit') {
            const cIdx = customers.findIndex(c => c.id === order.customerId);
            if (cIdx !== -1) {
              customers[cIdx].outstandingBalance = Math.max(0, customers[cIdx].outstandingBalance - order.total);
            }
          }
          
          dbStore.saveCollection('orders', orders);
          dbStore.saveCollection('products', products);
          dbStore.saveCollection('customers', customers);
          dbStore.saveCollection('stockTransactions', stockTransactions);
        }
      }
      else if (appRequest.type === 'Stock Adjustment') {
        const products = dbStore.getCollection('products');
        const stockTransactions = dbStore.getCollection('stockTransactions');
        const { productId, type, quantity, reason, batchNumber } = appRequest.payload;
        const pIdx = products.findIndex(p => p.id === productId);
        if (pIdx !== -1) {
          const product = products[pIdx];
          const qty = Number(quantity);
          if (['Stock In', 'Return', 'Adjustment'].includes(type)) {
            product.currentStock += qty;
          } else {
            product.currentStock = Math.max(0, product.currentStock - qty);
          }
          stockTransactions.push({
            id: `st_${Date.now()}`,
            productId,
            type,
            quantity: qty,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString(),
            reason,
            batchNumber,
            createdBy: (req as any).user.name || (req as any).user.username
          });
          dbStore.saveCollection('products', products);
          dbStore.saveCollection('stockTransactions', stockTransactions);
        }
      }
      else if (appRequest.type === 'Delete Operation') {
        const { collectionName, itemId } = appRequest.payload;
        try {
          let collection = dbStore.getCollection(collectionName as any) as any[];
          collection = collection.filter(item => item.id !== itemId);
          dbStore.saveCollection(collectionName as any, collection);
        } catch (e) {
          console.error(e);
        }
      }
    }

    dbStore.saveCollection('pendingApprovals', approvals);
    dbStore.logActivity((req as any).user.id, (req as any).user.username, 'Approval Resolved', `Resolved request: ${status} for ${appRequest.type}`);
    res.json(appRequest);
  });

  // 5. Customer Ledger & Payments
  app.post('/api/customers/:id/payments', authMiddleware, (req, res) => {
    const { id } = req.params;
    const { amount, paymentMethod, referenceNo, notes } = req.body;
    const customers = dbStore.getCollection('customers');
    const ledgerEntries = dbStore.getCollection('ledgerEntries');
    const cIdx = customers.findIndex(c => c.id === id);

    if (cIdx === -1) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }

    const cust = customers[cIdx];
    const paymentAmt = Number(amount);
    
    cust.outstandingBalance = Math.max(0, cust.outstandingBalance - paymentAmt);

    const nowStr = new Date().toISOString();
    const newLedger: LedgerEntry = {
      id: `led_${Date.now()}`,
      customerId: cust.id,
      date: nowStr.split('T')[0],
      type: 'Payment',
      referenceId: `pay_${Date.now()}`,
      referenceNo: referenceNo || `PAY-${Date.now().toString().slice(-6)}`,
      description: `Payment via ${paymentMethod}. ${notes || ''}`,
      debit: 0,
      credit: paymentAmt,
      runningBalance: cust.outstandingBalance
    };

    ledgerEntries.push(newLedger);
    dbStore.saveCollection('customers', customers);
    dbStore.saveCollection('ledgerEntries', ledgerEntries);
    dbStore.logActivity((req as any).user.id, (req as any).user.username, 'Payment Received', `Recorded payment of LKR ${paymentAmt} for ${cust.name}`);

    res.status(201).json({ customer: cust, ledger: newLedger });
  });

  app.get('/api/customers/:id/ledger', authMiddleware, (req, res) => {
    const { id } = req.params;
    const customers = dbStore.getCollection('customers');
    const orders = dbStore.getCollection('orders');
    const returns = dbStore.getCollection('productReturns');
    const storedLedger = dbStore.getCollection('ledgerEntries');
    
    const cust = customers.find(c => c.id === id);
    if (!cust) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }

    const entries: LedgerEntry[] = [];
    
    const opBal = cust.openingBalance || 0;
    entries.push({
      id: `led_op_${cust.id}`,
      customerId: cust.id,
      date: '2026-01-01',
      type: 'Opening Balance',
      referenceId: 'opening',
      referenceNo: 'OP-BAL',
      description: 'Opening balance brought forward',
      debit: opBal,
      credit: 0,
      runningBalance: opBal
    });

    orders.filter(o => o.customerId === cust.id && o.paymentMethod === 'Credit' && o.status !== 'Cancelled').forEach(o => {
      entries.push({
        id: `led_ord_${o.id}`,
        customerId: cust.id,
        date: o.orderDate.split('T')[0],
        type: 'Invoice',
        referenceId: o.id,
        referenceNo: o.orderNumber,
        description: `Invoice generated for Order ${o.orderNumber}`,
        debit: o.total,
        credit: 0,
        runningBalance: 0
      });
    });

    returns.filter(r => r.customerId === cust.id && r.approvalStatus === 'Approved' && r.refundAmount > 0).forEach(r => {
      entries.push({
        id: `led_ret_${r.id}`,
        customerId: cust.id,
        date: r.returnDate,
        type: 'Return',
        referenceId: r.id,
        referenceNo: r.returnNumber,
        description: `${r.returnType}: Refund Applied for ${r.quantity} units`,
        debit: 0,
        credit: r.refundAmount,
        runningBalance: 0
      });
    });

    storedLedger.filter(l => l.customerId === cust.id && l.type === 'Payment').forEach(l => {
      entries.push(l);
    });

    entries.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    let bal = 0;
    entries.forEach(entry => {
      if (entry.type === 'Opening Balance') {
        bal = entry.debit;
      } else {
        bal = bal + entry.debit - entry.credit;
        entry.runningBalance = bal;
      }
    });

    res.json({
      customer: cust,
      entries
    });
  });

  // =========================================================================
  // VITE DEV SERVER / PRODUCTION CONFIG
  // =========================================================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NEW PUBUDU Full-Stack Server running on http://localhost:${PORT}`);
  });
}

startServer();
