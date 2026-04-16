"use client"

import { useState, useEffect } from 'react';

interface ScanRun {
  id: string;
  repositoryId: string;
  runStatus: string;
  scannedAt: string;
  durationMs: number;
  featureCount: number;
  errorSummary?: string;
  repositoryName?: string;
}

export default function ScansPage() {
  const [scans, setScans] = useState<ScanRun[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchScans();
  }, []);

  const fetchScans = async () => {
    try {
      const res = await fetch('/api/scans');
      const data = await res.json();
      setScans(data);
    } catch (error) {
      console.error('Error fetching scans:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    return `${(ms / 60000).toFixed(1)}min`;
  };

  const stats = {
    total: scans.length,
    success: scans.filter(s => s.runStatus === 'success').length,
    failed: scans.filter(s => s.runStatus === 'failed').length,
    running: scans.filter(s => s.runStatus === 'running').length
  };

  if (loading) {
    return <div className="container"><div className="loading">加载中...</div></div>;
  }

  return (
    <div className="scans-page">
      <header className="header">
        <h1>扫描历史</h1>
      </header>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">总扫描</div>
        </div>
        <div className="stat-card success">
          <div className="stat-value">{stats.success}</div>
          <div className="stat-label">成功</div>
        </div>
        <div className="stat-card failed">
          <div className="stat-value">{stats.failed}</div>
          <div className="stat-label">失败</div>
        </div>
        <div className="stat-card running">
          <div className="stat-value">{stats.running}</div>
          <div className="stat-label">进行中</div>
        </div>
      </div>

      <div className="scans-list">
        {scans.length === 0 ? (
          <div className="empty">暂无扫描记录</div>
        ) : (
          scans.map(scan => (
            <div key={scan.id} className={`scan-card ${scan.runStatus}`}>
              <div className="scan-header">
                <div className="scan-info">
                  <span className={`status-badge ${scan.runStatus}`}>
                    {scan.runStatus === 'success' && '✅'}
                    {scan.runStatus === 'failed' && '❌'}
                    {scan.runStatus === 'running' && '🔄'}
                    {scan.runStatus}
                  </span>
                  <span className="repo-name">{scan.repositoryName || scan.repositoryId}</span>
                </div>
                <span className="scan-time">
                  {new Date(scan.scannedAt).toLocaleString()}
                </span>
              </div>
              <div className="scan-details">
                <div className="detail">
                  <span className="label">Features</span>
                  <span className="value">{scan.featureCount}</span>
                </div>
                <div className="detail">
                  <span className="label">耗时</span>
                  <span className="value">{formatDuration(scan.durationMs)}</span>
                </div>
                {scan.errorSummary && (
                  <div className="error-summary">
                    <span className="label">错误</span>
                    <span className="value">{scan.errorSummary}</span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <style>{`
        .scans-page {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          margin-bottom: 24px;
        }
        .header h1 {
          margin: 0;
        }
        .stats-row {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }
        .stat-card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 20px;
          text-align: center;
        }
        .stat-card.success {
          border-left: 3px solid #52c41a;
        }
        .stat-card.failed {
          border-left: 3px solid #ff4d4f;
        }
        .stat-card.running {
          border-left: 3px solid #1890ff;
        }
        .stat-value {
          font-size: 32px;
          font-weight: 600;
        }
        .stat-card.success .stat-value { color: #52c41a; }
        .stat-card.failed .stat-value { color: #ff4d4f; }
        .stat-card.running .stat-value { color: #1890ff; }
        .stat-label {
          color: #666;
          font-size: 14px;
          margin-top: 4px;
        }
        .scans-list {
          display: grid;
          gap: 12px;
        }
        .scan-card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 16px;
        }
        .scan-card.failed {
          border-left: 3px solid #ff4d4f;
        }
        .scan-card.success {
          border-left: 3px solid #52c41a;
        }
        .scan-card.running {
          border-left: 3px solid #1890ff;
        }
        .scan-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }
        .scan-info {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .status-badge {
          padding: 4px 12px;
          border-radius: 4px;
          font-size: 14px;
          background: #f5f5f5;
        }
        .status-badge.success { background: #f6ffed; color: #52c41a; }
        .status-badge.failed { background: #fff2f0; color: #ff4d4f; }
        .status-badge.running { background: #e6f7ff; color: #1890ff; }
        .repo-name {
          font-weight: 600;
        }
        .scan-time {
          color: #999;
          font-size: 14px;
        }
        .scan-details {
          display: flex;
          gap: 24px;
        }
        .detail {
          display: flex;
          gap: 8px;
        }
        .detail .label {
          color: #666;
        }
        .detail .value {
          font-weight: 500;
        }
        .error-summary {
          display: flex;
          gap: 8px;
          color: #ff4d4f;
        }
        .empty {
          text-align: center;
          padding: 60px 20px;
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
