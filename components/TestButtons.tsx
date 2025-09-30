'use client';

import { useState } from 'react';

export default function TestButtons() {
  const [addResult, setAddResult] = useState<string>('');
  const [transformResult, setTransformResult] = useState<string>('');
  const [addLoading, setAddLoading] = useState(false);
  const [transformLoading, setTransformLoading] = useState(false);

  const testAdd = async () => {
    setAddLoading(true);
    setAddResult('Loading...');
    try {
      const response = await fetch('/_sw/rpc/add');
      const data = await response.json();
      setAddResult(JSON.stringify(data, null, 2));
    } catch (error) {
      setAddResult(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setAddLoading(false);
    }
  };

  const testTransform = async () => {
    setTransformLoading(true);
    setTransformResult('Loading...');
    try {
      const response = await fetch('/_sw/transform');
      const data = await response.json();
      setTransformResult(JSON.stringify(data, null, 2));
    } catch (error) {
      setTransformResult(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setTransformLoading(false);
    }
  };

  return (
    <div style={{
      background: '#e8f5e9',
      padding: '1.5rem',
      borderRadius: '8px',
      marginBottom: '2rem'
    }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Interactive Tests:</h2>

      <div style={{ marginBottom: '2rem' }}>
        <div style={{ marginBottom: '0.5rem' }}>
          <button
            onClick={testAdd}
            disabled={addLoading}
            style={{
              padding: '0.75rem 1.5rem',
              fontSize: '1rem',
              fontWeight: '600',
              background: '#4caf50',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: addLoading ? 'not-allowed' : 'pointer',
              opacity: addLoading ? 0.6 : 1,
              transition: 'all 0.2s'
            }}
          >
            {addLoading ? 'Testing...' : 'Test Add Function (10 + 20)'}
          </button>
        </div>
        {addResult && (
          <pre style={{
            background: '#1a1a1a',
            color: '#0f0',
            padding: '1rem',
            borderRadius: '4px',
            overflow: 'auto',
            fontSize: '0.85rem',
            marginTop: '0.5rem'
          }}>
            {addResult}
          </pre>
        )}
      </div>

      <div>
        <div style={{ marginBottom: '0.5rem' }}>
          <button
            onClick={testTransform}
            disabled={transformLoading}
            style={{
              padding: '0.75rem 1.5rem',
              fontSize: '1rem',
              fontWeight: '600',
              background: '#2196f3',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: transformLoading ? 'not-allowed' : 'pointer',
              opacity: transformLoading ? 0.6 : 1,
              transition: 'all 0.2s'
            }}
          >
            {transformLoading ? 'Testing...' : 'Test Babel Transform (TS + JSX)'}
          </button>
        </div>
        {transformResult && (
          <pre style={{
            background: '#1a1a1a',
            color: '#0f0',
            padding: '1rem',
            borderRadius: '4px',
            overflow: 'auto',
            fontSize: '0.85rem',
            marginTop: '0.5rem',
            maxHeight: '400px'
          }}>
            {transformResult}
          </pre>
        )}
      </div>
    </div>
  );
}