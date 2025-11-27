import { useState, useEffect, useCallback, useRef } from 'react'
import './App.css'

function App() {
  const [repos, setRepos] = useState([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const observerTarget = useRef(null)

  // Fetch repositories from GitHub API
  const fetchRepos = useCallback(async (pageNum = 1) => {
    if (loading) return

    setLoading(true)
    try {
      const baseUrl = 'https://api.github.com/search/repositories?q=created:>2024-07-15&sort=stars&order=desc'
      const url = pageNum === 1 
        ? baseUrl 
        : `${baseUrl}&page=${pageNum}`
      
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/vnd.github.v3+json'
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch repositories')
      }

      const data = await response.json()
      
      if (pageNum === 1) {
        setRepos(data.items)
      } else {
        setRepos(prev => [...prev, ...data.items])
      }


      setHasMore(data.items.length > 0 && data.items.length === 30)
    } catch (error) {
      console.error('Error fetching repositories:', error)
      setHasMore(false)
    } finally {
      setLoading(false)
    }
  }, [loading])

  // Initial fetch
  useEffect(() => {
    fetchRepos(1)
  }, [])

 
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          const nextPage = page + 1
          setPage(nextPage)
          fetchRepos(nextPage)
        }
      },
      { threshold: 0.1 }
    )

    const currentTarget = observerTarget.current
    if (currentTarget) {
      observer.observe(currentTarget)
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget)
      }
    }
  }, [hasMore, loading, page, fetchRepos])


  const formatStarCount = (count) => {
    if (count >= 1000) {
      return (count / 1000).toFixed(1).replace(/\.0$/, '') + 'k'
    }
    return count.toString()
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Trending Repos</h1>
      </header>

      <main className="app-main">
        {repos.length === 0 && !loading ? (
          <div className="empty-state">No repositories found</div>
        ) : (
          <div className="repo-list">
            {repos.map((repo) => (
              <div key={repo.id} className="repo-item">
                <div className="repo-name">{repo.name}</div>
                <div className="repo-description">
                  {repo.description || 'No description available'}
                </div>
                <div className="repo-footer">
                  <div className="repo-owner">
                    <img 
                      src={repo.owner.avatar_url} 
                      alt={repo.owner.login}
                      className="owner-avatar"
                    />
                    <span className="owner-name">{repo.owner.login}</span>
                  </div>
                  <div className="repo-stars">
                    <svg 
                      className="star-icon" 
                      width="16" 
                      height="16" 
                      viewBox="0 0 24 24" 
                      fill="currentColor"
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                    <span>{formatStarCount(repo.stargazers_count)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {loading && (
          <div className="loading">Loading...</div>
        )}

        <div ref={observerTarget} className="observer-target"></div>
      </main>

      <nav className="app-nav">
        <div className="nav-item active">
          <svg 
            className="nav-icon" 
            width="24" 
            height="24" 
            viewBox="0 0 24 24" 
            fill="currentColor"
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
          <span>Trending</span>
        </div>
        <div className="nav-item">
          <svg 
            className="nav-icon" 
            width="24" 
            height="24" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="3"/>
            <path d="M12 1v6m0 6v6M5.64 5.64l4.24 4.24m4.24 4.24l4.24 4.24M1 12h6m6 0h6M5.64 18.36l4.24-4.24m4.24-4.24l4.24-4.24"/>
          </svg>
          <span>Settings</span>
        </div>
      </nav>
    </div>
  )
}

export default App
