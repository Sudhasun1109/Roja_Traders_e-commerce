const fs = require('fs');
const path = require('path');

const collection = {
  info: {
    _postman_id: 'roja-traders-ecommerce-api-collection',
    name: 'Roja Traders E-Commerce API Suite',
    description: 'Complete API Collection for Roja Traders WhatsApp E-Commerce Platform. Includes Customer Storefront, Authentication, Products, Digital Invoices, Admin Console, Stock Requests (Notify Me), and Feedbacks.',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
  },
  variable: [
    { key: 'baseUrl', value: 'https://whatsapp-ecommerce-backend-y08o.onrender.com', type: 'string' },
    { key: 'adminToken', value: '', type: 'string' },
    { key: 'customerToken', value: '', type: 'string' }
  ],
  item: [
    {
      name: '01. System & Public Endpoints',
      item: [
        {
          name: 'Health Check',
          request: {
            method: 'GET',
            header: [],
            url: { raw: '{{baseUrl}}/api/health', host: ['{{baseUrl}}'], path: ['api', 'health'] },
            description: 'Verify server status and environment health'
          }
        },
        {
          name: 'Visitor Heartbeat Pulse',
          request: {
            method: 'POST',
            header: [{ key: 'Content-Type', value: 'application/json' }],
            url: { raw: '{{baseUrl}}/api/activity/heartbeat', host: ['{{baseUrl}}'], path: ['api', 'activity', 'heartbeat'] },
            description: 'Track online active storefront visitors'
          }
        },
        {
          name: 'Get Website Settings (Public)',
          request: {
            method: 'GET',
            header: [],
            url: { raw: '{{baseUrl}}/api/settings', host: ['{{baseUrl}}'], path: ['api', 'settings'] },
            description: 'Fetch website name, contact, WhatsApp number, and addresses'
          }
        },
        {
          name: 'Get Public Offer Posters / Banners',
          request: {
            method: 'GET',
            header: [],
            url: { raw: '{{baseUrl}}/api/banners', host: ['{{baseUrl}}'], path: ['api', 'banners'] },
            description: 'Fetch active promotional offer posters'
          }
        },
        {
          name: 'Get Digital Invoice by Number',
          request: {
            method: 'GET',
            header: [],
            url: {
              raw: '{{baseUrl}}/api/invoices/:invoiceNumber',
              host: ['{{baseUrl}}'],
              path: ['api', 'invoices', ':invoiceNumber'],
              variable: [{ key: 'invoiceNumber', value: 'INV-202611-0001' }]
            },
            description: 'Public bill / invoice lookup for customers'
          }
        },
        {
          name: 'Get Visual SVG Invoice Bill Image',
          request: {
            method: 'GET',
            header: [],
            url: {
              raw: '{{baseUrl}}/api/invoices/:invoiceNumber/image',
              host: ['{{baseUrl}}'],
              path: ['api', 'invoices', ':invoiceNumber', 'image'],
              variable: [{ key: 'invoiceNumber', value: 'INV-202611-0001' }]
            },
            description: 'Returns downloadable vector bill image with QR code'
          }
        },
        {
          name: 'Direct APK App Download',
          request: {
            method: 'GET',
            header: [],
            url: { raw: '{{baseUrl}}/download/app', host: ['{{baseUrl}}'], path: ['download', 'app'] },
            description: 'Direct download of RojaTraders.apk package'
          }
        }
      ]
    },
    {
      name: '02. Authentication & Profile',
      item: [
        {
          name: 'Customer Registration',
          event: [
            {
              listen: 'test',
              script: {
                exec: [
                  'var jsonData = pm.response.json();',
                  'if (jsonData.data && jsonData.data.token) {',
                  '    pm.collectionVariables.set("customerToken", jsonData.data.token);',
                  '}'
                ],
                type: 'text/javascript'
              }
            }
          ],
          request: {
            method: 'POST',
            header: [{ key: 'Content-Type', value: 'application/json' }],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  name: 'Kavitha S',
                  mobile_number: '9842199999',
                  password: 'password123',
                  address: '12, Gandhi Nagar, Avinashi'
                },
                null,
                2
              )
            },
            url: { raw: '{{baseUrl}}/api/auth/register', host: ['{{baseUrl}}'], path: ['api', 'auth', 'register'] },
            description: 'Register a new customer account'
          }
        },
        {
          name: 'Customer & Admin Unified Login',
          event: [
            {
              listen: 'test',
              script: {
                exec: [
                  'var jsonData = pm.response.json();',
                  'if (jsonData.data && jsonData.data.token) {',
                  '    if (jsonData.data.user && jsonData.data.user.role === "admin") {',
                  '        pm.collectionVariables.set("adminToken", jsonData.data.token);',
                  '    } else {',
                  '        pm.collectionVariables.set("customerToken", jsonData.data.token);',
                  '    }',
                  '}'
                ],
                type: 'text/javascript'
              }
            }
          ],
          request: {
            method: 'POST',
            header: [{ key: 'Content-Type', value: 'application/json' }],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  identifier: '9842199999',
                  password: 'password123'
                },
                null,
                2
              )
            },
            url: { raw: '{{baseUrl}}/api/auth/login', host: ['{{baseUrl}}'], path: ['api', 'auth', 'login'] },
            description: 'Login using 10-digit mobile number or admin username'
          }
        },
        {
          name: 'Get Customer Profile',
          request: {
            method: 'GET',
            header: [{ key: 'Authorization', value: 'Bearer {{customerToken}}' }],
            url: { raw: '{{baseUrl}}/api/auth/profile', host: ['{{baseUrl}}'], path: ['api', 'auth', 'profile'] },
            description: 'Get logged-in customer profile'
          }
        },
        {
          name: 'Update Customer Profile',
          request: {
            method: 'PUT',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{customerToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  name: 'Kavitha Sundaram',
                  email: 'kavitha@example.com',
                  address: '45, West Car Street, Avinashi'
                },
                null,
                2
              )
            },
            url: { raw: '{{baseUrl}}/api/auth/profile', host: ['{{baseUrl}}'], path: ['api', 'auth', 'profile'] },
            description: 'Update customer personal info'
          }
        }
      ]
    },
    {
      name: '03. Products (Public Showcase)',
      item: [
        {
          name: 'Get Products (Search, Filter, Sort, Paginate)',
          request: {
            method: 'GET',
            header: [],
            url: {
              raw: '{{baseUrl}}/api/products?search=&category_id=&in_stock=true&sort=latest&page=1&limit=20',
              host: ['{{baseUrl}}'],
              path: ['api', 'products'],
              query: [
                { key: 'search', value: '', description: 'Search term for name/SKU' },
                { key: 'category_id', value: '', description: 'Category ID' },
                { key: 'in_stock', value: 'true', description: 'Show only in-stock items' },
                { key: 'sort', value: 'latest', description: 'latest, price_asc, price_desc, name_asc, featured' },
                { key: 'page', value: '1' },
                { key: 'limit', value: '20' }
              ]
            },
            description: 'List products for showcase storefront'
          }
        },
        {
          name: 'Autocomplete Search Suggestions',
          request: {
            method: 'GET',
            header: [],
            url: {
              raw: '{{baseUrl}}/api/products/suggestions?q=salt&limit=8',
              host: ['{{baseUrl}}'],
              path: ['api', 'products', 'suggestions'],
              query: [
                { key: 'q', value: 'salt', description: 'Search query' },
                { key: 'limit', value: '8' }
              ]
            },
            description: 'Fast autocomplete search suggestions for navbar'
          }
        },
        {
          name: 'Get Product By ID',
          request: {
            method: 'GET',
            header: [],
            url: {
              raw: '{{baseUrl}}/api/products/:id',
              host: ['{{baseUrl}}'],
              path: ['api', 'products', ':id'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Get product detail by ID with gallery images and specifications'
          }
        }
      ]
    },
    {
      name: '04. Categories (Public Showcase)',
      item: [
        {
          name: 'Get All Categories',
          request: {
            method: 'GET',
            header: [],
            url: { raw: '{{baseUrl}}/api/categories', host: ['{{baseUrl}}'], path: ['api', 'categories'] },
            description: 'Retrieve all product categories'
          }
        },
        {
          name: 'Get Category By ID',
          request: {
            method: 'GET',
            header: [],
            url: {
              raw: '{{baseUrl}}/api/categories/:id',
              host: ['{{baseUrl}}'],
              path: ['api', 'categories', ':id'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Retrieve single category by ID'
          }
        }
      ]
    },
    {
      name: '05. WhatsApp Orders & Enquiries',
      item: [
        {
          name: 'Submit Order Enquiry (WhatsApp Dispatch)',
          request: {
            method: 'POST',
            header: [{ key: 'Content-Type', value: 'application/json' }],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  customerName: 'Kavitha S',
                  customerMobile: '9842199999',
                  customerAddress: '12, Gandhi Nagar, Avinashi',
                  deliveryNotes: 'Please deliver evening after 5 PM',
                  items: [
                    { productId: 1, quantity: 2 },
                    { productId: 2, quantity: 1 }
                  ]
                },
                null,
                2
              )
            },
            url: { raw: '{{baseUrl}}/api/enquiries', host: ['{{baseUrl}}'], path: ['api', 'enquiries'] },
            description: 'Creates digital invoice, calculates total, reserves stock, and returns WhatsApp deep link'
          }
        },
        {
          name: 'Get My Order History (Customer Logged In)',
          request: {
            method: 'GET',
            header: [{ key: 'Authorization', value: 'Bearer {{customerToken}}' }],
            url: { raw: '{{baseUrl}}/api/enquiries/my-orders', host: ['{{baseUrl}}'], path: ['api', 'enquiries', 'my-orders'] },
            description: 'Fetch order history for the logged-in customer'
          }
        },
        {
          name: 'Get Order Enquiry Details by ID',
          request: {
            method: 'GET',
            header: [{ key: 'Authorization', value: 'Bearer {{customerToken}}' }],
            url: {
              raw: '{{baseUrl}}/api/enquiries/:id',
              host: ['{{baseUrl}}'],
              path: ['api', 'enquiries', ':id'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Fetch specific order breakdown'
          }
        }
      ]
    },
    {
      name: '06. Stock Notifications (Notify Me)',
      item: [
        {
          name: 'Submit Out-of-Stock Restock Request',
          request: {
            method: 'POST',
            header: [{ key: 'Content-Type', value: 'application/json' }],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  product_id: 1,
                  product_name: 'Yellow Gobi Powder 100g',
                  customer_name: 'Muthu Kumar',
                  customer_phone: '9842100000',
                  notes: 'Need 5 packets as soon as available'
                },
                null,
                2
              )
            },
            url: { raw: '{{baseUrl}}/api/stock-notifications', host: ['{{baseUrl}}'], path: ['api', 'stock-notifications'] },
            description: 'Public request for WhatsApp notification when product is restocked'
          }
        }
      ]
    },
    {
      name: '07. Customer Feedbacks',
      item: [
        {
          name: 'Submit Customer Feedback (Footer)',
          request: {
            method: 'POST',
            header: [{ key: 'Content-Type', value: 'application/json' }],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  customer_name: 'Priya K',
                  customer_phone: '9876543210',
                  rating: 5,
                  feedback_type: 'product_quality',
                  message: 'Excellent crystal salt quality and quick delivery in Avinashi!'
                },
                null,
                2
              )
            },
            url: { raw: '{{baseUrl}}/api/feedbacks', host: ['{{baseUrl}}'], path: ['api', 'feedbacks'] },
            description: 'Submit 1-5 star review and suggestion from footer'
          }
        }
      ]
    },
    {
      name: '08. Image Uploads',
      item: [
        {
          name: 'Upload Single Image',
          request: {
            method: 'POST',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            body: {
              mode: 'formdata',
              formdata: [{ key: 'image', type: 'file', src: '' }]
            },
            url: { raw: '{{baseUrl}}/api/upload/single', host: ['{{baseUrl}}'], path: ['api', 'upload', 'single'] },
            description: 'Upload single product or banner image (converts to WebP)'
          }
        },
        {
          name: 'Upload Multiple Images',
          request: {
            method: 'POST',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            body: {
              mode: 'formdata',
              formdata: [{ key: 'images', type: 'file', src: [] }]
            },
            url: { raw: '{{baseUrl}}/api/upload/multiple', host: ['{{baseUrl}}'], path: ['api', 'upload', 'multiple'] },
            description: 'Upload multiple product gallery images'
          }
        }
      ]
    },
    {
      name: '09. Admin - Dashboard & Analytics',
      item: [
        {
          name: 'Admin Login',
          event: [
            {
              listen: 'test',
              script: {
                exec: [
                  'var jsonData = pm.response.json();',
                  'if (jsonData.data && jsonData.data.token) {',
                  '    pm.collectionVariables.set("adminToken", jsonData.data.token);',
                  '}'
                ],
                type: 'text/javascript'
              }
            }
          ],
          request: {
            method: 'POST',
            header: [{ key: 'Content-Type', value: 'application/json' }],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  username: 'admin',
                  password: 'admin123'
                },
                null,
                2
              )
            },
            url: { raw: '{{baseUrl}}/api/admin/login', host: ['{{baseUrl}}'], path: ['api', 'admin', 'login'] },
            description: 'Authenticate as Admin and receive JWT token'
          }
        },
        {
          name: 'Get Dashboard Overview Stats',
          request: {
            method: 'GET',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: { raw: '{{baseUrl}}/api/admin/dashboard', host: ['{{baseUrl}}'], path: ['api', 'admin', 'dashboard'] },
            description: 'Overview KPIs: products, stock, enquiries, revenue, and active shoppers'
          }
        },
        {
          name: 'Get Live Online Customer Count',
          request: {
            method: 'GET',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: { raw: '{{baseUrl}}/api/admin/live-visitors', host: ['{{baseUrl}}'], path: ['api', 'admin', 'live-visitors'] },
            description: 'Real-time online visitor counter'
          }
        },
        {
          name: 'Get Admin Profile',
          request: {
            method: 'GET',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: { raw: '{{baseUrl}}/api/admin/profile', host: ['{{baseUrl}}'], path: ['api', 'admin', 'profile'] },
            description: 'Get admin user details'
          }
        },
        {
          name: 'Update Admin Profile',
          request: {
            method: 'PUT',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  username: 'admin',
                  email: 'admin@rojatraders.com',
                  mobile_number: '+919876543210'
                },
                null,
                2
              )
            },
            url: { raw: '{{baseUrl}}/api/admin/profile', host: ['{{baseUrl}}'], path: ['api', 'admin', 'profile'] },
            description: 'Update admin contact info'
          }
        },
        {
          name: 'Change Admin Password',
          request: {
            method: 'PUT',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  currentPassword: 'admin123',
                  newPassword: 'newadminpassword123'
                },
                null,
                2
              )
            },
            url: { raw: '{{baseUrl}}/api/admin/change-password', host: ['{{baseUrl}}'], path: ['api', 'admin', 'change-password'] },
            description: 'Change admin login password'
          }
        }
      ]
    },
    {
      name: '10. Admin - Product Management',
      item: [
        {
          name: 'Create Product',
          request: {
            method: 'POST',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  product_name: 'Crystal Rock Salt 1kg',
                  tamil_name: 'கல் உப்பு - முதல் தரம்',
                  sku: 'SALT-001',
                  category_id: 1,
                  price: 30,
                  discount_price: 25,
                  stock_quantity: 100,
                  status: 'active',
                  description: 'Pure refined rock salt suitable for cooking and traditional pickling.',
                  specifications: { Weight: '1 kg', Origin: 'Tuticorin', Grade: 'Grade 1 Pure' },
                  images: [
                    { image_url: 'https://images.unsplash.com/photo-1518110903415-37332f17cefe?w=500', is_primary: true }
                  ]
                },
                null,
                2
              )
            },
            url: { raw: '{{baseUrl}}/api/admin/products', host: ['{{baseUrl}}'], path: ['api', 'admin', 'products'] },
            description: 'Create new product with images and specifications'
          }
        },
        {
          name: 'Update Product',
          request: {
            method: 'PUT',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  product_name: 'Crystal Rock Salt 1kg (Updated)',
                  price: 32,
                  discount_price: 28,
                  stock_quantity: 80,
                  status: 'active'
                },
                null,
                2
              )
            },
            url: {
              raw: '{{baseUrl}}/api/admin/products/:id',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'products', ':id'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Update existing product'
          }
        },
        {
          name: 'Delete Product',
          request: {
            method: 'DELETE',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: {
              raw: '{{baseUrl}}/api/admin/products/:id',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'products', ':id'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Delete product and images'
          }
        }
      ]
    },
    {
      name: '11. Admin - Category Management',
      item: [
        {
          name: 'Create Category',
          request: {
            method: 'POST',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  category_name: 'Salt Products',
                  tamil_name: 'உப்பு வகைகள்',
                  description: 'Rock salt, crystal salt, refined table salt, and industrial salt grades.'
                },
                null,
                2
              )
            },
            url: { raw: '{{baseUrl}}/api/admin/categories', host: ['{{baseUrl}}'], path: ['api', 'admin', 'categories'] },
            description: 'Add a new product category'
          }
        },
        {
          name: 'Update Category',
          request: {
            method: 'PUT',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  category_name: 'Salt & Provisions',
                  tamil_name: 'உப்பு மற்றும் மளிகை'
                },
                null,
                2
              )
            },
            url: {
              raw: '{{baseUrl}}/api/admin/categories/:id',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'categories', ':id'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Update category name and info'
          }
        },
        {
          name: 'Delete Category',
          request: {
            method: 'DELETE',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: {
              raw: '{{baseUrl}}/api/admin/categories/:id',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'categories', ':id'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Delete category'
          }
        }
      ]
    },
    {
      name: '12. Admin - Stock Inventory Management',
      item: [
        {
          name: 'Get Stock Inventory List',
          request: {
            method: 'GET',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: {
              raw: '{{baseUrl}}/api/admin/stock?search=&category_id=&stock_status=&page=1&limit=25',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'stock'],
              query: [
                { key: 'search', value: '' },
                { key: 'category_id', value: '' },
                { key: 'stock_status', value: '', description: 'in_stock, out_of_stock, low_stock' },
                { key: 'page', value: '1' },
                { key: 'limit', value: '25' }
              ]
            },
            description: 'Live stock quantities, out of stock alerts, and low stock items'
          }
        },
        {
          name: 'Update Product Stock Quantity',
          request: {
            method: 'PUT',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  stock_quantity: 50,
                  change_reason: 'Restocked new batch from warehouse'
                },
                null,
                2
              )
            },
            url: {
              raw: '{{baseUrl}}/api/admin/stock/:id',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'stock', ':id'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Adjust stock count directly'
          }
        },
        {
          name: 'Get Stock Audit History',
          request: {
            method: 'GET',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: {
              raw: '{{baseUrl}}/api/admin/stock-history?product_id=&page=1&limit=20',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'stock-history'],
              query: [
                { key: 'product_id', value: '' },
                { key: 'page', value: '1' },
                { key: 'limit', value: '20' }
              ]
            },
            description: 'Audit log of stock changes and adjustments'
          }
        }
      ]
    },
    {
      name: '13. Admin - Customer Management',
      item: [
        {
          name: 'Get Registered Customers',
          request: {
            method: 'GET',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: {
              raw: '{{baseUrl}}/api/admin/users?search=&status=&page=1&limit=20',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'users'],
              query: [
                { key: 'search', value: '' },
                { key: 'status', value: '', description: 'active, suspended' },
                { key: 'page', value: '1' },
                { key: 'limit', value: '20' }
              ]
            },
            description: 'List registered shoppers with order stats'
          }
        },
        {
          name: 'Toggle Customer Status (Active / Suspended)',
          request: {
            method: 'PUT',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify({ status: 'suspended' }, null, 2)
            },
            url: {
              raw: '{{baseUrl}}/api/admin/users/:id/status',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'users', ':id', 'status'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Activate or suspend customer'
          }
        },
        {
          name: 'Delete Customer',
          request: {
            method: 'DELETE',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: {
              raw: '{{baseUrl}}/api/admin/users/:id',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'users', ':id'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Delete customer record'
          }
        },
        {
          name: 'Bulk Delete Customers',
          request: {
            method: 'POST',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify({ ids: [2, 3] }, null, 2)
            },
            url: { raw: '{{baseUrl}}/api/admin/users/bulk-delete', host: ['{{baseUrl}}'], path: ['api', 'admin', 'users', 'bulk-delete'] },
            description: 'Delete multiple customers at once'
          }
        }
      ]
    },
    {
      name: '14. Admin - Enquiry & Orders Management',
      item: [
        {
          name: 'Get All Enquiries',
          request: {
            method: 'GET',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: {
              raw: '{{baseUrl}}/api/admin/enquiries?search=&status=&page=1&limit=15',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'enquiries'],
              query: [
                { key: 'search', value: '' },
                { key: 'status', value: '', description: 'pending, contacted, completed, cancelled' },
                { key: 'page', value: '1' },
                { key: 'limit', value: '15' }
              ]
            },
            description: 'List WhatsApp order enquiries'
          }
        },
        {
          name: 'Get Enquiry Details by ID',
          request: {
            method: 'GET',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: {
              raw: '{{baseUrl}}/api/admin/enquiries/:id',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'enquiries', ':id'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Detailed bill breakdown of enquiry'
          }
        },
        {
          name: 'Update Enquiry Status',
          request: {
            method: 'PUT',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify({ status: 'completed' }, null, 2)
            },
            url: {
              raw: '{{baseUrl}}/api/admin/enquiries/:id/status',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'enquiries', ':id', 'status'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Transition status (pending, contacted, completed, cancelled)'
          }
        },
        {
          name: 'Delete Enquiry',
          request: {
            method: 'DELETE',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: {
              raw: '{{baseUrl}}/api/admin/enquiries/:id',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'enquiries', ':id'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Delete single enquiry'
          }
        },
        {
          name: 'Bulk Delete Enquiries',
          request: {
            method: 'POST',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify({ ids: [1, 2] }, null, 2)
            },
            url: { raw: '{{baseUrl}}/api/admin/enquiries/bulk-delete', host: ['{{baseUrl}}'], path: ['api', 'admin', 'enquiries', 'bulk-delete'] },
            description: 'Bulk delete enquiries'
          }
        }
      ]
    },
    {
      name: '15. Admin - Offer Posters & Banners',
      item: [
        {
          name: 'Get Master Offer Section Status',
          request: {
            method: 'GET',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: { raw: '{{baseUrl}}/api/admin/banners/master-status', host: ['{{baseUrl}}'], path: ['api', 'admin', 'banners', 'master-status'] },
            description: 'Check if top promotional carousel is globally visible'
          }
        },
        {
          name: 'Toggle Master Offer Section Status',
          request: {
            method: 'PUT',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify({ is_active: true }, null, 2)
            },
            url: { raw: '{{baseUrl}}/api/admin/banners/master-status', host: ['{{baseUrl}}'], path: ['api', 'admin', 'banners', 'master-status'] },
            description: 'Turn master offer poster carousel ON/OFF'
          }
        },
        {
          name: 'Get All Banners (Admin)',
          request: {
            method: 'GET',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: { raw: '{{baseUrl}}/api/admin/banners', host: ['{{baseUrl}}'], path: ['api', 'admin', 'banners'] },
            description: 'List all banners with active/inactive state'
          }
        },
        {
          name: 'Create Offer Poster / Banner',
          request: {
            method: 'POST',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  title: 'Mega Weekend Savings',
                  subtitle: 'Flat 15% discount on all salt and cleaning essentials',
                  badge_text: 'SPECIAL OFFER',
                  discount_tag: '15% OFF',
                  image_url: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200',
                  link_url: '/products',
                  button_text: 'Order on WhatsApp',
                  display_order: 1,
                  is_active: true
                },
                null,
                2
              )
            },
            url: { raw: '{{baseUrl}}/api/admin/banners', host: ['{{baseUrl}}'], path: ['api', 'admin', 'banners'] },
            description: 'Create new offer poster (supports high-res base64 data URLs & URLs)'
          }
        },
        {
          name: 'Update Banner',
          request: {
            method: 'PUT',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  title: 'Updated Offer Title',
                  discount_tag: '20% OFF'
                },
                null,
                2
              )
            },
            url: {
              raw: '{{baseUrl}}/api/admin/banners/:id',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'banners', ':id'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Update banner fields'
          }
        },
        {
          name: 'Delete Banner',
          request: {
            method: 'DELETE',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: {
              raw: '{{baseUrl}}/api/admin/banners/:id',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'banners', ':id'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Delete banner'
          }
        },
        {
          name: 'Toggle Banner Active Status',
          request: {
            method: 'PUT',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: {
              raw: '{{baseUrl}}/api/admin/banners/:id/status',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'banners', ':id', 'status'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Show/hide specific banner'
          }
        }
      ]
    },
    {
      name: '16. Admin - Invoices & Website Settings',
      item: [
        {
          name: 'Get Invoice Settings (QR Code, UPI, Terms)',
          request: {
            method: 'GET',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: { raw: '{{baseUrl}}/api/admin/invoice-settings', host: ['{{baseUrl}}'], path: ['api', 'admin', 'invoice-settings'] },
            description: 'Fetch store invoice branding and payment QR settings'
          }
        },
        {
          name: 'Update Invoice Settings',
          request: {
            method: 'PUT',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  company_name: 'Roja Traders',
                  gst_number: '33AAAAA0000A1Z5',
                  upi_id: 'rojatraders@upi',
                  bank_name: 'State Bank of India',
                  account_number: '123456789012',
                  ifsc_code: 'SBIN0001234',
                  payment_qr_url: 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=rojatraders@upi'
                },
                null,
                2
              )
            },
            url: { raw: '{{baseUrl}}/api/admin/invoice-settings', host: ['{{baseUrl}}'], path: ['api', 'admin', 'invoice-settings'] },
            description: 'Update bank details, GST and UPI QR code'
          }
        },
        {
          name: 'Get Website Settings (Admin)',
          request: {
            method: 'GET',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: { raw: '{{baseUrl}}/api/admin/settings', host: ['{{baseUrl}}'], path: ['api', 'admin', 'settings'] },
            description: 'Fetch complete website settings'
          }
        },
        {
          name: 'Update Website Settings',
          request: {
            method: 'PUT',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  website_name: 'Roja Traders',
                  contact_number: '+91 9597993402',
                  whatsapp_number: '919597993402',
                  email: 'sudhasunt2006@gmail.com',
                  address: 'Avinash, Tamil Nadu, India'
                },
                null,
                2
              )
            },
            url: { raw: '{{baseUrl}}/api/admin/settings', host: ['{{baseUrl}}'], path: ['api', 'admin', 'settings'] },
            description: 'Update brand, contact and WhatsApp numbers'
          }
        }
      ]
    },
    {
      name: '17. Admin - Stock Requests (Notify Me)',
      item: [
        {
          name: 'Get Stock Notification Requests',
          request: {
            method: 'GET',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: {
              raw: '{{baseUrl}}/api/admin/stock-notifications?search=&status=pending&page=1&limit=15',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'stock-notifications'],
              query: [
                { key: 'search', value: '' },
                { key: 'status', value: 'pending', description: 'all, pending, contacted, restocked' },
                { key: 'page', value: '1' },
                { key: 'limit', value: '15' }
              ]
            },
            description: 'List out-of-stock customer requests with stats'
          }
        },
        {
          name: 'Update Stock Notification Status',
          request: {
            method: 'PUT',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify(
                {
                  status: 'contacted',
                  notes: 'Contacted customer on WhatsApp. Customer confirmed interest.'
                },
                null,
                2
              )
            },
            url: {
              raw: '{{baseUrl}}/api/admin/stock-notifications/:id/status',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'stock-notifications', ':id', 'status'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Mark request as pending, contacted, restocked or cancelled'
          }
        },
        {
          name: 'Delete Stock Notification Request',
          request: {
            method: 'DELETE',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: {
              raw: '{{baseUrl}}/api/admin/stock-notifications/:id',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'stock-notifications', ':id'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Delete single notification request'
          }
        },
        {
          name: 'Bulk Delete Stock Notification Requests',
          request: {
            method: 'POST',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify({ ids: [1, 2] }, null, 2)
            },
            url: { raw: '{{baseUrl}}/api/admin/stock-notifications/bulk-delete', host: ['{{baseUrl}}'], path: ['api', 'admin', 'stock-notifications', 'bulk-delete'] },
            description: 'Bulk delete notification requests'
          }
        }
      ]
    },
    {
      name: '18. Admin - Feedbacks Management',
      item: [
        {
          name: 'Get Customer Feedbacks',
          request: {
            method: 'GET',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: {
              raw: '{{baseUrl}}/api/admin/feedbacks?search=&status=all&rating=&page=1&limit=15',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'feedbacks'],
              query: [
                { key: 'search', value: '' },
                { key: 'status', value: 'all', description: 'all, unread, reviewed, resolved' },
                { key: 'rating', value: '', description: '1 to 5' },
                { key: 'page', value: '1' },
                { key: 'limit', value: '15' }
              ]
            },
            description: 'List feedbacks with ratings and unread counts'
          }
        },
        {
          name: 'Update Feedback Status',
          request: {
            method: 'PUT',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify({ status: 'reviewed' }, null, 2)
            },
            url: {
              raw: '{{baseUrl}}/api/admin/feedbacks/:id/status',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'feedbacks', ':id', 'status'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Update status (unread, reviewed, resolved)'
          }
        },
        {
          name: 'Delete Feedback',
          request: {
            method: 'DELETE',
            header: [{ key: 'Authorization', value: 'Bearer {{adminToken}}' }],
            url: {
              raw: '{{baseUrl}}/api/admin/feedbacks/:id',
              host: ['{{baseUrl}}'],
              path: ['api', 'admin', 'feedbacks', ':id'],
              variable: [{ key: 'id', value: '1' }]
            },
            description: 'Delete feedback'
          }
        },
        {
          name: 'Bulk Delete Feedbacks',
          request: {
            method: 'POST',
            header: [
              { key: 'Content-Type', value: 'application/json' },
              { key: 'Authorization', value: 'Bearer {{adminToken}}' }
            ],
            body: {
              mode: 'raw',
              raw: JSON.stringify({ ids: [1, 2] }, null, 2)
            },
            url: { raw: '{{baseUrl}}/api/admin/feedbacks/bulk-delete', host: ['{{baseUrl}}'], path: ['api', 'admin', 'feedbacks', 'bulk-delete'] },
            description: 'Bulk delete feedbacks'
          }
        }
      ]
    }
  ]
};

const outputPath = path.join(__dirname, '..', '..', 'roja_traders_postman_collection.json');
fs.writeFileSync(outputPath, JSON.stringify(collection, null, 2), 'utf8');
console.log('✅ Collection generated at:', outputPath);
