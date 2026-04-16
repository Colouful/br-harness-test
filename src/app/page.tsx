"use client"

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Stats {
  features: number;
  repositories: number;
  scans: number;
  rules: number;
}

const navItems = [
  { href: '/', label: '控制台', icon: '📊' },
  { href: '/features', label: 'Features', icon: '🎯' },
  { href: '/repositories', label: '仓库', icon: '📦' },
  { href: '/scans', label: '扫描记录', icon: '🔍' },
  { href: '/rules', label: 'PR Gate', icon: '🚧' },
  { href: '/components', label: '组件复用', icon: '🔄' },
];

export default function Home() {
  const [stats, setStats] = useState<Stats>({
    features: 0,
    repositories: 0,
    scans: 0,
    rules: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [featuresRes, reposRes, scansRes, rulesRes] = await Promise.all([
        fetch('/api/features'),
        fetch('/api/repositories'),
        fetch('/api/scans'),
        fetch('/api/rules')
      ]);
      
      const [features, repositories, scans, rules] = await Promise.all([
        featuresRes.json(),
        reposRes.json(),
        scansRes.json(),
        rulesRes.json()
      ]);
      
      setStats({
        features: features.length,
        repositories: repositories.length,
        scans: scans.length,
        rules: rules.length
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="logo">
          <h1>Harness</h1>
          <span className="version">V1</span>
        </div>
        <nav className="nav">
          {navItems.map(item => (
            <Link key={item.href} href={item.href} className="nav-item">
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="env-badge">
            <span className="env-label">环境</span>
            <span className="env-value">development</span>
          </div>
        </div>
      </aside>
      
      <main className="main-content">
        <header className="page-header">
          <h2>控制台</h2>
          <span className="time">{new Date().toLocaleString('zh-CN')}</span>
        </header>
        
        <div className="content">
          {loading ? (
            <div className="loading">加载中...</div>
          ) : (
            <>
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">🎯</div>
                  <div className="stat-info">
                    <div className="stat-value">{stats.features}</div>
                    <div className="stat-label">Features</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">📦</div>
                  <div className="stat-info">
                    <div className="stat-value">{stats.repositories}</div>
                    <div className="stat-label">仓库</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">🔍</div>
                  <div className="stat-info">
                    <div className="stat-value">{stats.scans}</div>
                    <div className="stat-label">扫描记录</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">🚧</div>
                  <div className="stat-info">
                    <div className="stat-value">{stats.rules}</div>
                    <div className="stat-label">PR Gate 命中</div>
                  </div>
                </div>
              </div>
              
              <div className="cards-row">
                <div className="card">
                  <h3>📘 OpenSpec 生命周期</h3>
                  <div className="lifecycle-flow">
                    {['requirement', 'design', 'implementation', 'local_verify', 'browser_verify', 'merge', 'handoff'].map((stage, i) => (
                      <div key={stage} className="stage">
                        <div className="stage-dot"></div>
                        <span className="stage-name">{stage}</span>
                        {i < 6 && <div className="stage-line"></div>}
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="card">
                  <h3>🔗 快速链接</h3>
                  <div className="quick-links">
                    <Link href="/features" className="quick-link">
                      <span>🎯</span> Features 管理
                    </Link>
                    <Link href="/repositories" className="quick-link">
                      <span>📦</span> 仓库管理
                    </Link>
                    <Link href="/scans" className="quick-link">
                      <span>🔍</span> 扫描历史
                    </Link>
                    <Link href="/rules" className="quick-link">
                      <span>🚧</span> PR Gate 规则
                    </Link>
                    <Link href="/components" className="quick-link">
                      <span>🔄</span> 组件复用
                    </Link>
                  </div>
                </div>
              </div>
              
              <div className="cards-row">
                <div className="card wide">
                  <h3>📚 规范文档</h3>
                  <div className="docs-grid">
                    <a href="/openspec/specs/proposal.md" target="_blank" className="doc-link">
                      <span className="doc-icon">📝</span>
                      <div className="doc-info">
                        <div className="doc-title">Proposal 模板</div>
                        <div className="doc-desc">需求分析文档</div>
                      </div>
                    </a>
                    <a href="/openspec/specs/design.md" target="_blank" className="doc-link">
                      <span className="doc-icon">🎨</span>
                      <div className="doc-info">
                        <div className="doc-title">Design 模板</div>
                        <div className="doc-desc">技术设计文档</div>
                      </div>
                    </a>
                    <a href="/openspec/specs/tasks.md" target="_blank" className="doc-link">
                      <span className="doc-icon">✅</span>
                      <div className="doc-info">
                        <div className="doc-title">Tasks 模板</div>
                        <div className="doc-desc">任务清单</div>
                      </div>
                    </a>
                    <a href="/openspec/specs/verification.md" target="_blank" className="doc-link">
                      <span className="doc-icon">🔬</span>
                      <div className="doc-info">
                        <div className="doc-title">Verification 模板</div>
                        <div className="doc-desc">验证报告</div>
                      </div>
                    </a>
                    <a href="/openspec/specs/handoff.md" target="_blank" className="doc-link">
                      <span className="doc-icon">📤</span>
                      <div className="doc-info">
                        <div className="doc-title">Handoff 模板</div>
                        <div className="doc-desc">交付文档</div>
                      </div>
                    </a>
                    <a href="/docs/PR-GATE-RULES.md" target="_blank" className="doc-link">
                      <span className="doc-icon">🚧</span>
                      <div className="doc-info">
                        <div className="doc-title">PR Gate 规则</div>
                        <div className="doc-desc">质量门禁</div>
                      </div>
                    </a>
                    <a href="/docs/COMPONENT-CATALOG-SPEC.md" target="_blank" className="doc-link">
                      <span className="doc-icon">🔄</span>
                      <div className="doc-info">
                        <div className="doc-title">组件库 Catalog</div>
                        <div className="doc-desc">复用规范</div>
                      </div>
                    </a>
                    <a href="/docs/PILOT-REPO-INTEGRATION.md" target="_blank" className="doc-link">
                      <span className="doc-icon">📚</span>
                      <div className="doc-info">
                        <div className="doc-title">接入说明</div>
                        <div className="doc-desc">试点仓库</div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
