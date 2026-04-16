'use client';

import { useState, useEffect } from 'react';

interface Feature {
  id: string;
  featureKey: string;
  repositoryId: string;
  title: string;
  currentStage: string;
  status: string;
  riskLevel: string;
  figmaUrl: string;
  prUrl: string;
  useComponentLibrary: number;
  blockerSummary: string;
  sourcePath: string;
  repositoryName?: string;
  repositoryPath?: string;
  createdAt: string;
  updatedAt: string;
}

interface Repository {
  id: string;
  repoKey: string;
  name: string;
  path: string;
  projectType: string;
  useComponentLibrary: number;
  scanEnabled: number;
  lastScannedAt: string;
}

export default function Home() {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [activeTab, setActiveTab] = useState('features');
  const [loading, setLoading] = useState(true);

  // Stats
  const stats = {
    total: features.length,
    active: features.filter(f => f.status === 'active').length,
    blocked: features.filter(f => f.status === 'blocked').length,
    done: features.filter(f => f.status === 'done').length,
  };

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [featuresRes, reposRes] = await Promise.all([
        fetch('/api/features'),
        fetch('/api/repositories'),
      ]);
      const featuresData = await featuresRes.json();
      const reposData = await reposRes.json();
      setFeatures(Array.isArray(featuresData) ? featuresData : []);
      setRepositories(Array.isArray(reposData) ? reposData : []);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
    setLoading(false);
  }

  const stageOrder = ['requirement', 'design', 'implementation', 'local_verify', 'browser_verify', 'merge', 'handoff'];

  function getStageProgress(stage: string) {
    const currentIndex = stageOrder.indexOf(stage);
    return stageOrder.map((s, i) => ({
      stage: s,
      status: i < currentIndex ? 'completed' : i === currentIndex ? 'current' : 'pending',
    }));
  }

  const stageLabels: Record<string, string> = {
    'requirement': '需求',
    'design': '设计',
    'implementation': '实现',
    'local_verify': '本地验证',
    'browser_verify': '浏览器验证',
    'merge': '合并',
    'handoff': '交付',
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>🛠️ Harness 控制面</h1>
        <span style={{ color: '#64748b', fontSize: '0.875rem' }}>
          {repositories.length} 仓库 · {features.length} Features
        </span>
      </header>

      <main className="main-content">
        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card primary">
            <h3>总 Features</h3>
            <div className="value">{stats.total}</div>
          </div>
          <div className="stat-card success">
            <h3>进行中</h3>
            <div className="value">{stats.active}</div>
          </div>
          <div className="stat-card warning">
            <h3>被阻塞</h3>
            <div className="value">{stats.blocked}</div>
          </div>
          <div className="stat-card">
            <h3>已完成</h3>
            <div className="value">{stats.done}</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <div className={`tab ${activeTab === 'features' ? 'active' : ''}`} onClick={() => setActiveTab('features')}>
            Features
          </div>
          <div className={`tab ${activeTab === 'repositories' ? 'active' : ''}`} onClick={() => setActiveTab('repositories')}>
            仓库
          </div>
          <div className={`tab ${activeTab === 'lifecycle' ? 'active' : ''}`} onClick={() => setActiveTab('lifecycle')}>
            生命周期
          </div>
        </div>

        {/* Features Tab */}
        {activeTab === 'features' && (
          <div>
            {loading ? (
              <p>加载中...</p>
            ) : features.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
                <p>暂无 Features</p>
              </div>
            ) : (
              <table className="features-table">
                <thead>
                  <tr>
                    <th>Feature</th>
                    <th>仓库</th>
                    <th>阶段</th>
                    <th>状态</th>
                    <th>风险</th>
                    <th>阻塞原因</th>
                  </tr>
                </thead>
                <tbody>
                  {features.map((feature) => (
                    <tr key={feature.id}>
                      <td>
                        <strong>{feature.title}</strong>
                        <br />
                        <small style={{ color: '#64748b' }}>{feature.featureKey}</small>
                      </td>
                      <td>{feature.repositoryName || feature.repositoryId}</td>
                      <td>
                        <div className="stage-indicator">
                          {getStageProgress(feature.currentStage).map((s, i) => (
                            <span
                              key={s.stage}
                              className={`stage-dot ${s.status}`}
                              title={`${stageLabels[s.stage] || s.stage}`}
                            />
                          ))}
                        </div>
                        <small style={{ color: '#64748b' }}>
                          {stageLabels[feature.currentStage] || feature.currentStage}
                        </small>
                      </td>
                      <td>
                        <span className={`badge ${feature.status}`}>{feature.status}</span>
                      </td>
                      <td>
                        <span style={{ 
                          color: feature.riskLevel === 'high' ? '#ef4444' : 
                                 feature.riskLevel === 'medium' ? '#f59e0b' : '#22c55e' 
                        }}>
                          {feature.riskLevel}
                        </span>
                      </td>
                      <td style={{ color: '#ef4444', fontSize: '0.875rem' }}>
                        {feature.blockerSummary || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Repositories Tab */}
        {activeTab === 'repositories' && (
          <div>
            {repositories.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
                <p>暂无仓库数据</p>
              </div>
            ) : (
              <div className="component-grid">
                {repositories.map((repo) => (
                  <div key={repo.id} className="component-card">
                    <h4>{repo.name}</h4>
                    <div className="category">{repo.repoKey}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.75rem' }}>
                      {repo.path}
                    </div>
                    <div className="tags">
                      <span className="tag">{repo.projectType}</span>
                      {repo.useComponentLibrary === 1 && <span className="tag recommended">组件库</span>}
                      <span className="tag">扫描 {repo.scanEnabled === 1 ? '启用' : '禁用'}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Lifecycle Tab */}
        {activeTab === 'lifecycle' && (
          <div style={{ padding: '2rem', background: '#f8fafc', borderRadius: '8px' }}>
            <h3 style={{ marginBottom: '1rem' }}>生命周期阶段</h3>
            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
              {stageOrder.map((stage, i) => {
                const stageFeatures = features.filter(f => f.currentStage === stage);
                return (
                  <div key={stage} style={{ 
                    padding: '1rem 1.5rem', 
                    background: '#fff', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    minWidth: '150px',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ 
                        width: '24px', 
                        height: '24px', 
                        borderRadius: '50%', 
                        background: stageFeatures.length > 0 ? '#2563eb' : '#e2e8f0',
                        color: stageFeatures.length > 0 ? '#fff' : '#64748b',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                      }}>{i + 1}</span>
                      <strong>{stageLabels[stage] || stage}</strong>
                    </div>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#64748b' }}>
                      {stageFeatures.length} 个进行中
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
