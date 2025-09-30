// ServiceWorker with RPC support
let clientPort = null;
let requestCounter = 0;
const pendingRequests = new Map();

// Listen for messages from the client
self.addEventListener('message', (event) => {
  if (event.data.type === 'INIT_PORT') {
    // Store the message channel port for RPC communication
    clientPort = event.ports[0];
    console.log('[SW] Port initialized for RPC');

    // Listen for responses from the client
    clientPort.onmessage = (e) => {
      const { requestId, result, error } = e.data;

      if (pendingRequests.has(requestId)) {
        const { resolve, reject } = pendingRequests.get(requestId);
        pendingRequests.delete(requestId);

        if (error) {
          reject(new Error(error));
        } else {
          resolve(result);
        }
      }
    };
  }
});

// RPC function to call methods in the client
async function callClient(method, ...args) {
  if (!clientPort) {
    throw new Error('Client port not initialized');
  }

  const requestId = `req_${++requestCounter}`;

  return new Promise((resolve, reject) => {
    pendingRequests.set(requestId, { resolve, reject });

    // Send RPC request to client
    clientPort.postMessage({
      requestId,
      method,
      args
    });

    // Timeout after 5 seconds
    setTimeout(() => {
      if (pendingRequests.has(requestId)) {
        pendingRequests.delete(requestId);
        reject(new Error('RPC call timeout'));
      }
    }, 5000);
  });
}

// Install event
self.addEventListener('install', (event) => {
  console.log('[SW] Service Worker installing...');
  self.skipWaiting();
});

// Activate event
self.addEventListener('activate', (event) => {
  console.log('[SW] Service Worker activating...');
  event.waitUntil(self.clients.claim());
});

// Fetch event - intercept /_sw/* routes
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Intercept /_sw/* routes
  if (url.pathname.startsWith('/_sw/')) {
    console.log('[SW] Intercepting:', url.pathname);

    if (url.pathname === '/_sw/rpc/add') {
      event.respondWith(
        (async () => {
          try {
            // Call the add function in the client via RPC
            console.log('[SW] Calling client add(10, 20)');
            const result = await callClient('add', 10, 20);
            console.log('[SW] Got result from client:', result);

            return new Response(JSON.stringify({
              success: true,
              result,
              message: 'RPC call successful'
            }), {
              headers: { 'Content-Type': 'application/json' }
            });
          } catch (error) {
            console.error('[SW] RPC call failed:', error);
            return new Response(JSON.stringify({
              success: false,
              error: error.message
            }), {
              status: 500,
              headers: { 'Content-Type': 'application/json' }
            });
          }
        })()
      );
      return;
    }

    if (url.pathname === '/_sw/transform') {
      event.respondWith(
        (async () => {
          try {
            // Sample TypeScript + JSX code to transform
            const sampleCode = `
interface Props {
  name: string;
  age: number;
}

const Greeting: React.FC<Props> = ({ name, age }) => {
  return <div>Hello {name}, you are {age} years old!</div>;
};

export default Greeting;
`;

            console.log('[SW] Calling client transform() with TypeScript + JSX code');
            const result = await callClient('transform', sampleCode);
            console.log('[SW] Got transformed code from client');

            return new Response(JSON.stringify({
              success: true,
              originalCode: sampleCode,
              transformedCode: result,
              message: 'Babel transform successful'
            }, null, 2), {
              headers: { 'Content-Type': 'application/json' }
            });
          } catch (error) {
            console.error('[SW] Transform RPC call failed:', error);
            return new Response(JSON.stringify({
              success: false,
              error: error.message
            }), {
              status: 500,
              headers: { 'Content-Type': 'application/json' }
            });
          }
        })()
      );
      return;
    }

    // Default handler for other /_sw/* routes
    event.respondWith(
      new Response(JSON.stringify({
        message: 'ServiceWorker intercepted',
        path: url.pathname
      }), {
        headers: { 'Content-Type': 'application/json' }
      })
    );
    return;
  }

  // Forward all other requests as usual
  event.respondWith(fetch(event.request));
});