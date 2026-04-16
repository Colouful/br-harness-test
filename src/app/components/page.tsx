"use client"

import { useState, useEffect } from 'react';

interface ComponentPlan {
  id: string;
  featureId: string;
  enabled: number;
  recommendedComponentsJson: string;
  actualComponentsJson: string;
  missingCapabilitiesJson: string;
  duplicateImplementationRisk: number;
  riskReason?: string;
  featureTitle?: string;
}

export default function ComponentsPage() {
  const [plans, setPlans] = useState<ComponentPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const res = await fetch('/api/components');
      const data = await res.json();
      setPlans(data);
    } catch (error) {
      console.error('Error fetching component plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const parseJson = (json: string) => {
    try {
      return JSON.parse(json) || [];
    } catch {
      return [];
    }
  };

  const stats = {
    total: plans.length,
    enabled: plans.filter(p => p.enabled === 1).length,
    risk: plans.filter(p => p.duplicateImplementationRisk === 1).length
  };

  if (loading) {
    return <div className="container"><div className="loading">加载中...</div></div>;
  }

  return (
    <div className="components-page">
      <header className="header">
        <h1>组件复用计划</h1>
      </header>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">总计</div>
        </div>
        <div className="stat-card enabled">
          <div className="stat-value">{stats.enabled}</div>
          <div className="stat-label">已启用</div>
        </div>
        <div className="stat-card risk">
          <div className="stat-value">{stats.risk}</div>
          <div className="stat-label">存在风险</div>
        </div>
      </div>

      <div className="info-card">
        <h3>📘 组件复用策略说明</h3>
        <ul>
          <li><strong>recommendedComponents:</strong> 设计阶段推荐的复用组件列表</li>
          <li><strong>actualComponents:</strong> 实际使用的组件列表</li>
          <li><strong>missingCapabilities:</strong> 组件库无法满足的能力缺口</li>
          <li><strong>duplicateImplementationRisk:</strong> 是否存在重复实现风险</li>
        </ul>
      </div>

      <div className="plans-list">
        {plans.length === 0 ? (
          <div className="empty">暂无组件复用计划</div>
        ) : (
          plans.map(plan => {
            const recommended = parseJson(plan.recommendedComponentsJson);
            const actual = parseJson(plan.actualComponentsJson);
            const missing = parseJson(plan.missingCapabilitiesJson);
            
            return (
              <div key={plan.id} className={`plan-card ${plan.duplicateImplementationRisk ? 'risk' : ''}`}>
                <div className="plan-header">
                  <h4>{plan.featureTitle || plan.featureId}</h4>
                  <div className="badges">
                    {plan.enabled === 1 ? (
                      <span className="badge enabled">已启用</span>
                    ) : (
                      <span className="badge disabled">未启用</span>
                    )}
                    {plan.duplicateImplementationRisk === 1 && (
                      <span className="badge risk">⚠️ 重复风险</span>
                    )}
                  </div>
                </div>
                
                {plan.riskReason && (
                  <div className="risk-reason">⚠️ {plan.riskReason}</div>
                )}

                <div className="components-section">
                  <div className="component-group">
                    <h5>✅ 推荐组件</h5>
                    {recommended.length === 0 ? (
                      <span className="empty-text">无</span>
                    ) : (
                      <div className="component-tags">
                        {recommended.map((comp: string, i: number) => (
                          <span key={i} className="tag recommended">{comp}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div className="component-group">
                    <h5>📦 实际使用</h5>
                    {actual.length === 0 ? (
                      <span className="empty-text">无</span>
                    ) : (
                      <div className="component-tags">
                        {actual.map((comp: string, i: number) => (
                          <span key={i} className="tag actual">{comp}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div className="component-group">
                    <h5>🔴 缺失能力</h5>
                    {missing.length === 0 ? (
                      <span className="empty-text">无</span>
                    ) : (
                      <div className="component-tags">
                        {missing.map((cap: string, i: number) => (
                          <span key={i} className="tag missing">{cap}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <style>{`
        .components-page {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          margin-bottom: 24px;
        }
        .header h1 { margin: 0; }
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
        .stat-card.enabled { border-left: 3px solid #52c41a; }
        .stat-card.risk { border-left: 3px solid #ff4d4f; }
        .stat-value { font-size: 32px; font-weight: 600; }
        .stat-card.enabled .stat-value { color: #52c41a; }
        .stat-card.risk .stat-value { color: #ff4d4f; }
        .stat-label { color: #666; font-size: 14px; margin-top: 4px; }
        .info-card {
          background: #e6f7ff;
          border: 1px solid #91d5ff;
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 24px;
        }
        .info-card h3 { margin: 0 0 12px; font-size: 16px; }
        .info-card ul { margin: 0; padding-left: 20px; }
        .info-card li { margin-bottom: 4px; color: #333; }
        .plans-list {
          display: grid;
          gap: 16px;
        }
        .plan-card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 20px;
        }
        .plan-card.risk {
          border-left: 3px solid #ff4d4f;
        }
        .plan-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }
        .plan-header h4 { margin: 0; }
        .badges {
          display: flex;
          gap: 8px;
        }
        .badge {
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 12px;
        }
        .badge.enabled { background: #f6ffed; color: #52c41a; }
        .badge.disabled { background: #f5f5f5; color: #999; }
        .badge.risk { background: #fff2f0; color: #ff4d4f; }
        .risk-reason {
          background: #fff2f0;
          color: #ff4d4f;
          padding: 8px 12px;
          border-radius: 4px;
          margin-bottom: 16px;
          font-size: 14px;
        }
        .components-section {
          display: grid;
          gap: 16px;
        }
        .component-group h5 {
          margin: 0 0 8px;
          font-size: 14px;
          color: #666;
        }
        .component-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .tag {
          padding: 4px 12px;
          border-radius: 4px;
          font-size: 13px;
        }
        .tag.recommended { background: #f6ffed; color: #52c41a; }
        .tag.actual { background: #e6f7ff; color: #1890ff; }
        .tag.missing { background: #fff2f0; color: #ff4d4f; }
        .empty-text { color: #999; font-size: 14px; }
        .empty { text-align: center; padding: 60px 20px; color: #999; }
        .loading { text-align: center; padding: 60px; }
      `}</style>
    </div>
  );
}
