"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function FeatureDetail() {
  const params = useParams();
  const router = useRouter();
  const featureId = params.id as string;

  const [feature, setFeature] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (featureId) {
      fetchFeature();
    }
  }, [featureId]);

  const fetchFeature = async () => {
    try {
      const res = await fetch(`/api/harness/features/${featureId}`);
      const data = await res.json();
      setFeature(data);
    } catch (error) {
      console.error('Error fetching feature:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">加载中...</div>;
  }

  if (!feature) {
    return <div className="error">Feature 未找到</div>;
  }

  return (
    <div className="feature-detail">
      <header className="page-header">
        <button onClick={() => router.back()} className="back-btn">← 返回</button>
        <div>
          <h1>{feature.title}</h1>
          <span className="feature-id">{feature.id}</span>
        </div>
      </header>

      <div className="content-grid">
        <div className="main-section">
          <div className="card">
            <h3>基本信息</h3>
            <div className="info-grid">
              <InfoItem label="仓库" value={feature.repo} />
              <InfoItem label="项目类型" value={feature.projectType} />
              <InfoItem label="当前阶段" value={feature.currentStage} />
              <InfoItem label="状态" value={feature.status} />
              <InfoItem label="风险等级" value={feature.riskLevel} />
              <InfoItem label="负责人" value={feature.owner} />
              <InfoItem label="使用组件库" value={feature.useComponentLibrary ? '✅ 是' : '❌ 否'} />
              {feature.figmaUrl && (
                <InfoItem
                  label="Figma"
                  value={<a href={feature.figmaUrl} target="_blank" rel="noopener noreferrer">查看设计稿</a>}
                />
              )}
            </div>
          </div>

          <div className="card">
            <h3>生命周期</h3>
            <div className="lifecycle-timeline">
              {feature.lifecycle?.map((stage: any, index: number) => (
                <div key={stage.stage} className={`timeline-item ${stage.status}`}>
                  <div className="timeline-dot"></div>
                  <div className="timeline-content">
                    <div className="timeline-header">
                      <span className="stage-name">{formatStageName(stage.stage)}</span>
                      <span className={`stage-status status-${stage.status}`}>{stage.status}</span>
                    </div>
                    {stage.startedAt && (
                      <div className="timeline-time">
                        {new Date(stage.startedAt).toLocaleString()}
                      </div>
                    )}
                    {stage.blockerReason && (
                      <div className="blocker-reason">⚠️ {stage.blockerReason}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="sidebar">
          <div className="card">
            <h3>统计信息</h3>
            <div className="stats-list">
              <StatItem label="Gate 命中数" value={feature.gateHitCount} />
              <StatItem label="Review Trigger" value={feature.reviewTriggerCount} />
              <StatItem label="验证通过率" value={`${(feature.verificationPassRate * 100).toFixed(0)}%`} />
              <StatItem
                label="重复实现风险"
                value={feature.duplicateImplementationRisk ? '⚠️ 是' : '✅ 否'}
              />
            </div>
          </div>

          {feature.blockerSummary && (
            <div className="card blocker-card">
              <h3>🚫 阻塞原因</h3>
              <p>{feature.blockerSummary}</p>
            </div>
          )}

          <div className="card">
            <h3>证据记录</h3>
            <div className="evidence-list">
              {feature.lifecycle?.flatMap((stage: any) => stage.evidenceIds || []).map((evidenceId: string, i: number) => (
                <div key={i} className="evidence-item">
                  <span className="evidence-icon">📄</span>
                  <span className="evidence-id">{evidenceId}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .feature-detail {
          max-width: 1200px;
          margin: 0 auto;
          padding: 24px;
        }
        .page-header {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 24px;
        }
        .back-btn {
          padding: 8px 16px;
          background: #f0f0f0;
          border: none;
          border-radius: 6px;
          cursor: pointer;
        }
        .page-header h1 {
          margin: 0;
          font-size: 24px;
        }
        .feature-id {
          color: #999;
          font-size: 14px;
          font-family: monospace;
        }
        .content-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 24px;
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
          font-size: 16px;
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
        .info-label {
          color: #666;
          font-size: 12px;
        }
        .info-value {
          font-size: 14px;
        }
        .lifecycle-timeline {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .timeline-item {
          display: flex;
          gap: 12px;
          position: relative;
        }
        .timeline-dot {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #d9d9d9;
          flex-shrink: 0;
          margin-top: 4px;
        }
        .timeline-item.passed .timeline-dot {
          background: #52c41a;
        }
        .timeline-item.in_progress .timeline-dot {
          background: #1890ff;
        }
        .timeline-item.blocked .timeline-dot {
          background: #ff4d4f;
        }
        .timeline-content {
          flex: 1;
        }
        .timeline-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 4px;
        }
        .stage-name {
          font-weight: 500;
        }
        .stage-status {
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 12px;
        }
        .stage-status.status-passed { background: #f6ffed; color: #52c41a; }
        .stage-status.status-in_progress { background: #e6f7ff; color: #1890ff; }
        .stage-status.status-blocked { background: #fff2f0; color: #ff4d4f; }
        .stage-status.status-not_started { background: #f5f5f5; color: #999; }
        .timeline-time {
          font-size: 12px;
          color: #999;
        }
        .blocker-reason {
          color: #ff4d4f;
          font-size: 12px;
          margin-top: 4px;
        }
        .stats-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .stat-item {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid #f0f0f0;
        }
        .stat-label {
          color: #666;
        }
        .stat-value {
          font-weight: 500;
        }
        .blocker-card {
          background: #fff2f0;
          border-color: #ffccc7;
        }
        .blocker-card p {
          margin: 0;
          color: #ff4d4f;
        }
        .evidence-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .evidence-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px;
          background: #fafafa;
          border-radius: 4px;
        }
        .evidence-icon {
          font-size: 16px;
        }
        .evidence-id {
          font-size: 12px;
          font-family: monospace;
        }
        .loading, .error {
          text-align: center;
          padding: 60px;
        }
        .error {
          color: #ff4d4f;
        }
      `}</style>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: any }) {
  return (
    <div className="info-item">
      <span className="info-label">{label}</span>
      <span className="info-value">{value}</span>
    </div>
  );
}

function StatItem({ label, value }: { label: string; value: any }) {
  return (
    <div className="stat-item">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
    </div>
  );
}

function formatStageName(stage: string): string {
  const names: Record<string, string> = {
    requirement_definition: '需求定义',
    design_decision: '设计决策',
    implementation: '编码实现',
    local_verify: '本地验证',
    browser_verify: '浏览器验证',
    code_review: '代码评审',
    pr_gate: 'PR 门禁',
    merge_integration: '合并集成'
  };
  return names[stage] || stage;
}
