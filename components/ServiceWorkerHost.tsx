'use client';

import { useEffect, useRef, useState } from 'react';
import * as Babel from '@babel/standalone';

export default function ServiceWorkerHost() {
  const [status, setStatus] = useState('Initializing...');
  const [swRegistration, setSwRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const channelRef = useRef<MessageChannel | null>(null);

  // RPC methods that can be called from the ServiceWorker
  const rpcMethods = {
    add: (a: number, b: number) => {
      console.log('[Client] add() called with:', a, b);
      return a + b;
    },
    transform: (code: string, options?: any) => {
      console.log('[Client] transform() called with code:', code);
      try {
        const result = Babel.transform(code, {
          presets: ['typescript', 'react'],
          filename: 'virtual.tsx',
          ...options
        });
        console.log('[Client] Transform result:', result.code);
        return result.code;
      } catch (error) {
        console.error('[Client] Transform error:', error);
        throw error;
      }
    }
  };

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      // Register service worker
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('[Client] ServiceWorker registered:', registration);
          setSwRegistration(registration);
          setStatus('ServiceWorker registered');

          // Wait for the service worker to be active
          const sw = registration.active || registration.installing || registration.waiting;

          if (sw) {
            if (sw.state === 'activated') {
              initializeMessageChannel(sw);
            } else {
              sw.addEventListener('statechange', (e) => {
                const target = e.target as ServiceWorker;
                if (target.state === 'activated') {
                  initializeMessageChannel(target);
                }
              });
            }
          }
        })
        .catch((error) => {
          console.error('[Client] ServiceWorker registration failed:', error);
          setStatus(`Registration failed: ${error.message}`);
        });
    } else {
      setStatus('ServiceWorker not supported');
    }

    // Initialize message channel for RPC
    function initializeMessageChannel(sw: ServiceWorker) {
      const channel = new MessageChannel();
      channelRef.current = channel;

      // Listen for RPC requests from ServiceWorker
      channel.port1.onmessage = (event) => {
        const { requestId, method, args } = event.data;
        console.log('[Client] RPC request received:', { requestId, method, args });

        // Execute the requested method
        try {
          const rpcMethod = rpcMethods[method as keyof typeof rpcMethods];
          if (typeof rpcMethod === 'function') {
            const result = rpcMethod(...args);
            console.log('[Client] Sending result back:', result);

            // Send response back to ServiceWorker
            channel.port1.postMessage({
              requestId,
              result
            });
          } else {
            throw new Error(`Method '${method}' not found`);
          }
        } catch (error) {
          console.error('[Client] RPC method execution failed:', error);
          channel.port1.postMessage({
            requestId,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      };

      // Send port to ServiceWorker
      sw.postMessage({ type: 'INIT_PORT' }, [channel.port2]);
      console.log('[Client] Message channel initialized');
      setStatus('RPC channel ready');
    }

    return () => {
      // Cleanup
      if (channelRef.current) {
        channelRef.current.port1.close();
      }
    };
  }, []);

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      padding: '10px 15px',
      background: '#1a1a1a',
      color: '#fff',
      borderRadius: '8px',
      fontSize: '14px',
      fontFamily: 'monospace',
      boxShadow: '0 2px 10px rgba(0,0,0,0.3)'
    }}>
      <div>🔌 ServiceWorker: <strong>{status}</strong></div>
    </div>
  );
}