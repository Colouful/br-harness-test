"use client"

import { useState, useEffect } from 'react';

interface Repository {
  id: string;
  repoKey: string;
  name: string;
  path: string;
  projectType: string;
  useComponentLibrary: number;
  scanEnabled: number;
  lastScannedAt?: string;
  createdAt: string;
}

export default function RepositoriesPage() {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    repoKey: '',
    name: '',
    path: '',
    projectType: 'frontend-admin',
    useComponentLibrary: false,
    scanEnabled: true
  });

  useEffect(() => {
    fetchRepositories();
  }, []);

  const fetchRepositories = async () => {
    try {
      const res = await fetch('/api/repositories');
      const data = await res.json();
      setRepositories(data);
    } catch (error) {
      console.error('Error fetching repositories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/repositories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: `repo-${Date.now()}`,
          ...formData,
          useComponentLibrary: formData.useComponentLibrary ? 1 : 0,
          scanEnabled: formData.scanEnabled ? 1 : 0
        })
      });
      setShowForm(false);
      setFormData({
        repoKey: '',
        name: '',
        path: '',
        projectType: 'frontend-admin',
        useComponentLibrary: false,
        scanEnabled: true
      });
      fetchRepositories();
    } catch (error) {
      console.error('Error creating repository:', error);
    }
  };

  if (loading) {
    return <div className="container"><div className="loading">加载中...</div></div>;
  }

  return (
    <div className="repos-page">
      <header className="header">
        <h1>仓库管理</h1>
        <button className="primary-btn" onClick={() => setShowForm(!showForm)}>
          {showForm ? '取消' : '+ 添加仓库'}
        </button>
      </header>

      {showForm && (
        <div className="form-card">
          <h3>添加新仓库</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>仓库 Key *</label>
                <input
                  type="text"
                  value={formData.repoKey}
                  onChange={(e) => setFormData({ ...formData, repoKey: e.target.value })}
                  placeholder="e.g., my-project"
                  required
                />
              </div>
              <div className="form-group">
                <label>仓库名称 *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., 我的项目"
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>仓库路径 *</label>
              <input
                type="text"
                value={formData.path}
                onChange={(e) => setFormData({ ...formData, path: e.target.value })}
                placeholder="/path/to/project"
                required
              />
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
                  <option value="fullstack">全栈</option>
                </select>
              </div>
              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.useComponentLibrary}
                    onChange={(e) => setFormData({ ...formData, useComponentLibrary: e.target.checked })}
                  />
                  使用组件库
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={formData.scanEnabled}
                    onChange={(e) => setFormData({ ...formData, scanEnabled: e.target.checked })}
                  />
                  启用扫描
                </label>
              </div>
            </div>
            <button type="submit" className="submit-btn">添加仓库</button>
          </form>
        </div>
      )}

      <div className="repos-grid">
        {repositories.length === 0 ? (
          <div className="empty">
            <p>暂无仓库</p>
            <p className="hint">点击上方按钮添加第一个仓库</p>
          </div>
        ) : (
          repositories.map(repo => (
            <div key={repo.id} className="repo-card">
              <div className="repo-header">
                <h3>{repo.name}</h3>
                <span className="repo-key">{repo.repoKey}</span>
              </div>
              <div className="repo-path">{repo.path}</div>
              <div className="repo-meta">
                <span className="badge">{repo.projectType}</span>
                {repo.useComponentLibrary === 1 && <span className="badge library">组件库</span>}
                {repo.scanEnabled === 1 ? (
                  <span className="badge enabled">扫描启用</span>
                ) : (
                  <span className="badge disabled">扫描禁用</span>
                )}
              </div>
              {repo.lastScannedAt && (
                <div className="last-scan">
                  上次扫描: {new Date(repo.lastScannedAt).toLocaleString()}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <style>{`
        .repos-page {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }
        .header h1 { margin: 0; }
        .primary-btn {
          padding: 10px 20px;
          background: #1890ff;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
        }
        .form-card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 24px;
          margin-bottom: 24px;
        }
        .form-card h3 { margin-top: 0; margin-bottom: 20px; }
        .form-group { margin-bottom: 16px; }
        .form-group label { display: block; margin-bottom: 6px; font-weight: 500; }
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
        .checkbox-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .checkbox-group label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: normal;
          cursor: pointer;
        }
        .submit-btn {
          padding: 10px 24px;
          background: #52c41a;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
        }
        .repos-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 16px;
        }
        .repo-card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 20px;
        }
        .repo-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 8px;
        }
        .repo-header h3 { margin: 0; font-size: 16px; }
        .repo-key {
          font-size: 12px;
          background: #f5f5f5;
          padding: 2px 8px;
          border-radius: 4px;
          color: #666;
        }
        .repo-path {
          font-family: monospace;
          font-size: 12px;
          color: #666;
          margin-bottom: 12px;
          word-break: break-all;
        }
        .repo-meta {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .badge {
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 12px;
          background: #f5f5f5;
          color: #666;
        }
        .badge.library { background: #e6f7ff; color: #1890ff; }
        .badge.enabled { background: #f6ffed; color: #52c41a; }
        .badge.disabled { background: #f5f5f5; color: #999; }
        .last-scan {
          margin-top: 12px;
          font-size: 12px;
          color: #999;
        }
        .empty {
          grid-column: 1 / -1;
          text-align: center;
          padding: 60px 20px;
          color: #999;
        }
        .empty .hint { font-size: 14px; margin-top: 8px; }
        .loading { text-align: center; padding: 60px; }
      `}</style>
    </div>
  );
}
