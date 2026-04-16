"use client"

import { useState, useEffect } from 'react';

interface RuleHit {
  id: string;
  featureId: string;
  repositoryId: string;
  ruleId: string;
  ruleName: string;
  ruleType: string;
  blocking: number;
  hitStatus: string;
  hitSummary: string;
  sourcePath?: string;
  detectedAt: string;
}

export default function RulesPage() {
  const [rules, setRules] = useState<RuleHit[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'blocking' | 'non-blocking'>('all');

  useEffect(() => {
    fetchRules();
  }, []);

  const fetchRules = async () => {
    try {
      const res = await fetch('/api/rules');
      const data = await res.json();
      setRules(data);
    } catch (error) {
      console.error('Error fetching rules:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRules = rules.filter(rule => {
    if (filter === 'blocking') return rule.blocking === 1;
    if (filter === 'non-blocking') return rule.blocking === 0;
    return true;
  });

  const stats = {
    total: rules.length,
    blocking: rules.filter(r => r.blocking === 1).length,
    nonBlocking: rules.filter(r => r.blocking === 0).length
  };

  if (loading) {
    return <div className="container"><div className="loading">加载中...</div></div>;
  }

  return (
    <div className="rules-page">
      <header className="header">
        <h1>PR Gate 规则命中</h1>
      </header>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">总计</div>
        </div>
        <div className="stat-card blocking">
          <div className="stat-value">{stats.blocking}</div>
          <div className="stat-label">阻塞</div>
        </div>
        <div className="stat-card non-blocking">
          <div className="stat-value">{stats.nonBlocking}</div>
          <div className="stat-label">警告</div>
        </div>
      </div>

      <div className="filter-bar">
        <button
          className={filter === 'all' ? 'active' : ''}
          onClick={() => setFilter('all')}
        >
          全部
        </button>
        <button
          className={filter === 'blocking' ? 'active' : ''}
          onClick={() => setFilter('blocking')}
        >
          阻塞
        </button>
        <button
          className={filter === 'non-blocking' ? 'active' : ''}
          onClick={() => setFilter('non-blocking')}
        >
          警告
        </button>
      </div>

      <div className="rules-list">
        {filteredRules.length === 0 ? (
          <div className="empty">暂无规则命中记录</div>
        ) : (
          filteredRules.map(rule => (
            <div key={rule.id} className={`rule-card ${rule.blocking ? 'blocking' : ''}`}>
              <div className="rule-header">
                <div className="rule-info">
                  <span className="rule-id">{rule.ruleId}</span>
                  <span className="rule-name">{rule.ruleName}</span>
                </div>
                <div className="rule-badges">
                  {rule.blocking === 1 && (
                    <span className="badge blocking">阻塞</span>
                  )}
                  <span className={`badge status-${rule.hitStatus}`}>{rule.hitStatus}</span>
                  <span className="badge type">{rule.ruleType}</span>
                </div>
              </div>
              <div className="rule-summary">{rule.hitSummary}</div>
              {rule.sourcePath && (
                <div className="rule-path">{rule.sourcePath}</div>
              )}
              <div className="rule-footer">
                <span className="rule-time">
                  {new Date(rule.detectedAt).toLocaleString()}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      <style>{`
        .rules-page {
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
          grid-template-columns: repeat(3, 1fr);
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
        .stat-card.blocking {
          border-left: 3px solid #ff4d4f;
        }
        .stat-card.non-blocking {
          border-left: 3px solid #fa8c16;
        }
        .stat-value {
          font-size: 32px;
          font-weight: 600;
        }
        .stat-card.blocking .stat-value {
          color: #ff4d4f;
        }
        .stat-card.non-blocking .stat-value {
          color: #fa8c16;
        }
        .stat-label {
          color: #666;
          font-size: 14px;
          margin-top: 4px;
        }
        .filter-bar {
          display: flex;
          gap: 8px;
          margin-bottom: 20px;
        }
        .filter-bar button {
          padding: 8px 16px;
          background: white;
          border: 1px solid #d9d9d9;
          border-radius: 6px;
          cursor: pointer;
        }
        .filter-bar button.active {
          background: #1890ff;
          color: white;
          border-color: #1890ff;
        }
        .rules-list {
          display: grid;
          gap: 12px;
        }
        .rule-card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 16px;
        }
        .rule-card.blocking {
          border-left: 3px solid #ff4d4f;
        }
        .rule-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 8px;
        }
        .rule-info {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .rule-id {
          font-family: monospace;
          font-size: 12px;
          background: #f5f5f5;
          padding: 2px 6px;
          border-radius: 4px;
          color: #666;
        }
        .rule-name {
          font-weight: 600;
        }
        .rule-badges {
          display: flex;
          gap: 6px;
        }
        .badge {
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 12px;
        }
        .badge.blocking {
          background: #ff4d4f;
          color: white;
        }
        .badge.status-hit {
          background: #fff2f0;
          color: #ff4d4f;
        }
        .badge.status-resolved {
          background: #f6ffed;
          color: #52c41a;
        }
        .badge.type {
          background: #f0f0f0;
          color: #666;
        }
        .rule-summary {
          color: #333;
          margin-bottom: 8px;
        }
        .rule-path {
          font-family: monospace;
          font-size: 12px;
          color: #666;
          background: #f5f5f5;
          padding: 4px 8px;
          border-radius: 4px;
          margin-bottom: 8px;
        }
        .rule-footer {
          display: flex;
          justify-content: flex-end;
        }
        .rule-time {
          font-size: 12px;
          color: #999;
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
