import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { PublicLanguageCode } from '../../../lib/publicEsAr';
import { BlogPost } from '../../../types/database';
import { formatDateDdMmYyyy } from '../../../lib/format';
import { getPagesCopy } from '../../../locales/corporate';
import { CorporateEyebrow } from './CorporatePrimitives';

export function formatCorporateBlogDate(
  isoDate: string,
  language: PublicLanguageCode | string
): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return formatDateDdMmYyyy(isoDate);
  const intlLocale = language === 'va' ? 'ca' : language;
  return new Intl.DateTimeFormat(intlLocale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function getCorporateBlogPostCopy(
  post: BlogPost,
  language: PublicLanguageCode
) {
  const blogCopy = getPagesCopy(language).blog;
  const corpEntry =
    post.id in blogCopy.posts
      ? blogCopy.posts[post.id as keyof typeof blogCopy.posts]
      : null;

  return {
    category: corpEntry?.category ?? post.category,
    title: corpEntry?.title ?? post.title,
    summary: corpEntry?.summary ?? post.summary,
    author: corpEntry?.author ?? post.author,
    content: corpEntry?.content ?? post.content,
  };
}

export const BlogCoverImage: React.FC<{
  src: string;
  alt: string;
  aspectClass?: string;
  imgClassName?: string;
  fallbackLabel?: string;
}> = ({
  src,
  alt,
  aspectClass = 'aspect-[16/10]',
  imgClassName = '',
  fallbackLabel = 'Publicaciones Setmio',
}) => {
  const [hasError, setHasError] = useState(false);

  return (
    <div className={`relative ${aspectClass} overflow-hidden bg-[#0B1A2D]`}>
      {hasError ? (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0B1A2D] via-[#132946] to-[#0B1A2D] p-6 text-center">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-300">
            {fallbackLabel}
          </span>
        </div>
      ) : (
        <>
          <img
            src={src}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className={`w-full h-full object-cover object-center ${imgClassName}`}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none bg-[linear-gradient(180deg,rgba(11,26,45,0.16)_0%,rgba(11,26,45,0.08)_50%,rgba(11,26,45,0.34)_100%)]"
          />
        </>
      )}
    </div>
  );
};

interface CorporateBlogCarouselProps {
  articles: BlogPost[];
  onSelectArticle: (article: BlogPost) => void;
  onViewAll: () => void;
  language: PublicLanguageCode;
  reducedMotion: boolean;
  title: string;
  eyebrow?: string;
  subtitle?: string;
  withTopDivider?: boolean;
  viewAllHref?: string;
}

export const CorporateBlogCarousel: React.FC<CorporateBlogCarouselProps> = ({
  articles,
  onSelectArticle,
  onViewAll,
  language,
  reducedMotion,
  title,
  eyebrow,
  subtitle,
  withTopDivider = false,
  viewAllHref = '/blog',
}) => {
  const blogCopy = getPagesCopy(language).blog;
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [totalStops, setTotalStops] = useState(1);
  const [isScrollable, setIsScrollable] = useState(false);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const syncScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const left = Math.abs(el.scrollLeft);
    const scrollable = maxScroll > 8 && articles.length > 1;
    setIsScrollable(scrollable);
    setCanPrev(scrollable && left > 6);
    setCanNext(scrollable && maxScroll - left > 6);

    if (!scrollable) {
      setTotalStops(1);
      setActiveIdx(0);
      return;
    }

    const firstCard = el.firstElementChild as HTMLElement | null;
    const cardWidth = firstCard ? firstCard.getBoundingClientRect().width : 300;
    const gap = 16;
    const stride = Math.max(1, cardWidth + gap);
    const stops = Math.max(
      2,
      Math.min(articles.length, Math.round(maxScroll / stride) + 1)
    );
    setTotalStops(stops);

    if (maxScroll - left <= 12) {
      setActiveIdx(stops - 1);
      return;
    }
    const step = maxScroll / Math.max(1, stops - 1);
    const computed = Math.round(left / step);
    setActiveIdx(Math.min(stops - 1, Math.max(0, computed)));
  }, [articles.length]);

  const articleIdsKey = articles.map((a) => a.id).join(',');

  useEffect(() => {
    setActiveIdx(0);
    const el = trackRef.current;
    if (el) {
      el.scrollTo({ left: 0, behavior: 'auto' });
    }
    syncScrollState();
    window.addEventListener('resize', syncScrollState);

    let ro: ResizeObserver | null = null;
    if (el && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => syncScrollState());
      ro.observe(el);
    }

    return () => {
      window.removeEventListener('resize', syncScrollState);
      ro?.disconnect();
    };
  }, [articleIdsKey, syncScrollState]);

  const scrollToIndex = (targetIdx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const clamped = Math.min(totalStops - 1, Math.max(0, targetIdx));
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const rawTarget =
      clamped === totalStops - 1
        ? maxScroll
        : (maxScroll * clamped) / Math.max(1, totalStops - 1);
    const isRtl =
      typeof window !== 'undefined' &&
      window.getComputedStyle(el).direction === 'rtl';
    el.scrollTo({
      left: isRtl ? -rawTarget : rawTarget,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
    setActiveIdx(clamped);
  };

  if (articles.length === 0) return null;

  const isLandingHeader = Boolean(eyebrow || subtitle);

  return (
    <div
      className={`${
        withTopDivider
          ? 'pt-6 border-t border-slate-200/80 dark:border-white/[0.12] '
          : ''
      }${isLandingHeader ? 'space-y-8 sm:space-y-10' : 'space-y-5'}`}
    >
      <div
        className={
          isLandingHeader
            ? 'flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6'
            : 'flex flex-col sm:flex-row sm:items-center justify-between gap-4'
        }
      >
        {isLandingHeader ? (
          <div className="space-y-3 max-w-2xl min-w-0">
            {eyebrow && (
              <CorporateEyebrow accent="lime">{eyebrow}</CorporateEyebrow>
            )}
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] text-balance font-display">
              {title}
            </h2>
            {subtitle && (
              <p className="text-base sm:text-lg text-[#64748B] dark:text-slate-200 leading-relaxed max-w-2xl">
                {subtitle}
              </p>
            )}
          </div>
        ) : (
          <h2 className="text-xl sm:text-2xl font-bold text-[#0B1A2D] dark:text-white font-display">
            {title}
          </h2>
        )}

        <a
          href={viewAllHref}
          onClick={(e) => {
            e.preventDefault();
            onViewAll();
          }}
          className="group inline-flex w-full sm:w-auto min-h-[44px] items-center justify-center gap-2 rounded-full border-[1.5px] border-[#0B1A2D] dark:border-white bg-transparent hover:bg-[#0B1A2D]/5 dark:hover:bg-white/10 text-[#0B1A2D] dark:text-white font-semibold text-sm px-6 py-[14px] transition-colors duration-200 motion-reduce:transition-none cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-3 focus-visible:outline-[#B7F229] focus-visible:outline-offset-2"
        >
          <span>{blogCopy.viewAll}</span>
          <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none rtl:rotate-180" />
        </a>
      </div>

      <div className="flex items-center gap-3 md:gap-4">
        {isScrollable && (
          <button
            type="button"
            onClick={() => scrollToIndex(activeIdx - 1)}
            disabled={!canPrev}
            aria-label={blogCopy.prevArticleAria}
            className="hidden md:inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-300 dark:border-white/[0.18] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] dark:shadow-[0_6px_16px_rgba(3,9,20,0.34)] text-[#0B1A2D] dark:text-white hover:border-[#0B1A2D] dark:hover:border-[#B7F229] disabled:opacity-35 disabled:cursor-not-allowed transition-colors duration-200 motion-reduce:transition-none shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
          </button>
        )}

        <div
          ref={trackRef}
          onScroll={syncScrollState}
          role="region"
          aria-label={blogCopy.carouselAria}
          className="flex-1 min-w-0 flex items-stretch gap-4 overflow-x-auto snap-x snap-mandatory hide-scrollbar py-1"
        >
          {articles.map((article) => {
            const postCopy = getCorporateBlogPostCopy(article, language);
            const href = article.slug
              ? `/blog/${article.slug}`
              : `/blog?id=${article.id}`;
            return (
              <a
                key={article.id}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectArticle(article);
                }}
                className="w-[272px] sm:w-[310px] lg:w-[calc((100%-2rem)/2.65)] shrink-0 snap-start rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] overflow-hidden md:hover:border-[#0B1A2D]/40 dark:md:hover:border-[#B7F229]/50 transition-[transform,border-color,box-shadow] duration-200 ease-out md:hover:-translate-y-0.5 md:hover:shadow-md md:hover:shadow-[#0B1A2D]/5 dark:md:hover:shadow-[0_16px_38px_rgba(3,9,20,0.52)] motion-reduce:transform-none motion-reduce:transition-none flex flex-col justify-between group cursor-pointer min-w-0 focus-visible:outline-3 focus-visible:outline-[#B7F229] focus-visible:outline-offset-2"
              >
                <div className="w-full min-w-0">
                  <BlogCoverImage
                    src={article.coverImage}
                    alt={postCopy.title}
                    fallbackLabel={blogCopy.listEyebrow}
                    imgClassName="group-hover:scale-[1.02] transition-transform duration-300 motion-reduce:transform-none motion-reduce:transition-none"
                  />
                  <div className="p-5 space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] dark:text-slate-300">
                      <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                        {postCopy.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatCorporateBlogDate(article.publishedAt, language)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {article.readingTime} {blogCopy.readingTimeShort}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white leading-snug font-display group-hover:underline decoration-[#0B1A2D]/40 dark:decoration-[#B7F229]/60 underline-offset-4">
                      {postCopy.title}
                    </h3>
                  </div>
                </div>
                <div className="w-full px-5 py-3.5 border-t border-slate-100 dark:border-white/[0.12] flex items-center justify-between text-xs gap-2">
                  <span className="text-slate-500 dark:text-slate-300 font-medium truncate min-w-0">
                    {postCopy.author}
                  </span>
                  <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-1 shrink-0 whitespace-nowrap">
                    <span>{blogCopy.readMore}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 md:group-hover:translate-x-[3px] motion-reduce:transform-none rtl:rotate-180" />
                  </span>
                </div>
              </a>
            );
          })}
        </div>

        {isScrollable && (
          <button
            type="button"
            onClick={() => scrollToIndex(activeIdx + 1)}
            disabled={!canNext}
            aria-label={blogCopy.nextArticleAria}
            className="hidden md:inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-300 dark:border-white/[0.18] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] dark:shadow-[0_6px_16px_rgba(3,9,20,0.34)] text-[#0B1A2D] dark:text-white hover:border-[#0B1A2D] dark:hover:border-[#B7F229] disabled:opacity-35 disabled:cursor-not-allowed transition-colors duration-200 motion-reduce:transition-none shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        )}
      </div>

      {isScrollable && totalStops > 1 && (
        <div className="flex items-center justify-center gap-3 pt-1">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalStops }).map((_, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => scrollToIndex(idx)}
                  aria-label={blogCopy.carouselDotAriaTemplate
                    .replace('{idx}', String(idx + 1))
                    .replace('{total}', String(totalStops))}
                  aria-current={active ? 'true' : undefined}
                  className={`h-2 rounded-full transition-all duration-200 motion-reduce:transition-none cursor-pointer ${
                    active
                      ? 'w-6 bg-[#0B1A2D] dark:bg-[#B7F229]'
                      : 'w-2 bg-slate-300 dark:bg-white/[0.24] hover:bg-slate-400 dark:hover:bg-white/[0.42]'
                  }`}
                />
              );
            })}
          </div>
          <span className="text-[11px] font-mono tabular-nums font-semibold text-slate-500 dark:text-slate-300">
            {activeIdx + 1} / {totalStops}
          </span>
        </div>
      )}
    </div>
  );
};
