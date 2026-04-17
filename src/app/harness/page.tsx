"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Feature {
  id: string;
  title: string;
  repo: string;
  currentStage: string;
  status: string;
  riskLevel: string;
  useComponentLibrary: boolean;
  blockerSummary?: string;
}

const STAGES = [
  'requirement_definition',
  'design_decision',
  'implementation',
  'local_verify',
  'browser_verify',
  'code_review',
  'pr_gate',
  'merge_integration'
];

const STAGE_LABELS: Record<string, string> = {
  requirement_definition: '需求',
  design_decision: '设计',
  implementation: '开发',
  local_verify: '本地验证',
  browser_verify: '浏览器验证',
  code_review: '代码评审',
  pr_gate: 'PR 门禁',
  merge_integration: '合并集成'
};

export default function HarnessDashboard() {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    blocked: 0,
    highRisk: 0,
    verified: 0,
    usingComponentLibrary: 0
  });

  useEffect(() => {
    fetchFeatures();
  }, []);

  const fetchFeatures = async () => {
    try {
      const res = await fetch('/api/harness/features');
      const data = await res.json();
      setFeatures(data);
      
      setStats({
        total: data.length,
        blocked: data.filter((f: Feature) => f.blockerSummary).length,
        highRisk: data.filter((f: Feature) => f.riskLevel === 'high').length,
        verified: data.filter((f: Feature) => f.currentStage === 'browser_verify' || 
          f.currentStage === 'code_review' || f.currentStage === 'pr_gate').length,
        usingComponentLibrary: data.filter((f: Feature) => f.useComponentLibrary).length
      });
    } catch (error) {
      console.error('Error fetching features:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStageIndex = (stage: string) => {
    return STAGES.indexOf(stage);
  };

  if (loading) {
    return <div className="loading">加载中...</div>;
  }

  return (
    <div className="harness-dashboard">
      <header className="page-header">
        <h1>🎯 Harness V1 控制面</h1>
        <span className="subtitle">AI 工程化交付增强系统</span>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">活跃 Features</div>
        </div>
        <div className="stat-card blocked">
          <div className="stat-value">{stats.blocked}</div>
          <div className="stat-label">阻塞中</div>
        </div>
        <div className="stat-card high-risk">
          <div className="stat-value">{stats.highRisk}</div>
          <div className="stat-label">高风险</div>
        </div>
        <div className="stat-card verified">
          <div className="stat-value">{stats.verified}</div>
          <div className="stat-label">已验证</div>
        </div>
        <div className="stat-card component">
          <div className="stat-value">{stats.usingComponentLibrary}</div>
          <div className="stat-label">使用组件库</div>
        </div>
      </div>

      <div className="features-section">
        <h2>Features 总览</h2>
        <div className="features-table">
          <div className="table-header">
            <div className="col-title">Feature</div>
            <div className="col-repo">仓库</div>
            <div className="col-stage">当前阶段</div>
            <div className="col-risk">风险</div>
            <div className="col-library">组件库</div>
            <div className="col-status">状态</div>
          </div>
          {features.length === 0 ? (
            <div className="empty-row">暂无 Features</div>
          ) : (
            features.map(feature => (
              <Link
                key={feature.id}
                href={`/harness/features/${feature.id}`}
                className="table-row"
              >
                <div className="col-title">
                  <div className="feature-title">{feature.title}</div>
                  <div className="feature-id">{feature.id}</div>
                </div>
                <div className="col-repo">{feature.repo}</div>
                <div className="col-stage">
                  <div className="stage-bar">
                    {STAGES.map((stage, index) => {
                      const currentIndex = getStageIndex(feature.currentStage);
                      const isCompleted = index < currentIndex;
                      const isCurrent = index === currentIndex;
                      return (
                        <div
                          key={stage}
                          className={`stage-dot ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}
                          title={STAGE_LABELS[stage]}
                        />
                      );
                    })}
                  </div>
                  <span className="stage-name">{STAGE_LABELS[feature.currentStage]}</span>
                </div>
                <div className="col-risk">
                  <span className={`risk-badge risk-${feature.riskLevel}`}>
                    {feature.riskLevel}
                  </span>
                </div>
                <div className="col-library">
                  {feature.useComponentLibrary ? '✅' : '❌'}
                </div>
                <div className="col-status">
                  <span className={`status-badge status-${feature.status}`}>
                    {feature.status}
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>

      <style>{`
        .harness-dashboard {
          max-width: 1400px;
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
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 16px;
          margin-bottom: 32px;
        }
        .stat-card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 20px;
          text-align: center;
        }
        .stat-card.blocked { border-left: 3px solid #ff4d4f; }
        .stat-card.high-risk { border-left: 3px solid #fa8c16; }
        .stat-card.verified { border-left: 3px solid #52c41a; }
        .stat-card.component { border-left: 3px solid #1890ff; }
        .stat-value {
          font-size: 36px;
          font-weight: 600;
          color: #1890ff;
        }
        .stat-card.blocked .stat-value { color: #ff4d4f; }
        .stat-card.high-risk .stat-value { color: #fa8c16; }
        .stat-card.verified .stat-value { color: #52c41a; }
        .stat-card.component .stat-value { color: #1890ff; }
        .stat-label {
          color: #666;
          font-size: 14px;
          margin-top: 4px;
        }
        .features-section h2 {
          margin-bottom: 16px;
        }
        .features-table {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          overflow: hidden;
        }
        .table-header {
          display: grid;
          grid-template-columns: 2fr 1fr 2fr 1fr 1fr 1fr;
          gap: 16px;
          padding: 12px 16px;
          background: #fafafa;
          border-bottom: 1px solid #e0e0e0;
          font-weight: 600;
          font-size: 14px;
        }
        .table-row {
          display: grid;
          grid-template-columns: 2fr 1fr 2fr 1fr 1fr 1fr;
          gap: 16px;
          padding: 16px;
          border-bottom: 1px solid #f0f0f0;
          cursor: pointer;
          transition: background 0.2s;
        }
        .table-row:hover {
          background: #f5f5f5;
        }
        .feature-title {
          font-weight: 500;
        }
        .feature-id {
          font-size: 12px;
          color: #999;
          font-family: monospace;
        }
        .stage-bar {
          display: flex;
          gap: 4px;
          margin-bottom: 4px;
        }
        .stage-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #f0f0f0;
        }
        .stage-dot.completed {
          background: #52c41a;
        }
        .stage-dot.current {
          background: #1890ff;
        }
        .stage-name {
          font-size: 12px;
          color: #666;
        }
        .risk-badge {
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 12px;
        }
        .risk-badge.risk-high { background: #fff2f0; color: #ff4d4f; }
        .risk-badge.risk-medium { background: #fff7e6; color: #fa8c16; }
        .risk-badge.risk-low { background: #f6ffed; color: #52c41a; }
        .status-badge {
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 12px;
        }
        .status-badge.status-active { background: #e6f7ff; color: #1890ff; }
        .status-badge.status-completed { background: #f6ffed; color: #52c41a; }
        .status-badge.status-blocked { background: #fff2f0; color: #ff4d4f; }
        .empty-row {
          padding: 40px;
          text-align: center;
          color: #999;
        }
        .loading {
          text-align: center;
          padding: 60px;
          color: #999;
        }
      `}</style>
    </div>
  );
}
