import ServiceWorkerHost from '@/components/ServiceWorkerHost';
import TestButtons from '@/components/TestButtons';

export default function Home() {
  return (
    <main style={{
      minHeight: '100vh',
      padding: '2rem',
      fontFamily: 'system-ui, sans-serif'
    }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem' }}>
        ServiceWorker RPC Demo
      </h1>

      <div style={{
        background: '#f5f5f5',
        padding: '1.5rem',
        borderRadius: '8px',
        marginBottom: '2rem'
      }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>How it works:</h2>
        <ol style={{ marginLeft: '1.5rem', lineHeight: '1.8' }}>
          <li>ServiceWorker intercepts requests to <code>/_sw/*</code> routes</li>
          <li>ServiceWorkerHost establishes a MessageChannel for bidirectional RPC</li>
          <li>ServiceWorker can call methods in ServiceWorkerHost component</li>
          <li>Request/response matching is done via unique request IDs</li>
        </ol>
      </div>

      <TestButtons />

      <div style={{
        background: '#e3f2fd',
        padding: '1.5rem',
        borderRadius: '8px',
        marginBottom: '2rem'
      }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Test RPC endpoints:</h2>

        <div style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', fontWeight: '600' }}>1. Add Function</h3>
          <p style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>
            Tests basic RPC: ServiceWorker calls add(10, 20)
          </p>
          <code style={{
            display: 'block',
            background: '#1a1a1a',
            color: '#0f0',
            padding: '1rem',
            borderRadius: '4px',
            fontFamily: 'monospace'
          }}>
            <a
              href="/_sw/rpc/add"
              target="_blank"
              style={{ color: '#4fc3f7', textDecoration: 'underline' }}
            >
              http://localhost:3000/_sw/rpc/add
            </a>
          </code>
        </div>

        <div>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', fontWeight: '600' }}>2. Babel Transform</h3>
          <p style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>
            Tests complex RPC: ServiceWorker sends TypeScript + JSX code to transform via Babel
          </p>
          <code style={{
            display: 'block',
            background: '#1a1a1a',
            color: '#0f0',
            padding: '1rem',
            borderRadius: '4px',
            fontFamily: 'monospace'
          }}>
            <a
              href="/_sw/transform"
              target="_blank"
              style={{ color: '#4fc3f7', textDecoration: 'underline' }}
            >
              http://localhost:3000/_sw/transform
            </a>
          </code>
        </div>
      </div>

      <div style={{
        background: '#fff3e0',
        padding: '1.5rem',
        borderRadius: '8px'
      }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Check the console:</h2>
        <p>Open DevTools console to see RPC communication logs between ServiceWorker and the client.</p>
      </div>

      <ServiceWorkerHost />
    </main>
  );
}