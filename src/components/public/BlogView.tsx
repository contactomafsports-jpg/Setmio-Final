import React, { useState, useEffect, useRef } from 'react';
import { useApp, PublicPage } from '../../context/AppContext';
import { SubpageHeaderNav } from './SubpageHeaderNav';
import { CORPORATE_BLOG_POSTS } from '../../data/corporateBlogData';
import { RoleSelectorModal } from '../common/RoleSelectorModal';
import { formatDateDdMmYyyy } from '../../lib/format';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Search,
  Share2,
  User,
  X,
} from 'lucide-react';
import {
  CorporateContainer,
  CorporateDirectAttentionBand,
  CorporateEyebrow,
  CorporatePrimaryButton,
  CorporateSecondaryButton,
  navigateCorporateRoute,
} from './corporate/CorporatePrimitives';
import {
  FeaturesCtaBanner,
  FeaturesRevealBlock,
  usePrefersReducedMotion,
} from './FeaturesView';
import { getCorporateCommon, getPagesCopy } from '../../locales/corporate';

function withPreservedLang(path: string): string {
  if (typeof window === 'undefined') return path;
  const currentLang = new URLSearchParams(window.location.search).get('lang');
  if (!currentLang) return path;
  const [pathname, existingQs] = path.split('?');
  const params = new URLSearchParams(existingQs || '');
  if (!params.has('lang')) {
    params.set('lang', currentLang);
  }
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

interface BlogViewProps {
  onBack?: () => void;
  onOpenDemo?: () => void;
  onOpenRegister?: () => void;
}

const BlogCoverImage: React.FC<{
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
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0B1A2D] via-[#0B1A2D] to-[#0B1A2D] p-6 text-center">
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

const RelatedBlogCarousel: React.FC<{
  articles: typeof CORPORATE_BLOG_POSTS;
  onSelectArticle: (id: string) => void;
  onViewAll: () => void;
  getTitle: (article: (typeof CORPORATE_BLOG_POSTS)[number]) => string;
  getAuthor: (article: (typeof CORPORATE_BLOG_POSTS)[number]) => string;
  getCategory: (article: (typeof CORPORATE_BLOG_POSTS)[number]) => string;
  fallbackLabel: string;
  relatedTitle: string;
  viewAllLabel: string;
  prevAria: string;
  nextAria: string;
  carouselAria: string;
  carouselDotAriaTemplate: string;
  readingTimeShort: string;
  readMoreLabel: string;
  reducedMotion: boolean;
}> = ({
  articles,
  onSelectArticle,
  onViewAll,
  getTitle,
  getAuthor,
  getCategory,
  fallbackLabel,
  relatedTitle,
  viewAllLabel,
  prevAria,
  nextAria,
  carouselAria,
  carouselDotAriaTemplate,
  readingTimeShort,
  readMoreLabel,
  reducedMotion,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [totalStops, setTotalStops] = useState(1);
  const [isScrollable, setIsScrollable] = useState(false);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const syncScrollState = () => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const left = el.scrollLeft;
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
    const stops = Math.max(2, Math.min(articles.length, Math.round(maxScroll / stride) + 1));
    setTotalStops(stops);

    if (maxScroll - left <= 12) {
      setActiveIdx(stops - 1);
      return;
    }
    const step = maxScroll / Math.max(1, stops - 1);
    const computed = Math.round(left / step);
    setActiveIdx(Math.min(stops - 1, Math.max(0, computed)));
  };

  useEffect(() => {
    setActiveIdx(0);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
    syncScrollState();
    window.addEventListener('resize', syncScrollState);
    return () => window.removeEventListener('resize', syncScrollState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [articles.map((a) => a.id).join(',')]);

  const scrollToIndex = (targetIdx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const clamped = Math.min(totalStops - 1, Math.max(0, targetIdx));
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const targetLeft =
      clamped === totalStops - 1
        ? maxScroll
        : (maxScroll * clamped) / Math.max(1, totalStops - 1);
    el.scrollTo({
      left: targetLeft,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
    setActiveIdx(clamped);
  };

  return (
      <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.12] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0B1A2D] dark:text-white font-display">
          {relatedTitle}
        </h2>
        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer shrink-0"
        >
          {viewAllLabel}
        </button>
      </div>

      <div className="flex items-center gap-3 md:gap-4">
        {isScrollable && (
          <button
            type="button"
            onClick={() => scrollToIndex(activeIdx - 1)}
            disabled={!canPrev}
            aria-label={prevAria}
            className="hidden md:inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-300 dark:border-white/[0.18] bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] dark:shadow-[0_6px_16px_rgba(3,9,20,0.34)] text-[#0B1A2D] dark:text-white hover:border-[#0B1A2D] dark:hover:border-[#B7F229] disabled:opacity-35 disabled:cursor-not-allowed transition-colors duration-200 motion-reduce:transition-none shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
          </button>
        )}

        <div
          ref={trackRef}
          onScroll={syncScrollState}
          role="region"
          aria-label={carouselAria}
          className="flex-1 min-w-0 flex items-stretch gap-4 overflow-x-auto snap-x snap-mandatory hide-scrollbar py-1"
        >
          {articles.map((article) => {
            const title = getTitle(article);
            const author = getAuthor(article);
            const category = getCategory(article);
            const href = article.slug ? `/blog/${article.slug}` : `/blog?id=${article.id}`;
            return (
              <a
                key={article.id}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectArticle(article.id);
                }}
                className="w-[272px] sm:w-[310px] lg:w-[calc((100%-2rem)/2.65)] shrink-0 snap-start rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] overflow-hidden md:hover:border-[#0B1A2D]/40 dark:md:hover:border-[#B7F229]/50 transition-[transform,border-color,box-shadow] duration-200 ease-out md:hover:-translate-y-0.5 md:hover:shadow-md md:hover:shadow-[#0B1A2D]/5 dark:md:hover:shadow-[0_16px_38px_rgba(3,9,20,0.52)] motion-reduce:transform-none motion-reduce:transition-none flex flex-col justify-between group cursor-pointer min-w-0 focus-visible:outline-3 focus-visible:outline-[#B7F229] focus-visible:outline-offset-2"
              >
                <div className="w-full">
                  <BlogCoverImage
                    src={article.coverImage}
                    alt={title}
                    fallbackLabel={fallbackLabel}
                    imgClassName="group-hover:scale-[1.02] transition-transform duration-300 motion-reduce:transform-none motion-reduce:transition-none"
                  />
                  <div className="p-5 space-y-2">
                    <div className="flex items-center gap-2 text-[11px] text-[#64748B] dark:text-slate-300">
                      <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                        {category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readingTime} {readingTimeShort}</span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white leading-snug font-display group-hover:underline decoration-[#0B1A2D]/40 dark:decoration-[#B7F229]/60 underline-offset-4">
                      {title}
                    </h3>
                  </div>
                </div>
                <div className="w-full px-5 py-3.5 border-t border-slate-100 dark:border-white/[0.12] flex items-center justify-between text-xs gap-2">
                  <span className="text-slate-500 dark:text-slate-300 truncate">{author}</span>
                  <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-1 shrink-0">
                    <span>{readMoreLabel}</span>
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
            aria-label={nextAria}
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
                  aria-label={carouselDotAriaTemplate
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

export const BlogView: React.FC<BlogViewProps> = ({
  onBack,
  onOpenDemo,
  onOpenRegister,
}) => {
  const {
    blogPosts,
    selectedArticleId,
    setSelectedArticleId,
    triggerDemoToast,
    setPublicPage,
    currentTenant,
    language,
    t,
    isCorporateLanding,
  } = useApp();

  const reducedMotion = usePrefersReducedMotion();
  const common = getCorporateCommon(language);
  const blogCopy = getPagesCopy(language).blog;

  const formatCorporateBlogDate = (isoDate: string) => {
    const parsed = new Date(isoDate);
    if (Number.isNaN(parsed.getTime())) return formatDateDdMmYyyy(isoDate);
    const intlLocale = language === 'va' ? 'ca' : language;
    return new Intl.DateTimeFormat(intlLocale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(parsed);
  };

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [localDemoModalOpen, setLocalDemoModalOpen] = useState(false);
  const [notFoundSlug, setNotFoundSlug] = useState<string | null>(null);
  const filterStripRef = useRef<HTMLDivElement>(null);
  const [filterShowFade, setFilterShowFade] = useState(false);

  const activeBlogPosts = isCorporateLanding ? CORPORATE_BLOG_POSTS : blogPosts;

  const getCorporatePostCopy = (post: (typeof activeBlogPosts)[number]) => {
    const corpEntry =
      isCorporateLanding && post.id in blogCopy.posts
        ? blogCopy.posts[post.id as keyof typeof blogCopy.posts]
        : null;
    return {
      category: corpEntry?.category ?? post.category,
      title:
        corpEntry?.title ??
        t((post as { titleKey?: string }).titleKey || `blog.posts.${post.id}.title`, post.title),
      summary:
        corpEntry?.summary ??
        t((post as { summaryKey?: string }).summaryKey || `blog.posts.${post.id}.summary`, post.summary),
      author:
        corpEntry?.author ??
        t((post as { authorKey?: string }).authorKey || `blog.posts.${post.id}.author`, post.author),
      content: corpEntry?.content ?? post.content,
    };
  };

  const renderFormattedInline = (text: string) => {
    const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g);
    return tokens.map((token, index) => {
      if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
        return (
          <strong key={index} className="font-bold text-[#0B1A2D] dark:text-white">
            {token.slice(2, -2)}
          </strong>
        );
      }
      if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
        return (
          <em key={index} className="italic text-[#0B1A2D] dark:text-slate-100">
            {token.slice(1, -1)}
          </em>
        );
      }
      return <React.Fragment key={index}>{token}</React.Fragment>;
    });
  };

  const renderMarkdownContent = (content: string) => {
    const lines = content.replace(/\r\n/g, '\n').split('\n');
    const nodes: React.ReactNode[] = [];
    let listBuffer: string[] = [];
    let paraBuffer: string[] = [];
    let blockKey = 0;

    const flushParagraph = () => {
      if (paraBuffer.length === 0) return;
      const text = paraBuffer.join(' ').trim();
      if (text) {
        nodes.push(
          <p key={`p-${blockKey++}`} className="leading-relaxed">
            {renderFormattedInline(text)}
          </p>
        );
      }
      paraBuffer = [];
    };

    const flushList = () => {
      if (listBuffer.length === 0) return;
      nodes.push(
        <ul
          key={`ul-${blockKey++}`}
          className="space-y-2.5 my-3 ps-5 list-disc marker:text-[#0B1A2D] dark:marker:text-[#B7F229]"
        >
          {listBuffer.map((item, lIdx) => (
            <li key={lIdx} className="leading-relaxed">
              {renderFormattedInline(item)}
            </li>
          ))}
        </ul>
      );
      listBuffer = [];
    };

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (!trimmed) {
        flushParagraph();
        flushList();
        continue;
      }
      if (trimmed.startsWith('### ')) {
        flushParagraph();
        flushList();
        nodes.push(
          <h2
            key={`h3-${blockKey++}`}
            className="text-xl sm:text-2xl font-bold text-[#0B1A2D] dark:text-white pt-4 tracking-tight font-display"
          >
            {renderFormattedInline(trimmed.slice(4).trim())}
          </h2>
        );
        continue;
      }
      if (trimmed.startsWith('## ')) {
        flushParagraph();
        flushList();
        nodes.push(
          <h2
            key={`h2-${blockKey++}`}
            className="text-2xl sm:text-3xl font-bold text-[#0B1A2D] dark:text-white pt-6 tracking-tight font-display"
          >
            {renderFormattedInline(trimmed.slice(3).trim())}
          </h2>
        );
        continue;
      }
      if (/^[-*]\s+/.test(trimmed)) {
        flushParagraph();
        listBuffer.push(trimmed.replace(/^[-*]\s+/, ''));
        continue;
      }
      flushList();
      paraBuffer.push(trimmed);
    }

    flushParagraph();
    flushList();
    return nodes;
  };

  useEffect(() => {
    const syncArticleFromUrl = () => {
      if (typeof window === 'undefined') return;
      const pathname = window.location.pathname;
      const params = new URLSearchParams(window.location.search);
      const articleIdFromParam = params.get('id');

      if (pathname.startsWith('/blog/') && pathname !== '/blog/') {
        const slug = pathname.replace(/^\/blog\//, '').replace(/\/+$/, '').trim();
        const found = activeBlogPosts.find((p) => p.slug === slug || p.id === slug);
        if (found) {
          setNotFoundSlug(null);
          setSelectedArticleId(found.id);
          return;
        }
        setSelectedArticleId(null);
        setNotFoundSlug(isCorporateLanding ? slug : null);
        return;
      }

      if (articleIdFromParam) {
        const foundByParam = activeBlogPosts.find(
          (p) => p.id === articleIdFromParam || p.slug === articleIdFromParam
        );
        if (foundByParam) {
          setNotFoundSlug(null);
          setSelectedArticleId(foundByParam.id);
        } else {
          setSelectedArticleId(null);
          setNotFoundSlug(isCorporateLanding ? articleIdFromParam : null);
        }
      } else if (pathname === '/blog' || pathname === '/blog/') {
        setNotFoundSlug(null);
        setSelectedArticleId(null);
      }
    };

    syncArticleFromUrl();
    window.addEventListener('popstate', syncArticleFromUrl);
    return () => {
      window.removeEventListener('popstate', syncArticleFromUrl);
      setSelectedArticleId(null);
    };
  }, [setSelectedArticleId, activeBlogPosts, isCorporateLanding]);

  const categories = isCorporateLanding
    ? [
        { id: 'all', label: blogCopy.categories.all, categoryMatch: 'all' },
        { id: 'gestion', label: blogCopy.categories.gestion, categoryMatch: 'Gestión de Clubes' },
        { id: 'finanzas', label: blogCopy.categories.finanzas, categoryMatch: 'Ocupación y Precios' },
        { id: 'escuelas', label: blogCopy.categories.escuelas, categoryMatch: 'Escuelas y Competición' },
        { id: 'domotica', label: blogCopy.categories.domotica, categoryMatch: 'Tecnología y Luces' },
      ]
    : [
        { id: 'all', label: 'Todos', categoryMatch: 'all' },
        { id: 'tecnica', label: 'Técnica y Táctica', categoryMatch: 'Técnica & Táctica' },
        { id: 'instalaciones', label: 'Instalaciones', categoryMatch: 'Instalaciones' },
        { id: 'salud', label: 'Salud y Rendimiento', categoryMatch: 'Salud & Rendimiento' },
      ];

  const getCategoryFilterId = (cat: string) => {
    if (cat === 'Tecnología & Domótica' || cat === 'Tecnología y Luces') return 'domotica';
    if (cat === 'Gestión de Clubes') return 'gestion';
    if (cat === 'Finanzas & Ocupación' || cat === 'Ocupación y Precios') return 'finanzas';
    if (cat === 'Escuelas & Competición' || cat === 'Escuelas y Competición') return 'escuelas';
    if (cat === 'Técnica & Táctica') return 'tecnica';
    if (cat === 'Instalaciones') return 'instalaciones';
    return 'salud';
  };

  const getCategoryCount = (catId: string, categoryMatch: string) => {
    if (catId === 'all') return activeBlogPosts.length;
    return activeBlogPosts.filter(
      (p) => p.category === categoryMatch || getCategoryFilterId(p.category) === catId
    ).length;
  };

  const selectedArticle = activeBlogPosts.find((p) => p.id === selectedArticleId);
  const relatedArticles = selectedArticle
    ? activeBlogPosts.filter((p) => p.id !== selectedArticle.id).slice(0, 3)
    : [];

  const filteredPosts = activeBlogPosts.filter((p) => {
    const activeCat = categories.find((c) => c.id === selectedCategory);
    const matchCat =
      selectedCategory === 'all' ||
      p.category === activeCat?.categoryMatch ||
      getCategoryFilterId(p.category) === selectedCategory;

    const localized = getCorporatePostCopy(p);
    const q = search.trim().toLowerCase();

    const matchSearch =
      !q ||
      localized.title.toLowerCase().includes(q) ||
      localized.summary.toLowerCase().includes(q) ||
      localized.author.toLowerCase().includes(q) ||
      localized.category.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.title.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q);

    return matchCat && matchSearch;
  });

  const navigate = (path: string, page: PublicPage) => {
    navigateCorporateRoute(path, page, setPublicPage);
  };

  const handleBackToList = () => {
    setNotFoundSlug(null);
    setSelectedArticleId(null);
    setPublicPage('blog');
    if (typeof window !== 'undefined' && (window.location.pathname !== '/blog' || window.location.search)) {
      window.history.pushState({}, '', withPreservedLang('/blog'));
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackFromBlog = () => {
    if (selectedArticleId || notFoundSlug) {
      handleBackToList();
      return;
    }
    if (onBack) {
      onBack();
      return;
    }
    if (typeof window !== 'undefined') {
      navigateCorporateRoute('/', 'home', setPublicPage);
    }
  };

  const handleSelectArticle = (id: string) => {
    const post = activeBlogPosts.find((p) => p.id === id);
    setNotFoundSlug(null);
    setSelectedArticleId(id);
    if (typeof window !== 'undefined') {
      const url = post?.slug ? `/blog/${post.slug}` : `/blog?id=${id}`;
      window.history.pushState({ articleId: id }, '', withPreservedLang(url));
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShare = (title: string) => {
    if (navigator.share) {
      navigator.share({ title, url: window.location.href }).catch(() => {});
    } else if (isCorporateLanding) {
      triggerDemoToast(
        blogCopy.shareCopiedTitle,
        blogCopy.shareCopiedDescTemplate.replace('{title}', title),
        'info'
      );
    } else {
      triggerDemoToast(
        t('blog.shareCopied', 'Enlace copiado'),
        t('blog.shareCopiedDesc', `Enlace de "${title}" copiado al portapapeles.`),
        'info'
      );
    }
  };

  const handleRegisterCta = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', withPreservedLang('/registro'));
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    onOpenRegister?.();
  };

  const handleOpenDemoClick = () => {
    if (onOpenDemo) {
      onOpenDemo();
    } else {
      setLocalDemoModalOpen(true);
    }
  };

  const selectedArticleCopy = selectedArticle ? getCorporatePostCopy(selectedArticle) : null;
  const selectedArticleTitle = selectedArticleCopy ? selectedArticleCopy.title : '';

  const syncFilterScrollFade = () => {
    const el = filterStripRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setFilterShowFade(maxScroll > 6 && maxScroll - Math.abs(el.scrollLeft) > 6);
  };

  useEffect(() => {
    if (!isCorporateLanding || selectedArticle || notFoundSlug) return;
    syncFilterScrollFade();
    window.addEventListener('resize', syncFilterScrollFade);
    return () => window.removeEventListener('resize', syncFilterScrollFade);
  }, [isCorporateLanding, selectedArticle, notFoundSlug, language]);

  useEffect(() => {
    if (!isCorporateLanding || typeof document === 'undefined') return;
    const scriptId = 'setmio-blog-jsonld';
    const existing = document.getElementById(scriptId);

    if (notFoundSlug) {
      document.title = blogCopy.pageTitleNotFound;
      if (existing) existing.remove();
      return;
    }
    if (selectedArticle && selectedArticleCopy) {
      document.title = `${selectedArticleTitle}${blogCopy.pageTitleSuffix}`;
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const articleUrl = selectedArticle.slug
        ? `${origin}/blog/${selectedArticle.slug}`
        : `${origin}/blog?id=${selectedArticle.id}`;

      const payload = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Article',
            headline: selectedArticleTitle,
            description: selectedArticleCopy.summary,
            datePublished: selectedArticle.publishedAt,
            articleSection: selectedArticleCopy.category,
            inLanguage: language === 'va' ? 'ca' : language,
            author: {
              '@type': 'Organization',
              name: selectedArticleCopy.author,
            },
            publisher: {
              '@type': 'Organization',
              name: 'Setmio',
            },
            mainEntityOfPage: articleUrl,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: common.breadcrumbs.home,
                item: `${origin}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: blogCopy.breadcrumbCurrent,
                item: `${origin}/blog`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: selectedArticleTitle,
                item: articleUrl,
              },
            ],
          },
        ],
      };

      const script = existing instanceof HTMLScriptElement ? existing : document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(payload);
      if (!existing) document.head.appendChild(script);
      return;
    }

    document.title = blogCopy.pageTitleList;
    if (existing) existing.remove();
  }, [
    isCorporateLanding,
    notFoundSlug,
    selectedArticle,
    selectedArticleCopy,
    selectedArticleTitle,
    language,
    common.breadcrumbs.home,
    blogCopy.breadcrumbCurrent,
    blogCopy.pageTitleList,
    blogCopy.pageTitleNotFound,
    blogCopy.pageTitleSuffix,
  ]);

  useEffect(() => {
    return () => {
      if (typeof document !== 'undefined') {
        document.getElementById('setmio-blog-jsonld')?.remove();
      }
    };
  }, []);

  // CLIENT WHITE-LABEL / DEMO BLOG VIEW (Preserved strictly intact)
  if (!isCorporateLanding) {
    return (
      <main className="min-h-[calc(100vh-4rem)] bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white py-12 sm:py-16 transition-colors duration-200">
        <CorporateContainer className="space-y-12">
          <SubpageHeaderNav
            onBack={selectedArticle ? handleBackToList : handleBackFromBlog}
            label={selectedArticle ? 'Volver a artículos' : 'Volver'}
          />

          {selectedArticle ? (
            <article className="max-w-3xl mx-auto space-y-10">
              <header className="space-y-5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                    {selectedArticle.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {formatDateDdMmYyyy(selectedArticle.publishedAt)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    {selectedArticle.readingTime} min de lectura
                  </span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold text-[#0B1A2D] dark:text-white tracking-tight leading-[1.1] font-display text-balance">
                  {selectedArticleTitle}
                </h1>

                <div className="flex items-center justify-between py-4 border-y border-slate-200/80 dark:border-white/[0.10] text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2 font-semibold">
                    <User className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
                    <span>{selectedArticle.author}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleShare(selectedArticleTitle)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/[0.10] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/50 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Compartir</span>
                  </button>
                </div>
              </header>

              <div className="relative rounded-2xl overflow-hidden border border-slate-200/90 dark:border-white/[0.10] bg-[#0B1A2D] aspect-[16/9]">
                <img
                  src={selectedArticle.coverImage}
                  alt={selectedArticleTitle}
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none bg-[linear-gradient(180deg,rgba(11,26,45,0.16)_0%,rgba(11,26,45,0.08)_50%,rgba(11,26,45,0.34)_100%)]"
                />
              </div>

              <div className="space-y-5 text-base leading-relaxed text-slate-700 dark:text-slate-300">
                <p className="text-lg font-medium text-[#0B1A2D] dark:text-slate-100 leading-relaxed pb-5 border-b border-slate-200/80 dark:border-white/[0.10]">
                  {selectedArticle.summary}
                </p>

                <div className="space-y-5">
                  <p>{t('blog.article.p1')}</p>
                  <h2 className="text-2xl font-bold text-[#0B1A2D] dark:text-white pt-4 font-display">
                    {t('blog.article.h1')}
                  </h2>
                  <p>{t('blog.article.p2')}</p>
                  <h2 className="text-2xl font-bold text-[#0B1A2D] dark:text-white pt-4 font-display">
                    {t('blog.article.h2')}
                  </h2>
                  <p>{t('blog.article.p3')}</p>
                </div>
              </div>

              {relatedArticles.length > 0 && (
                <section className="pt-10 border-t border-slate-200/80 dark:border-white/[0.10] space-y-6">
                  <h3 className="text-lg font-bold text-[#0B1A2D] dark:text-white">
                    Artículos relacionados
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    {relatedArticles.map((article) => (
                      <button
                        key={article.id}
                        type="button"
                        onClick={() => handleSelectArticle(article.id)}
                        className="text-left rounded-2xl bg-[#F5F7F8] dark:bg-white/[0.04] border border-slate-200/90 dark:border-white/[0.10] overflow-hidden hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 transition-colors cursor-pointer flex flex-col justify-between"
                      >
                        <div>
                          <div className="relative aspect-[16/10] bg-[#0B1A2D] overflow-hidden">
                            <img
                              src={article.coverImage}
                              alt={article.title}
                              className="w-full h-full object-cover"
                            />
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 pointer-events-none bg-[linear-gradient(180deg,rgba(11,26,45,0.16)_0%,rgba(11,26,45,0.08)_50%,rgba(11,26,45,0.34)_100%)]"
                            />
                          </div>
                          <div className="p-4 space-y-1.5">
                            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                              {article.category}
                            </div>
                            <h4 className="text-sm font-bold text-[#0B1A2D] dark:text-white line-clamp-2">
                              {article.title}
                            </h4>
                          </div>
                        </div>
                        <div className="px-4 pb-4 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          {article.readingTime} min
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              <div className="pt-6 border-t border-slate-200/80 dark:border-white/[0.10] flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handleBackToList}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Volver al listado</span>
                </button>
              </div>
            </article>
          ) : (
            <div className="space-y-12">
              <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-4 max-w-2xl">
                  <CorporateEyebrow>{`Blog · ${currentTenant.name}`}</CorporateEyebrow>
                  <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.08] font-display text-balance">
                    {`Actualidad de ${currentTenant.name}`}
                  </h1>
                  <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    {t('blog.subtitle', 'Noticias, entrenamientos y torneos de nuestro club.')}
                  </p>
                </div>

                <div className="relative w-full lg:w-72 shrink-0">
                  <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar artículo..."
                    className="w-full min-h-[42px] pl-10 pr-4 py-2 bg-[#F5F7F8] dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.10] rounded-xl text-sm text-[#0B1A2D] dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229]"
                  />
                </div>
              </section>

              <div className="flex items-center gap-2 overflow-x-auto pb-2 hide-scrollbar border-b border-slate-200/80 dark:border-white/[0.10]">
                {categories.map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => setSelectedCategory(c.id)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      selectedCategory === c.id
                        ? 'bg-[#0B1A2D] text-[#B7F229] dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.08]'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPosts.map((post) => {
                  const postTitle = t(
                    (post as { titleKey?: string }).titleKey || `blog.posts.${post.id}.title`,
                    post.title
                  );
                  const postSummary = t(
                    (post as { summaryKey?: string }).summaryKey || `blog.posts.${post.id}.summary`,
                    post.summary
                  );
                  const postAuthor = t(
                    (post as { authorKey?: string }).authorKey || `blog.posts.${post.id}.author`,
                    post.author
                  );
                  return (
                    <article
                      key={post.id}
                      onClick={() => handleSelectArticle(post.id)}
                      className="rounded-2xl bg-[#F5F7F8] dark:bg-white/[0.04] border border-slate-200/90 dark:border-white/[0.10] overflow-hidden hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 transition-colors flex flex-col justify-between group cursor-pointer"
                    >
                      <div>
                        <div className="relative aspect-[16/10] overflow-hidden bg-[#0B1A2D]">
                          <img
                            src={post.coverImage}
                            alt={postTitle}
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 pointer-events-none bg-[linear-gradient(180deg,rgba(11,26,45,0.16)_0%,rgba(11,26,45,0.08)_50%,rgba(11,26,45,0.34)_100%)]"
                          />
                        </div>

                        <div className="p-6 space-y-3">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-semibold text-[#0B1A2D] dark:text-[#B7F229]">
                              {post.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {formatDateDdMmYyyy(post.publishedAt)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{post.readingTime} min</span>
                          </div>

                          <h2 className="text-lg font-bold text-[#0B1A2D] dark:text-white leading-snug line-clamp-2 font-display group-hover:underline">
                            {postTitle}
                          </h2>

                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                            {postSummary}
                          </p>
                        </div>
                      </div>

                      <div className="px-6 py-4 border-t border-slate-200/80 dark:border-white/[0.10] flex items-center justify-between text-xs">
                        <span className="text-slate-500 dark:text-slate-400 truncate max-w-[60%]">
                          {postAuthor}
                        </span>
                        <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-1">
                          <span>Leer</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </article>
                  );
                })}
              </section>
            </div>
          )}
        </CorporateContainer>
      </main>
    );
  }

  // PUBLIC CORPORATE SETMIO BLOG 404 FOR UNKNOWN SLUGS
  if (notFoundSlug) {
    return (
      <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
        <section className="border-b border-slate-200/80 dark:border-white/[0.12] pt-3 pb-10 sm:pt-4 sm:pb-16">
          <CorporateContainer className="space-y-8">
            <nav
              aria-label={common.breadcrumbs.ariaLabel}
              className="flex items-center gap-1.5 text-xs whitespace-nowrap min-w-0"
            >
              <button
                type="button"
                onClick={() => navigate('/', 'home')}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
              >
                {common.breadcrumbs.home}
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/60 shrink-0 rtl:rotate-180" aria-hidden="true" />
              <button
                type="button"
                onClick={handleBackToList}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
              >
                {blogCopy.breadcrumbCurrent}
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/60 shrink-0 rtl:rotate-180" aria-hidden="true" />
              <span className="font-semibold text-[#0B1A2D] dark:text-white truncate min-w-0">
                {blogCopy.notFound.breadcrumb}
              </span>
            </nav>

            <div className="max-w-2xl rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-8 sm:p-10 space-y-5">
              <CorporateEyebrow accent="navy">{blogCopy.notFound.eyebrow}</CorporateEyebrow>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.12] font-display text-balance">
                {blogCopy.notFound.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-200 leading-relaxed">
                {blogCopy.notFound.descBefore}
                <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200 dark:border-white/[0.20] dark:text-slate-100">/blog/{notFoundSlug}</span>
                {blogCopy.notFound.descAfter}
              </p>
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
                <CorporatePrimaryButton
                  onClick={handleBackToList}
                  className="rounded-full"
                >
                  {blogCopy.notFound.viewAllBtn}
                </CorporatePrimaryButton>
                <CorporateSecondaryButton
                  onClick={() => navigate('/', 'home')}
                  className="rounded-full"
                >
                  {blogCopy.notFound.homeBtn}
                </CorporateSecondaryButton>
              </div>
            </div>
          </CorporateContainer>
        </section>

        <section className="py-14 sm:py-18">
          <CorporateContainer className="space-y-6">
            <CorporateDirectAttentionBand />
          </CorporateContainer>
        </section>
      </div>
    );
  }

  // PUBLIC CORPORATE SETMIO BLOG VIEW (Aligned with Inicio, Funcionalidades, Domótica & Precios)
  if (selectedArticle && selectedArticleCopy) {
    return (
      <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
        <section className="border-b border-slate-200/80 dark:border-white/[0.12] pt-3 pb-7 sm:pt-4 sm:pb-11">
          <CorporateContainer className="space-y-6 sm:space-y-8">
            <nav
              aria-label={common.breadcrumbs.ariaLabel}
              className="flex flex-wrap items-center gap-1.5 text-xs min-w-0"
            >
              <button
                type="button"
                onClick={() => navigate('/', 'home')}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
              >
                {common.breadcrumbs.home}
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/60 shrink-0 rtl:rotate-180" aria-hidden="true" />
              <button
                type="button"
                onClick={handleBackToList}
                className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
              >
                {blogCopy.breadcrumbCurrent}
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/60 shrink-0 rtl:rotate-180" aria-hidden="true" />
              <span className="font-semibold text-[#0B1A2D] dark:text-white truncate min-w-0">
                {selectedArticleTitle}
              </span>
            </nav>

            <header className="max-w-3xl mx-auto space-y-4 animate-float-in motion-reduce:animate-none">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] dark:text-slate-300">
                <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                  {selectedArticleCopy.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{formatCorporateBlogDate(selectedArticle.publishedAt)}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {selectedArticle.readingTime} {blogCopy.readingTimeFull}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.08] font-display text-balance">
                {selectedArticleTitle}
              </h1>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-200/80 dark:border-white/[0.12] text-xs text-slate-600 dark:text-slate-200">
                <div className="flex items-center gap-2 font-semibold">
                  <User className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <span>{selectedArticleCopy.author}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleShare(selectedArticleTitle)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-200/90 dark:border-white/[0.18] bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_8%,#0B1A2D)] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/60 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{blogCopy.shareBtn}</span>
                </button>
              </div>
            </header>
          </CorporateContainer>
        </section>

        <section className="py-10 sm:py-16 bg-white dark:bg-[#0B1A2D] border-b border-slate-200/80 dark:border-white/[0.12]">
          <CorporateContainer className="space-y-12">
            <FeaturesRevealBlock reducedMotion={reducedMotion}>
              <div className="max-w-3xl mx-auto space-y-8">
                <div className="rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_14px_34px_rgba(3,9,20,0.44)]">
                  <BlogCoverImage
                    src={selectedArticle.coverImage}
                    alt={selectedArticleTitle}
                    aspectClass="aspect-[16/9]"
                    fallbackLabel={blogCopy.listEyebrow}
                  />
                </div>

                <article className="font-serif text-[18px] leading-[1.7] text-[#0B1A2D] dark:text-slate-200 space-y-6">
                  <p className="text-[19px] sm:text-[20px] font-medium text-[#0B1A2D] dark:text-white leading-[1.65] pb-6 border-b border-[#E5E7EB] dark:border-white/[0.12]">
                    {selectedArticleCopy.summary}
                  </p>

                  <div className="space-y-5">
                    {renderMarkdownContent(selectedArticleCopy.content)}
                  </div>
                </article>

                <div className="rounded-2xl bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-[#E5E7EB] dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={handleBackToList}
                    className="inline-flex items-center gap-2 text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                    <span>{blogCopy.backToList}</span>
                  </button>

                  <CorporatePrimaryButton
                    onClick={handleRegisterCta}
                    className="rounded-full text-xs px-5 py-2.5 min-h-[40px]"
                  >
                    {common.nav.register}
                  </CorporatePrimaryButton>
                </div>
              </div>
            </FeaturesRevealBlock>

            {relatedArticles.length > 0 && (
              <FeaturesRevealBlock delayMs={60} reducedMotion={reducedMotion}>
                <RelatedBlogCarousel
                  articles={relatedArticles}
                  onSelectArticle={handleSelectArticle}
                  onViewAll={handleBackToList}
                  getTitle={(article) => getCorporatePostCopy(article).title}
                  getAuthor={(article) => getCorporatePostCopy(article).author}
                  getCategory={(article) => getCorporatePostCopy(article).category}
                  fallbackLabel={blogCopy.listEyebrow}
                  relatedTitle={blogCopy.relatedTitle}
                  viewAllLabel={blogCopy.viewAll}
                  prevAria={blogCopy.prevArticleAria}
                  nextAria={blogCopy.nextArticleAria}
                  carouselAria={blogCopy.carouselAria}
                  carouselDotAriaTemplate={blogCopy.carouselDotAriaTemplate}
                  readingTimeShort={blogCopy.readingTimeShort}
                  readMoreLabel={blogCopy.readMore}
                  reducedMotion={reducedMotion}
                />
              </FeaturesRevealBlock>
            )}
          </CorporateContainer>
        </section>

        <section className="py-14 sm:py-18">
          <CorporateContainer className="space-y-6">
            <FeaturesRevealBlock delayMs={40} reducedMotion={reducedMotion}>
              <FeaturesCtaBanner
                eyebrow={blogCopy.ctaBanner.eyebrow}
                title={blogCopy.ctaBanner.title}
                subtitle={blogCopy.ctaBanner.subtitle}
                primaryLabel={common.nav.register}
                onPrimary={handleRegisterCta}
                secondaryLabel={blogCopy.ctaBanner.secondaryLabel}
                onSecondary={handleOpenDemoClick}
              />
            </FeaturesRevealBlock>
            <CorporateDirectAttentionBand />
          </CorporateContainer>
        </section>

        <RoleSelectorModal
          isOpen={localDemoModalOpen}
          onClose={() => setLocalDemoModalOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#0B1A2D] text-[#0B1A2D] dark:text-white transition-colors duration-200 overflow-x-clip">
      {/* 1. COMPACT HERO, SEARCH & WRAPPED CATEGORY FILTERS */}
      <section className="border-b border-slate-200/80 dark:border-white/[0.12] pt-3 pb-7 sm:pt-4 sm:pb-11">
        <CorporateContainer className="space-y-5 sm:space-y-6">
          <nav aria-label={common.breadcrumbs.ariaLabel} className="flex items-center gap-1.5 text-xs whitespace-nowrap min-w-0">
            <button
              type="button"
              onClick={() => navigate('/', 'home')}
              className="inline-flex min-h-[44px] sm:min-h-0 items-center font-medium text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              {common.breadcrumbs.home}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#64748B]/70 dark:text-white/60 shrink-0 rtl:rotate-180" aria-hidden="true" />
            <span className="font-semibold text-[#0B1A2D] dark:text-white">
              {blogCopy.breadcrumbCurrent}
            </span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 animate-float-in motion-reduce:animate-none">
            <div className="max-w-2xl space-y-3">
              <CorporateEyebrow accent="lime">{blogCopy.listEyebrow}</CorporateEyebrow>
              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-[#0B1A2D] dark:text-white leading-[1.08] font-display text-balance">
                {blogCopy.listTitle}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-200 leading-relaxed">
                {blogCopy.listSubtitle}
              </p>
            </div>

            <form
              role="search"
              onSubmit={(e) => e.preventDefault()}
              className="w-full lg:w-[376px] shrink-0"
            >
              <label htmlFor="corporate-blog-search" className="sr-only">
                {blogCopy.searchLabel}
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1 min-w-0 flex items-center">
                  <input
                    id="corporate-blog-search"
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={blogCopy.searchPlaceholder}
                    className="w-full min-h-[44px] ps-4 pe-10 py-2.5 bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_12%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.24] dark:hover:border-white/[0.38] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_8px_rgba(3,9,20,0.28)] rounded-full text-sm text-[#0B1A2D] dark:text-white placeholder:text-[#64748B] dark:placeholder:text-white/60 focus:outline-none focus:border-[#0B1A2D] dark:focus:border-[#B7F229] transition-colors duration-150 motion-reduce:transition-none"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      aria-label={blogCopy.clearSearchAria}
                      className="absolute end-1 inline-flex w-9 h-9 items-center justify-center rounded-full text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  aria-label={blogCopy.searchLabel}
                  className="min-h-[44px] px-4 sm:px-5 py-2.5 rounded-full bg-[#B7F229] hover:bg-[#B7F229]/90 text-[#0B1A2D] font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-colors duration-150 motion-reduce:transition-none shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{blogCopy.searchBtn}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Category Filters — Single-Row Horizontal Snap Slider Without Counts */}
          <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0">
            <div
              ref={filterStripRef}
              onScroll={syncFilterScrollFade}
              role="tablist"
              aria-label={blogCopy.filterAria}
              className="flex flex-nowrap items-center gap-2 overflow-x-auto snap-x snap-mandatory hide-scrollbar scroll-smooth pt-1 pe-10 sm:pe-8"
            >
              {categories.map((cat) => {
                const active = selectedCategory === cat.id;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`snap-start inline-flex items-center min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 motion-reduce:transition-none cursor-pointer border ${
                      active
                        ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                        : 'bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] text-[#0B1A2D] dark:text-slate-200 border-slate-200/90 dark:border-white/[0.15] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/50 hover:text-[#0B1A2D] dark:hover:text-white'
                    }`}
                  >
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 end-0 w-12 sm:w-14 bg-gradient-to-l rtl:bg-gradient-to-r from-white via-white/90 to-transparent dark:from-[#0B1A2D] dark:via-[#0B1A2D]/90 dark:to-transparent transition-opacity duration-200 ${
                filterShowFade ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>
        </CorporateContainer>
      </section>

      {/* 2. ARTICLES GRID */}
      <section className="py-10 sm:py-16 bg-[#F5F7F8] dark:bg-[color-mix(in_srgb,#FFFFFF_3%,#0B1A2D)] border-b border-slate-200/80 dark:border-white/[0.12]">
        <CorporateContainer>
          {filteredPosts.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] p-8 sm:p-12 text-center space-y-4 animate-float-in motion-reduce:animate-none">
              <div className="text-lg font-bold text-[#0B1A2D] dark:text-white font-display">
                {blogCopy.noResultsTitle}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-200 max-w-md mx-auto">
                {blogCopy.noResultsDesc}
              </p>
              <div>
                <CorporateSecondaryButton
                  onClick={() => {
                    setSearch('');
                    setSelectedCategory('all');
                  }}
                  className="text-xs px-4 py-2.5 min-h-[40px]"
                >
                  {blogCopy.noResultsReset}
                </CorporateSecondaryButton>
              </div>
            </div>
          ) : (
            <div
              key={selectedCategory}
              className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch"
            >
              {filteredPosts.map((post, idx) => {
                const postCopy = getCorporatePostCopy(post);

                return (
                  <FeaturesRevealBlock
                    key={post.id}
                    delayMs={(idx % 2) * 55}
                    reducedMotion={reducedMotion}
                    className="flex"
                  >
                    <article className="w-full rounded-2xl bg-white dark:bg-[color-mix(in_srgb,#FFFFFF_7%,#0B1A2D)] border border-slate-200/90 dark:border-white/[0.15] dark:shadow-[0_12px_30px_rgba(3,9,20,0.42)] hover:border-[#0B1A2D]/40 dark:hover:border-[#B7F229]/50 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#0B1A2D]/5 dark:hover:shadow-[0_16px_38px_rgba(3,9,20,0.52)] motion-reduce:transform-none motion-reduce:transition-none overflow-hidden flex flex-col min-w-0 group">
                      <button
                        type="button"
                        onClick={() => handleSelectArticle(post.id)}
                        className="w-full h-full text-start flex flex-col justify-between cursor-pointer"
                      >
                        <div className="w-full min-w-0">
                          <BlogCoverImage
                            src={post.coverImage}
                            alt={postCopy.title}
                            fallbackLabel={blogCopy.listEyebrow}
                            imgClassName="group-hover:scale-[1.02] transition-transform duration-300 ease-out motion-reduce:transform-none motion-reduce:transition-none"
                          />

                          <div className="p-6 sm:p-7 space-y-3 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] dark:text-slate-300">
                              <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229]">
                                {postCopy.category}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{formatCorporateBlogDate(post.publishedAt)}</span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {post.readingTime} {blogCopy.readingTimeShort}
                              </span>
                            </div>

                            <h2 className="text-lg sm:text-xl font-bold text-[#0B1A2D] dark:text-white leading-snug font-display group-hover:underline decoration-[#0B1A2D]/40 dark:decoration-[#B7F229]/60 underline-offset-4">
                              {postCopy.title}
                            </h2>

                            <p className="text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                              {postCopy.summary}
                            </p>
                          </div>
                        </div>

                        <div className="w-full px-6 sm:px-7 py-4 border-t border-slate-100 dark:border-white/[0.12] flex items-center justify-between gap-3 text-xs">
                          <span className="text-slate-500 dark:text-slate-300 font-medium truncate min-w-0">
                            {postCopy.author}
                          </span>
                          <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229] inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap">
                            <span>{blogCopy.readMore}</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none rtl:rotate-180" />
                          </span>
                        </div>
                      </button>
                    </article>
                  </FeaturesRevealBlock>
                );
              })}
            </div>
          )}
        </CorporateContainer>
      </section>

      {/* 3. CLOSING DARK CTA BANNER */}
      <section className="py-14 sm:py-18">
        <CorporateContainer className="space-y-6">
          <FeaturesRevealBlock delayMs={40} reducedMotion={reducedMotion}>
            <FeaturesCtaBanner
              eyebrow={blogCopy.ctaBanner.eyebrow}
              title={blogCopy.ctaBanner.title}
              subtitle={blogCopy.ctaBanner.subtitle}
              primaryLabel={common.nav.register}
              onPrimary={handleRegisterCta}
              secondaryLabel={blogCopy.ctaBanner.secondaryLabel}
              onSecondary={handleOpenDemoClick}
            />
          </FeaturesRevealBlock>
          <CorporateDirectAttentionBand />
        </CorporateContainer>
      </section>

      <RoleSelectorModal
        isOpen={localDemoModalOpen}
        onClose={() => setLocalDemoModalOpen(false)}
      />
    </div>
  );
};

export default BlogView;
