"use client";

import Link from 'next/link';
import Image from 'next/image';
import { Search, PlusCircle, Menu } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import UserNav from './user-nav';
import { ThemeToggle } from './theme-toggle';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, useState, useEffect, Suspense } from 'react';
import Logo from '../Assest/signal-2025-09-01-172433.jpeg';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';
import { useAuth } from '@/hooks/use-auth';
import type { User } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';

function HeaderContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const defaultSearch = searchParams.get('search') ?? '';
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const supabase = createClient();

  useEffect(() => {
    async function fetchUserRole() {
      if (user) {
        const { data } = await supabase
          .from('users')
          .select('*')
          .eq('id', user.id)
          .single();
          
        if (data) {
          setCurrentUser(data);
        }
      } else {
        setCurrentUser(null);
      }
    }
    fetchUserRole();
  }, [user]);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const searchQuery = String(formData.get('search') ?? '').trim();

    const params = new URLSearchParams(pathname === '/' ? searchParams : undefined);
    if (searchQuery) {
      params.set('search', searchQuery);
    } else {
      params.delete('search');
    }

    const destination = params.size ? '/?' + params.toString() : '/';
    if (pathname === '/') router.replace(destination);
    else router.push(destination);
    setIsSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-md transition-colors duration-200">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2 sm:gap-3 transition-opacity hover:opacity-90 shrink-0">
          <Image
            src={Logo}
            alt="Debt & Dominion"
            width={32}
            height={32}
            className="h-8 w-8 rounded-md object-contain shrink-0"
            priority
          />
          <div className="hidden sm:flex items-center gap-1.5">
            <span className="font-headline text-lg sm:text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-orange-600 dark:group-hover:text-orange-400">
              Debt & Dominion
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden xl:flex items-center gap-6 text-sm font-medium text-muted-foreground">
          <Link href="/" className="transition-colors hover:text-orange-600 dark:hover:text-orange-400">
            Latest
          </Link>
          <Link href="/?category=Technology" className="transition-colors hover:text-orange-600 dark:hover:text-orange-400">
            Tech & AI
          </Link>
          <Link href="/?category=Politics" className="transition-colors hover:text-orange-600 dark:hover:text-orange-400">
            Politics
          </Link>
          <Link href="/?category=World" className="transition-colors hover:text-orange-600 dark:hover:text-orange-400">
            World Affairs
          </Link>
          <Link href="/about" className="transition-colors hover:text-orange-600 dark:hover:text-orange-400">
            About
          </Link>
          <Link href="/#products" className="transition-colors hover:text-orange-600 dark:hover:text-orange-400">
            Products
          </Link>
          <Link href="/newsletter" className="transition-colors hover:text-orange-600 dark:hover:text-orange-400">
            Newsletter
          </Link>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Search Popover */}
          <Popover open={isSearchOpen} onOpenChange={setIsSearchOpen}>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-foreground">
                <Search className="h-4 w-4" />
                <span className="sr-only">Search</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[calc(100vw-2rem)] sm:w-80 max-w-sm border border-border/80 p-2 shadow-lg">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <Input
                    type="search"
                    name="search" aria-label="Search articles"
                    placeholder="Search articles & topics..."
                    className="pl-9 text-sm focus-visible:ring-orange-500"
                    defaultValue={defaultSearch}
                    autoFocus
                  />
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                </div>
                <Button type="submit" className="hidden">Search</Button>
              </form>
            </PopoverContent>
          </Popover>

          {/* Light / Dark Mode Toggle */}
          <ThemeToggle />

          {/* Create Post Action for Admin, Editor, Author */}
          {(currentUser?.role === 'Admin' || currentUser?.role === 'Editor' || currentUser?.role === 'Author') && (
            <Button asChild size="sm" className="bg-orange-600 font-medium text-white hover:bg-orange-700 dark:bg-orange-500 dark:text-slate-950 dark:hover:bg-orange-400">
              <Link aria-label="Create post" href="/create-post" className="flex items-center gap-1.5">
                <PlusCircle className="h-4 w-4" />
                <span className="hidden sm:inline">Create Post</span>
              </Link>
            </Button>
          )}

          {/* User Nav */}
          <UserNav />

          {/* Mobile Navigation Drawer */}
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 text-muted-foreground hover:text-foreground xl:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 max-w-[calc(100vw-3rem)] p-6">
              <SheetHeader className="text-left mb-6">
                <SheetTitle className="flex items-center gap-2 font-headline text-lg font-bold">
                  <Image
                    src={Logo}
                    alt="Debt & Dominion"
                    width={28}
                    height={28}
                    className="h-7 w-7 rounded object-contain"
                  />
                  <span>Debt & Dominion</span>
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-3.5 text-base font-medium">
                <Link
                  href="/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="transition-colors hover:text-orange-600 dark:hover:text-orange-400"
                >
                  Latest Stories
                </Link>
                <div className="h-px bg-border/60 my-1" />
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Categories</span>
                <Link
                  href="/?category=Technology"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="pl-2 text-sm text-muted-foreground hover:text-foreground"
                >
                  Technology & AI
                </Link>
                <Link
                  href="/?category=Politics"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="pl-2 text-sm text-muted-foreground hover:text-foreground"
                >
                  Politics & Policy
                </Link>
                <Link
                  href="/?category=World"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="pl-2 text-sm text-muted-foreground hover:text-foreground"
                >
                  World Affairs
                </Link>
                <Link
                  href="/?category=Sports"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="pl-2 text-sm text-muted-foreground hover:text-foreground"
                >
                  Sports & Analytics
                </Link>
                <div className="h-px bg-border/60 my-1" />
                <Link
                  href="/about"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="transition-colors hover:text-orange-600 dark:hover:text-orange-400"
                >
                  About Publication
                </Link>
                <Link
                  href="/#products"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="transition-colors hover:text-orange-600 dark:hover:text-orange-400"
                >
                  Research Products
                </Link>
                <Link
                  href="/newsletter"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="transition-colors hover:text-orange-600 dark:hover:text-orange-400"
                >
                  Newsletter
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export default function Header() {
  return (
    <Suspense fallback={
      <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src={Logo}
              alt="Debt & Dominion"
              width={32}
              height={32}
              className="h-8 w-8 rounded-md object-contain shrink-0"
              priority
            />
            <span className="font-headline text-lg sm:text-xl font-bold tracking-tight text-foreground">Debt & Dominion</span>
          </Link>
        </div>
      </header>
    }>
      <HeaderContent />
    </Suspense>
  );
}
