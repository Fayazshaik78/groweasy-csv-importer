'use client';

import React, { useState } from 'react';
import Papa from 'papaparse';

export default function Home() {
  const [fileName, setFileName] = useState('');
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [aiRecords, setAiRecords] = useState<any[]>([]);
  const [totalImported, setTotalImported] = useState(0);
  const [totalSkipped, setTotalSkipped] = useState(0);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setFileName(file.name);
    setAiRecords([]);
    setSuccess(false);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.data.length > 0) {
          setHeaders(Object.keys(results.data[0] as object));
          setRows(results.data);
        }
      },
      error: (error) => {
        alert("Error parsing CSV: " + error.message);
      }
    });
  };

  const handleConfirmImport = async () => {
    if (rows.length === 0) return;
    
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/process-csv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ records: rows }),
      });

      const data = await response.json();
      
      setAiRecords(data.successfully_parsed || []);
      setTotalImported(data.total_imported || 0);
      setTotalSkipped(data.total_skipped || 0);
      setSuccess(true);
    } catch (error) {
      alert('Failed to connect to the backend AI server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ 
      padding: '60px 20px', 
      fontFamily: 'system-ui, -apple-system, sans-serif', 
      background: 'radial-gradient(circle at top left, #1e1b4b, #0f172a, #020617)', 
      minHeight: '100vh',
      color: '#f8fafc'
    }}>
      
      {/* Dynamic Keyframes injected globally for clean custom styling animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulseGlow {
          0% { box-shadow: 0 0 0 0 rgba(79, 70, 229, 0.6); }
          70% { box-shadow: 0 0 0 15px rgba(79, 70, 229, 0); }
          100% { box-shadow: 0 0 0 0 rgba(79, 70, 229, 0); }
        }
        .animate-card { animation: fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .upload-zone { transition: all 0.3s ease; }
        .upload-zone:hover { border-color: #6366f1 !important; background: rgba(30, 27, 75, 0.4) !important; transform: scale(1.01); }
        .btn-glow { animation: pulseGlow 2s infinite; }
      `}</style>

      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        
        {/* Header Block */}
        <div className="animate-card" style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ 
            fontSize: '42px', 
            fontWeight: '800', 
            background: 'linear-gradient(to right, #6366f1, #a855f7, #ec4899)', 
            WebkitBackgroundClip: 'text', 
            WebkitTextFillColor: 'transparent',
            margin: '0 0 12px 0'
          }}>
            GrowEasy AI CRM Importer
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '17px', margin: 0 }}>
            Upload any unorganized CSV format to seamlessly map records into standard CRM fields instantly.
          </p>
        </div>
        
        {/* Upload Container Zone */}
        <div className="animate-card" style={{ 
          background: 'rgba(15, 23, 42, 0.6)', 
          backdropFilter: 'blur(12px)',
          padding: '45px', 
          borderRadius: '24px', 
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
          marginBottom: '35px'
        }}>
          <div className="upload-zone" style={{ 
            border: '2px dashed rgba(99, 102, 241, 0.4)', 
            padding: '50px 20px', 
            borderRadius: '16px', 
            textAlign: 'center', 
            backgroundColor: 'rgba(2, 6, 23, 0.4)',
            cursor: 'pointer'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '15px' }}>📊</div>
            <p style={{ margin: '0 0 20px 0', color: '#cbd5e1', fontSize: '16px', fontWeight: '500' }}>
              {fileName ? `⚡ Selected File: ${fileName}` : "Drag & Drop your CSV spreadsheet layout here"}
            </p>
            <label style={{ 
              background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', 
              color: '#ffffff', 
              padding: '12px 28px', 
              borderRadius: '10px', 
              cursor: 'pointer', 
              fontWeight: '600',
              boxShadow: '0 4px 14px rgba(79, 70, 229, 0.4)',
              display: 'inline-block',
              transition: 'transform 0.2s'
            }}>
              Browse System File
              <input type="file" accept=".csv" onChange={handleFileChange} style={{ display: 'none' }} />
            </label>
          </div>
        </div>

        {/* AI Results Segment */}
        {success && (
          <div className="animate-card" style={{ animationDelay: '0.2s' }}>
            <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
              <div style={{ flex: 1, background: 'linear-gradient(135deg, #064e3b, #022c22)', padding: '25px', borderRadius: '18px', border: '1px solid #059669', boxShadow: '0 10px 20px rgba(0,0,0,0.2)' }}>
                <p style={{ margin: 0, color: '#34d399', fontSize: '14px', fontWeight: '600', textTransform: 'uppercase' }}>Success Metrics</p>
                <h3 style={{ margin: '8px 0 0 0', fontSize: '36px', color: '#ffffff', fontWeight: '800' }}>{totalImported} <span style={{fontSize: '16px', fontWeight: '400', color: '#a7f3d0'}}>leads loaded</span></h3>
              </div>
              <div style={{ flex: 1, background: 'linear-gradient(135deg, #78350f, #451a03)', padding: '25px', borderRadius: '18px', border: '1px solid #d97706', boxShadow: '0 10px 20px rgba(0,0,0,0.2)' }}>
                <p style={{ margin: 0, color: '#fbbf24', fontSize: '14px', fontWeight: '600' }}>Skipped Records</p>
                <h3 style={{ margin: '8px 0 0 0', fontSize: '36px', color: '#ffffff', fontWeight: '800' }}>{totalSkipped} <span style={{fontSize: '16px', fontWeight: '400', color: '#fde68a'}}>omitted</span></h3>
              </div>
            </div>

            {/* Standardized Table View */}
            <div style={{ background: 'rgba(15, 23, 42, 0.8)', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.08)', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}>
              <div style={{ padding: '20px 25px', background: 'rgba(30, 41, 59, 0.5)', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <h2 style={{ margin: 0, fontSize: '18px', color: '#f8fafc', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>✨ Standardized AI CRM Output Engine</h2>
              </div>
              <div style={{ overflowX: 'auto', maxHeight: '400px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                  <thead style={{ background: '#1e293b', color: '#94a3b8', position: 'sticky', top: 0 }}>
                    <tr>
                      <th style={{ padding: '16px' }}>Name</th>
                      <th style={{ padding: '16px' }}>Email</th>
                      <th style={{ padding: '16px' }}>Mobile Number</th>
                      <th style={{ padding: '16px' }}>CRM Status</th>
                      <th style={{ padding: '16px' }}>CRM Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {aiRecords.map((rec, index) => (
                      <tr key={index} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)', background: index % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent' }}>
                        <td style={{ padding: '16px', color: '#ffffff', fontWeight: '600' }}>{rec.name || '—'}</td>
                        <td style={{ padding: '16px', color: '#cbd5e1' }}>{rec.email || '—'}</td>
                        <td style={{ padding: '16px', color: '#cbd5e1' }}>{rec.mobile_without_country_code || '—'}</td>
                        <td style={{ padding: '16px' }}>
                          <span style={{ 
                            background: rec.crm_status === 'DID_NOT_CONNECT' ? '#991b1b' : '#1e3a8a', 
                            color: '#ffffff', 
                            padding: '4px 10px', 
                            borderRadius: '6px', 
                            fontSize: '11px', 
                            fontWeight: '700',
                            letterSpacing: '0.5px'
                          }}>
                            {rec.crm_status || 'GOOD_LEAD_FOLLOW_UP'}
                          </span>
                        </td>
                        <td style={{ padding: '16px', color: '#94a3b8', fontSize: '13px' }}>{rec.crm_note || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* File Preview Grid Panel */}
        {rows.length > 0 && !success && (
          <div className="animate-card" style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}>
            <div style={{ padding: '20px 25px', background: 'rgba(30, 41, 59, 0.4)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <h2 style={{ margin: 0, fontSize: '18px', color: '#f8fafc', fontWeight: '700' }}>Raw File Preview ({rows.length} Rows)</h2>
              <button 
                onClick={handleConfirmImport}
                disabled={loading}
                className={loading ? "" : "btn-glow"}
                style={{ 
                  background: loading ? '#475569' : 'linear-gradient(135deg, #10b981, #059669)', 
                  color: '#ffffff', 
                  border: 'none', 
                  padding: '12px 24px', 
                  borderRadius: '10px', 
                  fontWeight: '700', 
                  cursor: loading ? 'not-allowed' : 'pointer',
                  boxShadow: loading ? 'none' : '0 4px 14px rgba(16, 185, 129, 0.4)',
                  transition: 'transform 0.2s'
                }}
              >
                {loading ? '🔮 Executing Normalization Engine...' : '⚡ Confirm & Run AI Mapping'}
              </button>
            </div>

            <div style={{ overflowX: 'auto', maxHeight: '350px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: '#1e293b', color: '#94a3b8' }}>
                    {headers.map((h) => (
                      <th key={h} style={{ padding: '14px 16px', fontWeight: '600' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 5).map((row, rIdx) => (
                    <tr key={rIdx} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                      {headers.map((h) => (
                        <td key={h} style={{ padding: '14px 16px', color: '#cbd5e1' }}>{row[h] || '—'}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}