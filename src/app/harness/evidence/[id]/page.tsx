"use client";

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';

export default function EvidencePage() {
  const params = useParams();
  const featureId = params.id as string;
  const [evidence, setEvidence] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (featureId) {
      fetchEvidence();
    }
  }, [featureId]);

  const fetchEvidence = async () => {
    try {
      const res = await fetch(`/api/harness/evidence/${featureId}`);
      const data = await res.json();
      setEvidence(data);
    } catch (error) {
      console.error('Error fetching evidence:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">加载中...</div>;
  }

  return (
    <div className="evidence-page">
      <header className="page-header">
        <h1>📄 证据记录</h1>
        <span className="subtitle">Feature: {featureId}</span>
      </header>

      <div className="evidence-list">
        {evidence.length === 0 ? (
          <div className="empty">暂无证据记录</div>
        ) : (
          evidence.map((ev, i) => (
            <div key={i} className={`evidence-card type-${ev.type}`}>
              <div className="evidence-header">
                <span className="evidence-type">{ev.type}</span>
                <span className={`evidence-status status-${ev.status}`}>{ev.status}</span>
              </div>
              <h3>{ev.title}</h3>
              <p className="evidence-summary">{ev.summary}</p>
              <div className="evidence-meta">
                <span>阶段：{ev.stage}</span>
                {ev.sourcePath && <span>路径：{ev.sourcePath}</span>}
                <span>时间：{new Date(ev.createdAt).toLocaleString()}</span>
              </div>
            </div>
          ))
        )}
      </div>

      <style>{`
        .evidence-page {
          max-width: 1200px;
          margin: 0 auto;
          padding: 24px;
        }
        .page-header {
          margin-bottom: 24px;
        }
        .page-header h1 {
          margin: 0;
          font-size: 28px;
        }
        .subtitle {
          color: #666;
          font-size: 14px;
        }
        .evidence-list {
          display: grid;
          gap: 16px;
        }
        .evidence-card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 20px;
          border-left: 3px solid #1890ff;
        }
        .evidence-card.type-check { border-left-color: #52c41a; }
        .evidence-card.type-browser { border-left-color: #1890ff; }
        .evidence-card.type-dev { border-left-color: #722ed1; }
        .evidence-card.type-design { border-left-color: #fa8c16; }
        .evidence-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }
        .evidence-type {
          padding: 4px 12px;
          background: #f5f5f5;
          border-radius: 4px;
          font-size: 14px;
        }
        .evidence-status {
          padding: 4px 12px;
          border-radius: 4px;
          font-size: 14px;
        }
        .evidence-status.status-passed { background: #f6ffed; color: #52c41a; }
        .evidence-status.status-failed { background: #fff2f0; color: #ff4d4f; }
        .evidence-status.status-pending { background: #f5f5f5; color: #999; }
        .evidence-card h3 {
          margin: 0 0 8px;
          font-size: 16px;
        }
        .evidence-summary {
          color: #666;
          margin: 0 0 12px;
        }
        .evidence-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          font-size: 12px;
          color: #999;
        }
        .empty {
          text-align: center;
          padding: 60px;
          color: #999;
        }
        .loading {
          text-align: center;
          padding: 60px;
        }
      `}</style>
    </div>
  );
}
