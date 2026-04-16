"use client"

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

interface Feature {
  id: string;
  featureKey: string;
  repositoryId: string;
  title: string;
  currentStage: string;
  status: string;
  riskLevel: string;
  figmaUrl?: string;
  prUrl?: string;
  useComponentLibrary: number;
  blockerSummary?: string;
  repositoryName?: string;
  repositoryPath?: string;
  createdAt: string;
  updatedAt: string;
}

interface LifecycleStage {
  id: string;
  featureId: string;
  stageKey: string;
  status: string;
  startedAt?: string;
  endedAt?: string;
  blockerReason?: string;
  evidenceCount: number;
}

interface Evidence {
  id: string;
  featureId: string;
  stageKey: string;
  evidenceType: string;
  status: string;
  title: string;
  summary: string;
  sourcePath?: string;
  createdAt: string;
}

interface RuleHit {
  id: string;
  featureId: string;
  ruleId: string;
  ruleName: string;
  ruleType: string;
  blocking: number;
  hitStatus: string;
  hitSummary: string;
  sourcePath?: string;
  detectedAt: string;
}

const STAGES = ['requirement', 'design', 'implementation', 'local_verify', 'browser_verify', 'merge', 'handoff'];

const STAGE_LABELS: Record<string, string> = {
  requirement: '需求分析',
  design: '设计阶段',
  implementation: '开发实现',
  local_verify: '本地验证',
  browser_verify: '浏览器验证',
  merge: '代码合并',
  handoff: '交付完成'
};

export default function FeatureDetail() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;

  const [feature, setFeature] = useState<Feature | null>(null);
  const [lifecycle, setLifecycle] = useState<LifecycleStage[]>([]);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [ruleHits, setRuleHits] = useState<RuleHit[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const res = await fetch(`/api/features/${id}`);
      const data = await res.json();
      setFeature(data.feature);
      setLifecycle(data.lifecycle || []);
      setEvidence(data.evidence || []);
      setRuleHits(data.ruleHits || []);
    } catch (error) {
      console.error('Error fetching feature:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStage = async (stageKey: string, status: string) => {
    try {
      await fetch('/api/lifecycle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          featureId: id,
          stageKey,
          status,
          startedAt: status === 'in_progress' ? new Date().toISOString() : null,
          endedAt: status === 'completed' ? new Date().toISOString() : null
        })
      });
      fetchData();
    } catch (error) {
      console.error('Error updating stage:', error);
    }
  };

  const getStageStatus = (stageKey: string) => {
    const stage = lifecycle.find(s => s.stageKey === stageKey);
    return stage?.status || 'pending';
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">加载中...</div>
      </div>
    );
  }

  if (!feature) {
    return (
      <div className="container">
        <div className="error">Feature 未找到</div>
      </div>
    );
  }

  return (
    <div className="feature-detail">
      <header className="header">
        <button onClick={() => router.back()} className="back-btn">← 返回</button>
        <div className="title-section">
          <h1>{feature.title}</h1>
          <span className="feature-key">{feature.featureKey}</span>
        </div>
        <div className="meta">
          <span className={`status status-${feature.status}`}>{feature.status}</span>
          <span className={`risk risk-${feature.riskLevel}`}>{feature.riskLevel}</span>
        </div>
      </header>

      <nav className="tabs">
        <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>概览</button>
        <button className={activeTab === 'lifecycle' ? 'active' : ''} onClick={() => setActiveTab('lifecycle')}>生命周期</button>
        <button className={activeTab === 'evidence' ? 'active' : ''} onClick={() => setActiveTab('evidence')}>证据记录</button>
        <button className={activeTab === 'rules' ? 'active' : ''} onClick={() => setActiveTab('rules')}>规则命中</button>
      </nav>

      <main className="content">
        {activeTab === 'overview' && (
          <div className="overview">
            <div className="card">
              <h3>基本信息</h3>
              <div className="info-grid">
                <div className="info-item">
                  <label>仓库</label>
                  <span>{feature.repositoryName || '-'}</span>
                </div>
                <div className="info-item">
                  <label>当前阶段</label>
                  <span>{STAGE_LABELS[feature.currentStage] || feature.currentStage}</span>
                </div>
                <div className="info-item">
                  <label>风险等级</label>
                  <span>{feature.riskLevel}</span>
                </div>
                <div className="info-item">
                  <label>使用组件库</label>
                  <span>{feature.useComponentLibrary ? '是' : '否'}</span>
                </div>
                {feature.figmaUrl && (
                  <div className="info-item">
                    <label>Figma</label>
                    <a href={feature.figmaUrl} target="_blank" rel="noopener noreferrer">查看</a>
                  </div>
                )}
                {feature.prUrl && (
                  <div className="info-item">
                    <label>PR</label>
                    <a href={feature.prUrl} target="_blank" rel="noopener noreferrer">查看</a>
                  </div>
                )}
                {feature.blockerSummary && (
                  <div className="info-item full-width">
                    <label>阻塞原因</label>
                    <span className="blocker">{feature.blockerSummary}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="card">
              <h3>生命周期进度</h3>
              <div className="lifecycle-bar">
                {STAGES.map((stage, index) => {
                  const status = getStageStatus(stage);
                  return (
                    <div key={stage} className={`stage-item ${status}`}>
                      <div className="stage-dot"></div>
                      <span className="stage-label">{STAGE_LABELS[stage]}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'lifecycle' && (
          <div className="lifecycle">
            {STAGES.map(stage => {
              const status = getStageStatus(stage);
              const stageData = lifecycle.find(s => s.stageKey === stage);
              return (
                <div key={stage} className={`stage-card ${status}`}>
                  <div className="stage-header">
                    <h4>{STAGE_LABELS[stage]}</h4>
                    <select
                      value={status}
                      onChange={(e) => updateStage(stage, e.target.value)}
                    >
                      <option value="pending">待开始</option>
                      <option value="in_progress">进行中</option>
                      <option value="completed">已完成</option>
                      <option value="blocked">已阻塞</option>
                    </select>
                  </div>
                  {stageData && (
                    <div className="stage-info">
                      {stageData.startedAt && <span>开始: {new Date(stageData.startedAt).toLocaleString()}</span>}
                      {stageData.endedAt && <span>结束: {new Date(stageData.endedAt).toLocaleString()}</span>}
                      {stageData.evidenceCount > 0 && <span>证据: {stageData.evidenceCount}</span>}
                      {stageData.blockerReason && <span className="blocker">阻塞: {stageData.blockerReason}</span>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'evidence' && (
          <div className="evidence">
            {evidence.length === 0 ? (
              <div className="empty">暂无证据记录</div>
            ) : (
              evidence.map(ev => (
                <div key={ev.id} className="evidence-card">
                  <div className="evidence-header">
                    <span className={`type type-${ev.evidenceType}`}>{ev.evidenceType}</span>
                    <span className={`status status-${ev.status}`}>{ev.status}</span>
                  </div>
                  <h4>{ev.title}</h4>
                  <p>{ev.summary}</p>
                  <div className="evidence-meta">
                    <span>阶段: {STAGE_LABELS[ev.stageKey] || ev.stageKey}</span>
                    {ev.sourcePath && <span>路径: {ev.sourcePath}</span>}
                    <span>时间: {new Date(ev.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'rules' && (
          <div className="rules">
            {ruleHits.length === 0 ? (
              <div className="empty">暂无规则命中</div>
            ) : (
              ruleHits.map(rule => (
                <div key={rule.id} className={`rule-card ${rule.blocking ? 'blocking' : ''}`}>
                  <div className="rule-header">
                    <span className="rule-name">{rule.ruleName}</span>
                    {rule.blocking === 1 && <span className="blocking-badge">阻塞</span>}
                  </div>
                  <p>{rule.hitSummary}</p>
                  <div className="rule-meta">
                    <span>类型: {rule.ruleType}</span>
                    {rule.sourcePath && <span>路径: {rule.sourcePath}</span>}
                    <span>时间: {new Date(rule.detectedAt).toLocaleString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      <style>{`
        .feature-detail {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 20px;
        }
        .back-btn {
          padding: 8px 16px;
          background: #f0f0f0;
          border: none;
          border-radius: 6px;
          cursor: pointer;
        }
        .title-section {
          flex: 1;
        }
        .title-section h1 {
          margin: 0;
          font-size: 24px;
        }
        .feature-key {
          color: #666;
          font-size: 14px;
        }
        .meta {
          display: flex;
          gap: 10px;
        }
        .status, .risk {
          padding: 4px 12px;
          border-radius: 4px;
          font-size: 14px;
        }
        .status-active { background: #e6f7ff; color: #1890ff; }
        .status-completed { background: #f6ffed; color: #52c41a; }
        .status-blocked { background: #fff2f0; color: #ff4d4f; }
        .risk-high { background: #fff2f0; color: #ff4d4f; }
        .risk-medium { background: #fff7e6; color: #fa8c16; }
        .risk-low { background: #f6ffed; color: #52c41a; }
        .tabs {
          display: flex;
          border-bottom: 1px solid #e0e0e0;
          margin-bottom: 20px;
        }
        .tabs button {
          padding: 12px 20px;
          background: none;
          border: none;
          cursor: pointer;
          border-bottom: 2px solid transparent;
        }
        .tabs button.active {
          border-bottom-color: #1890ff;
          color: #1890ff;
        }
        .card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 20px;
        }
        .card h3 {
          margin-top: 0;
          margin-bottom: 16px;
        }
        .info-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }
        .info-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .info-item.full-width {
          grid-column: span 2;
        }
        .info-item label {
          color: #666;
          font-size: 14px;
        }
        .info-item .blocker {
          color: #ff4d4f;
        }
        .lifecycle-bar {
          display: flex;
          justify-content: space-between;
          padding: 20px 0;
        }
        .stage-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }
        .stage-dot {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #d9d9d9;
        }
        .stage-item.completed .stage-dot {
          background: #52c41a;
        }
        .stage-item.in_progress .stage-dot {
          background: #1890ff;
        }
        .stage-item.blocked .stage-dot {
          background: #ff4d4f;
        }
        .stage-label {
          font-size: 12px;
        }
        .lifecycle {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 16px;
        }
        .stage-card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 16px;
        }
        .stage-card.completed {
          border-left: 3px solid #52c41a;
        }
        .stage-card.in_progress {
          border-left: 3px solid #1890ff;
        }
        .stage-card.blocked {
          border-left: 3px solid #ff4d4f;
        }
        .stage-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }
        .stage-header h4 {
          margin: 0;
        }
        .stage-header select {
          padding: 4px 8px;
          border: 1px solid #d9d9d9;
          border-radius: 4px;
        }
        .stage-info {
          display: flex;
          flex-direction: column;
          gap: 4px;
          font-size: 12px;
          color: #666;
        }
        .stage-info .blocker {
          color: #ff4d4f;
        }
        .evidence, .rules {
          display: grid;
          gap: 16px;
        }
        .evidence-card, .rule-card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 16px;
        }
        .rule-card.blocking {
          border-left: 3px solid #ff4d4f;
        }
        .evidence-header {
          display: flex;
          gap: 8px;
          margin-bottom: 8px;
        }
        .type {
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 12px;
          background: #f0f0f0;
        }
        .rule-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }
        .rule-name {
          font-weight: 600;
        }
        .blocking-badge {
          background: #ff4d4f;
          color: white;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 12px;
        }
        .evidence h4, .rule-card h4 {
          margin: 0 0 8px;
        }
        .evidence-meta, .rule-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          font-size: 12px;
          color: #666;
          margin-top: 12px;
        }
        .empty {
          text-align: center;
          padding: 40px;
          color: #999;
        }
        .loading {
          text-align: center;
          padding: 40px;
        }
      `}</style>
    </div>
  );
}
