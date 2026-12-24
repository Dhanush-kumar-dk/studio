'use client';

import type { Article } from '@/lib/types';
import { useSearchParams, useRouter } from 'next/navigation';
import { useTransition, Suspense } from 'react';
import ArticleCard from './article-card';
import StoryImage from './story-image';
import Link from 'next/link';
import { ArrowRight, X } from 'lucide-react';

const categories = ['All', 'Politics', 'Sports', 'Technology', 'World'];
type Props = { articles: (Article & { _id: string })[] };

function NewsFeedContent({ articles }: Props) {
  const params = useSearchParams();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const category = categories.find(c => c === params.get('category')) ?? 'All';
  const query = params.get('search')?.trim() ?? '';

  function updateFilters(topic: string, search = query) {
    const next = new URLSearchParams(params);
    if (topic === 'All') next.delete('category');
    else next.set('category', topic);
    if (search) next.set('search', search);
    else next.delete('search');
    startTransition(() => router.replace(next.size ? '/?' + next.toString() : '/', { scroll: false }));
  }

  const results = articles.filter(a =>
    (category === 'All' || a.category === category) &&
    [a.title, a.excerpt, a.author, a.category].some(value => value?.toLowerCase().includes(query.toLowerCase()))
  ).sort((a,b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  const lead = !query && category === 'All' ? results[0] : undefined;
  const stories = lead ? results.slice(1) : results;

  return (
    <section aria-busy={pending} className="space-y-7">
      <nav aria-label="Article topics" className="flex flex-wrap justify-center gap-1 border-b pb-4 sm:gap-4">
        {categories.map(topic => (
          <button key={topic} aria-pressed={category === topic} onClick={() => updateFilters(topic)}
            className="rounded-md px-2 py-2.5 text-sm font-semibold hover:bg-muted aria-pressed:bg-foreground aria-pressed:text-background sm:px-5">
            {topic}
          </button>
        ))}
      </nav>
      {query && (
        <button onClick={() => updateFilters(category, '')} className="flex max-w-full items-center gap-3 rounded-md bg-muted px-4 py-2 text-sm">
          <span className="truncate">Search results for &ldquo;{query}&rdquo;</span>
          <X aria-hidden className="size-4 shrink-0" /><span className="sr-only">Clear search</span>
        </button>
      )}
      {lead && (
        <Link href={'/articles/' + lead.slug} className="group grid overflow-hidden rounded-lg bg-slate-900 text-white lg:grid-cols-[1.15fr_1fr]">
          <div className="relative min-h-56 bg-slate-800 max-lg:aspect-video lg:min-h-[390px]">
            <StoryImage src={lead.imageUrl} alt="" priority fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
          </div>
          <div className="flex min-w-0 flex-col justify-center gap-5 p-6 sm:p-10">
            <p className="text-xs font-bold uppercase tracking-[.16em] text-orange-300">Lead story &nbsp; / &nbsp; {lead.category}</p>
            <h2 className="break-words text-3xl font-bold leading-tight text-white group-hover:underline decoration-orange-300 decoration-2 underline-offset-4 sm:text-4xl">{lead.title}</h2>
            <p className="line-clamp-3 leading-relaxed text-slate-300">{lead.excerpt}</p>
            <span className="flex items-center justify-between gap-3 border-t border-white/20 pt-4 text-sm">
              {lead.author}
              <span className="flex shrink-0 items-center gap-2 font-semibold text-orange-300">Read story <ArrowRight className="size-4" /></span>
            </span>
          </div>
        </Link>
      )}
      {(!lead || stories.length > 0) && (
        <div className="flex items-baseline justify-between border-b pb-3">
          <h2 className="text-3xl font-bold">{query ? 'Search results' : category === 'All' ? 'More stories' : category}</h2>
          <span role="status" className="text-sm text-muted-foreground">{pending ? 'Updating...' : stories.length + (stories.length === 1 ? ' article' : ' articles')}</span>
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {stories.map(article => <ArticleCard key={article._id} article={{...article, id: article._id}} />)}
      </div>
      {!results.length && (
        <div className="rounded-lg border bg-card px-4 py-12 text-center">
          <h3 className="text-2xl font-bold">{query || category !== 'All' ? 'No matching articles' : 'No articles available yet'}</h3>
          {(query || category !== 'All') && (
            <button onClick={() => updateFilters('All', '')} className="mt-4 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Show all articles</button>
          )}
        </div>
      )}
    </section>
  );
}

export default function NewsFeed(props: Props) {
  return (
    <Suspense fallback={<div className="h-80 animate-pulse rounded-lg bg-muted" />}>
      <NewsFeedContent {...props} />
    </Suspense>
  );
}
