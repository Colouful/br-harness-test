"use client"

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Feature {
  id: string;
  featureKey: string;
  repositoryId: string;
  title: string;
  currentStage: string;
  status: string;
  riskLevel: string;
  useComponentLibrary: number;
  repositoryName?: string;
  createdAt: string;
  updatedAt: string;
}

interface Repository {
  id: string;
  repoKey: string;
  name: string;
  path: string;
  projectType: string;
}

const STAGES = ['requirement', 'design', 'implementation', 'local_verify', 'browser_verify', 'merge', 'handoff'];

const STAGE_LABELS: Record<string, string> = {
  requirement: '需求',
  design: '设计',
  implementation: '开发',
  local_verify: '本地验证',
  browser_verify: '浏览器验证',
  merge: '合并',
  handoff: '交付'
};

export default function FeaturesPage() {
  const router = useRouter();
  const [features, setFeatures] = useState<Feature[]>([]);
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    repositoryId: '',
    projectType: 'frontend-admin',
    useComponentLibrary: false,
    riskLevel: 'medium'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [featuresRes, reposRes] = await Promise.all([
        fetch('/api/features'),
        fetch('/api/repositories')
      ]);
      const featuresData = await featuresRes.json();
      const reposData = await reposRes.json();
      setFeatures(featuresData);
      setRepositories(reposData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/features', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: `feat-${Date.now()}`,
          title: formData.title,
          repositoryId: formData.repositoryId,
          project_type: formData.projectType,
          use_component_library: formData.useComponentLibrary ? 1 : 0,
          risk_level: formData.riskLevel
        })
      });
      setShowForm(false);
      setFormData({
        title: '',
        repositoryId: '',
        projectType: 'frontend-admin',
        useComponentLibrary: false,
        riskLevel: 'medium'
      });
      fetchData();
    } catch (error) {
      console.error('Error creating feature:', error);
    }
  };

  const getStageProgress = (currentStage: string) => {
    const currentIndex = STAGES.indexOf(currentStage);
    return ((currentIndex + 1) / STAGES.length) * 100;
  };

  if (loading) {
    return <div className="container"><div className="loading">加载中...</div></div>;
  }

  return (
    <div className="features-page">
      <header className="header">
        <h1>Features 管理</h1>
        <button className="primary-btn" onClick={() => setShowForm(!showForm)}>
          {showForm ? '取消' : '+ 创建 Feature'}
        </button>
      </header>

      {showForm && (
        <div className="form-card">
          <h3>创建新 Feature</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>标题 *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="输入 Feature 标题"
                required
              />
            </div>
            <div className="form-group">
              <label>仓库 *</label>
              <select
                value={formData.repositoryId}
                onChange={(e) => setFormData({ ...formData, repositoryId: e.target.value })}
                required
              >
                <option value="">选择仓库</option>
                {repositories.map(repo => (
                  <option key={repo.id} value={repo.id}>{repo.name}</option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>项目类型</label>
                <select
                  value={formData.projectType}
                  onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                >
                  <option value="frontend-admin">前端管理台</option>
                  <option value="frontend-consumer">前端消费者</option>
                  <option value="backend-api">后端 API</option>
                </select>
              </div>
              <div className="form-group">
                <label>风险等级</label>
                <select
                  value={formData.riskLevel}
                  onChange={(e) => setFormData({ ...formData, riskLevel: e.target.value })}
                >
                  <option value="low">低</option>
                  <option value="medium">中</option>
                  <option value="high">高</option>
                </select>
              </div>
            </div>
            <div className="form-group checkbox">
              <label>
                <input
                  type="checkbox"
                  checked={formData.useComponentLibrary}
                  onChange={(e) => setFormData({ ...formData, useComponentLibrary: e.target.checked })}
                />
                使用组件库
              </label>
            </div>
            <button type="submit" className="submit-btn">创建</button>
          </form>
        </div>
      )}

      <div className="features-grid">
        {features.length === 0 ? (
          <div className="empty">
            <p>暂无 Feature</p>
            <p className="hint">点击上方按钮创建第一个 Feature</p>
          </div>
        ) : (
          features.map(feature => (
            <div
              key={feature.id}
              className="feature-card"
              onClick={() => router.push(`/feature/${feature.id}`)}
            >
              <div className="feature-header">
                <h3>{feature.title}</h3>
                <span className="feature-key">{feature.featureKey}</span>
              </div>
              <div className="feature-meta">
                <span className="repo">{feature.repositoryName || '-'}</span>
                <span className={`status status-${feature.status}`}>{feature.status}</span>
                <span className={`risk risk-${feature.riskLevel}`}>{feature.riskLevel}</span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress"
                  style={{ width: `${getStageProgress(feature.currentStage)}%` }}
                ></div>
              </div>
              <div className="stage-labels">
                {STAGES.map(stage => (
                  <span
                    key={stage}
                    className={`stage-label ${feature.currentStage === stage ? 'active' : ''}`}
                  >
                    {STAGE_LABELS[stage]}
                  </span>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      <style>{`
        .features-page {
          max-width: 1400px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }
        .header h1 {
          margin: 0;
        }
        .primary-btn {
          padding: 10px 20px;
          background: #1890ff;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
        }
        .form-card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 24px;
          margin-bottom: 24px;
        }
        .form-card h3 {
          margin-top: 0;
          margin-bottom: 20px;
        }
        .form-group {
          margin-bottom: 16px;
        }
        .form-group label {
          display: block;
          margin-bottom: 6px;
          font-weight: 500;
        }
        .form-group input[type="text"],
        .form-group select {
          width: 100%;
          padding: 8px 12px;
          border: 1px solid #d9d9d9;
          border-radius: 6px;
          font-size: 14px;
        }
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        .form-group.checkbox label {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
        }
        .submit-btn {
          padding: 10px 24px;
          background: #52c41a;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
        }
        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
          gap: 20px;
        }
        .feature-card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 20px;
          cursor: pointer;
          transition: box-shadow 0.2s;
        }
        .feature-card:hover {
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        .feature-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 12px;
        }
        .feature-header h3 {
          margin: 0;
          font-size: 16px;
          flex: 1;
        }
        .feature-key {
          font-size: 12px;
          color: #999;
          background: #f5f5f5;
          padding: 2px 8px;
          border-radius: 4px;
        }
        .feature-meta {
          display: flex;
          gap: 8px;
          margin-bottom: 16px;
          font-size: 12px;
        }
        .repo {
          color: #666;
        }
        .status, .risk {
          padding: 2px 8px;
          border-radius: 4px;
        }
        .status-active { background: #e6f7ff; color: #1890ff; }
        .status-completed { background: #f6ffed; color: #52c41a; }
        .risk-high { background: #fff2f0; color: #ff4d4f; }
        .risk-medium { background: #fff7e6; color: #fa8c16; }
        .risk-low { background: #f6ffed; color: #52c41a; }
        .progress-bar {
          height: 4px;
          background: #f0f0f0;
          border-radius: 2px;
          margin-bottom: 8px;
          overflow: hidden;
        }
        .progress {
          height: 100%;
          background: linear-gradient(90deg, #1890ff, #52c41a);
          transition: width 0.3s;
        }
        .stage-labels {
          display: flex;
          justify-content: space-between;
        }
        .stage-label {
          font-size: 10px;
          color: #999;
        }
        .stage-label.active {
          color: #1890ff;
          font-weight: 600;
        }
        .empty {
          grid-column: 1 / -1;
          text-align: center;
          padding: 60px 20px;
          color: #999;
        }
        .empty .hint {
          font-size: 14px;
          margin-top: 8px;
        }
        .loading {
          text-align: center;
          padding: 60px;
        }
      `}</style>
    </div>
  );
}
