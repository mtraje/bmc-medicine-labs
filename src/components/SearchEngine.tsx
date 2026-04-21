'use client';

import { useState, useMemo, useCallback } from 'react';
import type { Product } from '@/app/page';
import styles from './SearchEngine.module.css';

interface Props {
  products: Product[];
}

export default function SearchEngine({ products }: Props) {
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(5);

  const PAGE = 5;

  const filtered = useMemo(() => {
    setVisibleCount(PAGE);
    const q = query.toLowerCase().trim();
    return products.filter((p) => {
      return (
        !q ||
        p.particular.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.price.toLowerCase().includes(q)
      );
    });
  }, [products, query]);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const formatPrice = (raw: string) => {
    if (!raw) return '';
    const num = parseFloat(raw.replace(/[^0-9.]/g, ''));
    if (isNaN(num)) return raw;
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const highlight = useCallback((text: string, q: string) => {
    if (!q.trim() || !text) return text;
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === q.toLowerCase() ? (
        <mark key={i} className={styles.hl}>{part}</mark>
      ) : (
        part
      )
    );
  }, []);

  return (
    <div className={styles.app}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logoRow}>
          <div className={styles.brand}>
            <span className={styles.brandBmc}>BMC</span>
            <span className={styles.brandDivider}>|</span>
            <span className={styles.brandName}>MEDICINES &amp; LABS</span>
          </div>
          {products.length > 0 && (
            <span className={styles.totalBadge}>{products.length.toLocaleString()} items</span>
          )}
        </div>

        <div className={styles.searchWrap}>
          <SearchIcon className={styles.searchIconLeft} />
          <input
            className={styles.searchInput}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, categories, prices…"
            autoComplete="off"
            autoFocus
          />
          {query && (
            <button className={styles.clearBtn} onClick={() => setQuery('')}>
              <XIcon />
            </button>
          )}
        </div>
      </header>

      {/* Results */}
      <main className={styles.main}>
        {products.length === 0 ? (
          <div className={styles.empty}>
            <ErrorIcon />
            <p className={styles.emptyTitle}>Could not load products</p>
            <p className={styles.emptySubtitle}>Make sure the Google Sheet is published to web</p>
          </div>
        ) : (
          <>
            <p className={styles.resultsInfo}>
              {filtered.length > 0
                ? `About ${filtered.length.toLocaleString()} result${filtered.length !== 1 ? 's' : ''}`
                : ''}
            </p>

            {filtered.length === 0 ? (
              <div className={styles.empty}>
                <NoResultsIcon />
                <p className={styles.emptyTitle}>No results for &ldquo;{query}&rdquo;</p>
                <p className={styles.emptySubtitle}>Try different keywords or clear the filter</p>
              </div>
            ) : (
              <>
              <div className={styles.resultsList}>
                {visible.map((product, i) => (
                  <div key={i} className={styles.card}>
                    <div className={styles.cardLeft}>
                      <p className={styles.cardTitle}>
                        {highlight(product.particular, query)}
                      </p>
                      {product.category && (
                        <span className={styles.badgeCat}>
                          {highlight(product.category, query)}
                        </span>
                      )}
                    </div>
                    <div className={styles.cardRight}>
                      {product.price && (
                        <span className={styles.badgePrice}>
                          &#8369; {formatPrice(product.price)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {hasMore && (
                <button
                  className={styles.loadMoreBtn}
                  onClick={() => setVisibleCount((c) => c + PAGE)}
                >
                  Load more &nbsp;({filtered.length - visibleCount} remaining)
                </button>
              )}
              </>
            )}
          </>
        )}
      </main>

      <footer className={styles.footer}>
        &copy; 2026 Michael M. Traje. All rights reserved. &nbsp;|&nbsp; Contact: 09663224412
      </footer>
    </div>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="11" cy="11" r="7" />
      <line x1="16.5" y1="16.5" x2="21" y2="21" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function NoResultsIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#a0b0be" strokeWidth="1.2" strokeLinecap="round">
      <circle cx="11" cy="11" r="7" />
      <line x1="16.5" y1="16.5" x2="21" y2="21" />
      <line x1="8" y1="11" x2="14" y2="11" />
    </svg>
  );
}

function ErrorIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#e05252" strokeWidth="1.2" strokeLinecap="round">
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <circle cx="12" cy="16" r="0.5" fill="#e05252" />
    </svg>
  );
}
