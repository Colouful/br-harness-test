"use client";

import { useState, useEffect } from 'react';

export default function GovernancePage() {
  const [governance, setGovernance] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGovernance();
  }, []);

  const fetchGovernance = async () => {
    try {
      const res = await fetch('/api/harness/governance');
      const data = await res.json();
      setGovernance(data);
    } catch (error) {
      console.error('Error fetching governance:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">加载中...</div>;
  }

  return (
    <div className="governance-page">
      <header className="page-header">
        <h1>🚧 治理中心</h1>
        <span className="subtitle">PR Gate / Review Trigger / Hooks</span>
      </header>

      <div className="stats-grid">
        <StatCard label="已启用 Gate" value={governance?.enabledGates || 0} color="blue" />
        <StatCard label="已启用 Review Trigger" value={governance?.enabledTriggers || 0} color="green" />
        <StatCard label="已接入 Hook" value={governance?.enabledHooks || 0} color="purple" />
        <StatCard label="高风险路径" value={governance?.highRiskPaths || 0} color="orange" />
        <StatCard label="当前阻塞" value={governance?.currentBlockers || 0} color="red" />
      </div>

      <div className="cards-grid">
        <div className="card wide">
          <h3>PR Gate 规则</h3>
          <div className="rules-list">
            {PR_GATE_RULES.map((rule, i) => (
              <div key={i} className={`rule-item ${rule.blocking ? 'blocking' : ''}`}>
                <div className="rule-header">
                  <span className="rule-id">{rule.id}</span>
                  <span className="rule-name">{rule.name}</span>
                  {rule.blocking && <span className="blocking-badge">阻塞</span>}
                </div>
                <p className="rule-desc">{rule.description}</p>
                <div className="rule-meta">
                  <span className="rule-type">{rule.type}</span>
                  <span className="rule-check">{rule.check}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card wide">
          <h3>Review Trigger 规则</h3>
          <div className="rules-list">
            {REVIEW_TRIGGERS.map((rule, i) => (
              <div key={i} className="rule-item">
                <div className="rule-header">
                  <span className="rule-id">{rule.id}</span>
                  <span className="rule-name">{rule.name}</span>
                  <span className="trigger-badge">触发</span>
                </div>
                <p className="rule-desc">{rule.description}</p>
                <div className="rule-meta">
                  <span className="rule-type">{rule.type}</span>
                  <span className="rule-check">{rule.check}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .governance-page {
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
        .stat-card.blue { border-left: 3px solid #1890ff; }
        .stat-card.green { border-left: 3px solid #52c41a; }
        .stat-card.purple { border-left: 3px solid #722ed1; }
        .stat-card.orange { border-left: 3px solid #fa8c16; }
        .stat-card.red { border-left: 3px solid #ff4d4f; }
        .stat-value {
          font-size: 36px;
          font-weight: 600;
        }
        .stat-card.blue .stat-value { color: #1890ff; }
        .stat-card.green .stat-value { color: #52c41a; }
        .stat-card.purple .stat-value { color: #722ed1; }
        .stat-card.orange .stat-value { color: #fa8c16; }
        .stat-card.red .stat-value { color: #ff4d4f; }
        .stat-label {
          color: #666;
          font-size: 14px;
          margin-top: 4px;
        }
        .cards-grid {
          display: grid;
          gap: 24px;
        }
        .card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 20px;
        }
        .card.wide {
          grid-column: span 2;
        }
        .card h3 {
          margin-top: 0;
          margin-bottom: 16px;
        }
        .rules-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .rule-item {
          padding: 16px;
          background: #fafafa;
          border-radius: 6px;
          border-left: 3px solid transparent;
        }
        .rule-item.blocking {
          border-left-color: #ff4d4f;
        }
        .rule-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
        }
        .rule-id {
          font-family: monospace;
          font-size: 12px;
          background: #f0f0f0;
          padding: 2px 6px;
          border-radius: 4px;
        }
        .rule-name {
          font-weight: 600;
        }
        .blocking-badge, .trigger-badge {
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 12px;
        }
        .blocking-badge {
          background: #fff2f0;
          color: #ff4d4f;
        }
        .trigger-badge {
          background: #f6ffed;
          color: #52c41a;
        }
        .rule-desc {
          margin: 0 0 8px;
          color: #666;
          font-size: 14px;
        }
        .rule-meta {
          display: flex;
          gap: 16px;
          font-size: 12px;
          color: #999;
        }
        .rule-type, .rule-check {
          background: #f5f5f5;
          padding: 2px 8px;
          border-radius: 4px;
        }
        .loading {
          text-align: center;
          padding: 60px;
        }
      `}</style>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className={`stat-card ${color}`}>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

const PR_GATE_RULES = [
  { id: 'GATE-LINT', name: 'Lint 检查', type: 'pr_gate', blocking: true, check: 'npm run lint', description: 'ESLint 代码检查必须通过' },
  { id: 'GATE-TYPE', name: '类型检查', type: 'pr_gate', blocking: true, check: 'npm run type-check', description: 'TypeScript 类型检查必须通过' },
  { id: 'GATE-TEST', name: '单元测试', type: 'pr_gate', blocking: true, check: 'npm run test', description: '单元测试必须全部通过' },
  { id: 'GATE-BROWSER', name: '浏览器验证', type: 'pr_gate', blocking: true, check: 'npm run browser:verify', description: '浏览器自动化验证必须通过' },
  { id: 'GATE-FORMAT', name: '代码格式', type: 'pr_gate', blocking: false, check: 'npm run format:check', description: 'Prettier 格式检查' },
];

const REVIEW_TRIGGERS = [
  { id: 'REVIEW-AISPEC', name: 'AI Spec 验证历史', type: 'review_trigger', blocking: false, check: 'ai-spec-verify', description: '检查 OpenSpec 历史验证记录' },
  { id: 'REVIEW-COMPONENT', name: '组件复用风险', type: 'review_trigger', blocking: false, check: 'component-reuse-check', description: '检测是否存在重复实现组件风险' },
  { id: 'REVIEW-LARGE-FILE', name: '大文件检查', type: 'review_trigger', blocking: false, check: 'large-file-check', description: '检测超过 100KB 的文件' },
  { id: 'REVIEW-SECURITY', name: '安全扫描', type: 'review_trigger', blocking: false, check: 'security-scan', description: '检测安全漏洞' },
];
