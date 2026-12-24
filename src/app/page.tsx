import { Metadata } from 'next';
import { getArticles } from '@/app/actions';
import NewsFeed from '@/components/news-feed';
import { Suspense } from 'react';
import Header from '@/components/header';
import Footer from '@/components/footer';
import Newsletter from '@/components/newsletter';
import Team from '@/components/team';
import AboutPublication from '@/components/about-publication';
import EditorialProducts from '@/components/editorial-products';
import { BreadcrumbJsonLd } from '@/components/schema-org';
import { siteConfig } from '@/lib/site-config';

export const metadata: Metadata = {
  title: siteConfig.title,
  description: siteConfig.description,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    title: siteConfig.title,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    images: [
      {
        url: `${siteConfig.url}/og.png`,
        width: 1200,
        height: 630,
        alt: 'Debt & Dominion — Geopolitics, Finance & Global Power Intelligence',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.title,
    description: siteConfig.description,
    images: [`${siteConfig.url}/og.png`],
  },
};

export default async function Home() {
  const articles = await getArticles();
  return (
    <>
      <BreadcrumbJsonLd
        items={[{ name: 'Home', item: '/' }]}
      />
      <Header />
      <main className="flex-1 bg-background">
        <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <header className="mb-4 border-b-4 border-double border-foreground pb-6 text-center">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-primary">Finance · Politics · Technology</p>
            <h1 className="my-3 font-headline text-[clamp(2rem,8vw,6rem)] font-bold leading-none tracking-[-.05em]">
              Debt <span className="italic text-primary">&amp;</span> Dominion
            </h1>
            <p className="text-sm text-muted-foreground sm:text-base">Reporting on global markets and the politics of power.</p>
          </header>
          <Suspense>
            <NewsFeed articles={articles} />
          </Suspense>
        </div>
        <EditorialProducts />
        <Team />
        <AboutPublication />
      </main>
      <Newsletter />
      <Footer />
    </>
  );
}

export const revalidate = 300;
