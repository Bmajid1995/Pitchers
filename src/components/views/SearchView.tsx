import React, { useState, useEffect } from 'react';
import { 
  Users, 
  FileText, 
  Briefcase, 
  MessageSquare, 
  Box, 
  ArrowRight, 
  Star, 
  ExternalLink,
  Tag
} from 'lucide-react';
import { User, Article, Job, Post, Project, SearchFilterType } from '../../types';
import { Avatar } from '../common/Avatar';
import { Badge } from '../common/Badge';
import { InteractiveSearchBar } from '../search/InteractiveSearchBar';

interface SearchViewProps {
  query: string;
  onQueryChange: (q: string) => void;
  users: User[];
  projects?: Project[];
  articles: Article[];
  jobs: Job[];
  posts: Post[];
  activeFilter?: SearchFilterType;
  onFilterChange?: (filter: SearchFilterType) => void;
  onSelectUser?: (user: User) => void;
  onSelectProject?: (project: Project) => void;
  onSelectArticle?: (article: Article) => void;
  onSelectJob?: (job: Job) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({
  query,
  onQueryChange,
  users,
  projects = [],
  articles,
  jobs,
  posts,
  activeFilter: controlledFilter,
  onFilterChange: controlledOnFilterChange,
  onSelectUser,
  onSelectProject,
  onSelectArticle,
  onSelectJob,
}) => {
  const [internalFilter, setInternalFilter] = useState<SearchFilterType>('people');
  const activeCategory = controlledFilter || internalFilter;

  const handleFilterChange = (newFilter: SearchFilterType) => {
    if (controlledOnFilterChange) {
      controlledOnFilterChange(newFilter);
    } else {
      setInternalFilter(newFilter);
    }
  };

  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Design Systems',
    'Seed Round',
    'Sophie Clarke',
    'Remote Engineering',
    'Pitchers Studio',
  ]);

  const q = query.trim().toLowerCase();

  const matchingUsers = q
    ? users.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.handle.toLowerCase().includes(q) ||
          u.role.toLowerCase().includes(q)
      )
    : users;

  const matchingProjects = q
    ? projects.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      )
    : projects;

  const matchingArticles = q
    ? articles.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q)
      )
    : articles;

  const matchingJobs = q
    ? jobs.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.tags.some((t) => t.toLowerCase().includes(q))
      )
    : jobs;

  const matchingPosts = q
    ? posts.filter((p) => p.content.toLowerCase().includes(q) || p.author.name.toLowerCase().includes(q))
    : posts;

  const counts: Partial<Record<SearchFilterType, number>> = {
    people: matchingUsers.length,
    projects: matchingProjects.length,
    jobs: matchingJobs.length,
    posts: matchingPosts.length,
    articles: matchingArticles.length,
  };

  const totalResults =
    matchingUsers.length +
    matchingProjects.length +
    matchingArticles.length +
    matchingJobs.length +
    matchingPosts.length;

  const handleRecentClick = (term: string) => {
    onQueryChange(term);
  };

  const clearRecent = () => {
    setRecentSearches([]);
  };

  return (
    <div className="space-y-6">
      {/* Interactive Search Bar matching screenshot */}
      <InteractiveSearchBar
        query={query}
        onQueryChange={onQueryChange}
        activeFilter={activeCategory}
        onFilterChange={handleFilterChange}
        onSubmit={() => {}}
        counts={counts}
        autoFocus={!query}
      />

      {/* When no query is entered: show recent searches & suggestions */}
      {!q && (
        <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-5 shadow-xs space-y-4">
          {recentSearches.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span className="font-semibold uppercase tracking-wider">Recent Searches</span>
                <button
                  onClick={clearRecent}
                  className="hover:text-neutral-700 dark:hover:text-white transition-colors"
                >
                  Clear all
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    onClick={() => handleRecentClick(term)}
                    className="px-3 py-1.5 rounded-xl text-xs bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-[#FFC928]/30 hover:text-neutral-950 transition-colors flex items-center gap-1.5"
                  >
                    <span>{term}</span>
                    <ArrowRight className="w-3 h-3 text-neutral-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 dark:border-neutral-800 space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Popular Topics on Pitchers
            </span>
            <div className="flex flex-wrap gap-2">
              {['Design Systems', 'Pre-seed Pitching', 'Minimalist Architecture', 'Rust Systems', 'Product Design Tokens'].map(
                (topic) => (
                  <button
                    key={topic}
                    onClick={() => onQueryChange(topic)}
                    className="px-3 py-1 rounded-lg text-xs border border-slate-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors"
                  >
                    {topic}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {/* Results Content */}
      <div className="space-y-5">
        {q && (
          <p className="text-xs text-neutral-500 px-1">
            Found <strong className="text-neutral-900 dark:text-white font-semibold tabular-nums">{totalResults}</strong> matching results for "{query}"
          </p>
        )}

        {/* People Results */}
        {(activeCategory === 'all' || activeCategory === 'people') && matchingUsers.length > 0 && (
          <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-neutral-800">
              <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider flex items-center gap-2">
                <Users className="w-3.5 h-3.5 text-[#FFC928]" />
                <span>People</span>
              </h3>
              <Badge count={matchingUsers.length} variant="neutral" size="xs" />
            </div>

            <div className="divide-y divide-slate-100 dark:divide-neutral-800/80">
              {matchingUsers.map((user) => (
                <div
                  key={user.id}
                  onClick={() => onSelectUser?.(user)}
                  className="py-3 flex items-center justify-between cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-800/40 p-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Avatar src={user.avatar} name={user.name} size="md" />
                    <div>
                      <p className="text-xs sm:text-sm font-semibold text-neutral-900 dark:text-white hover:underline">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        {user.role} {user.company && `at ${user.company}`} · @{user.handle}
                      </p>
                      {user.location && (
                        <p className="text-[10px] text-neutral-400 mt-0.5">
                          {user.location}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-[#B87A00] dark:text-[#FFC928] font-medium shrink-0">View profile →</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Projects Results */}
        {(activeCategory === 'all' || activeCategory === 'projects') && matchingProjects.length > 0 && (
          <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-neutral-800">
              <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider flex items-center gap-2">
                <Box className="w-3.5 h-3.5 text-[#FFC928]" />
                <span>Projects & Ventures</span>
              </h3>
              <Badge count={matchingProjects.length} variant="accent" size="xs" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              {matchingProjects.map((proj) => (
                <div
                  key={proj.id}
                  onClick={() => onSelectProject?.(proj)}
                  className="p-4 rounded-xl border border-slate-200/80 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-900/40 cursor-pointer transition-all space-y-2.5 group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FFC928]/15 text-[#B87A00] dark:text-[#FFC928]">
                        {proj.category}
                      </span>
                      <h4 className="text-sm font-bold text-neutral-900 dark:text-white mt-1 group-hover:underline">
                        {proj.title}
                      </h4>
                    </div>
                    <span className="text-xs font-semibold text-neutral-500 flex items-center gap-1 shrink-0">
                      <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                      <span>{proj.starsCount}</span>
                    </span>
                  </div>

                  <p className="text-xs text-neutral-600 dark:text-neutral-300 line-clamp-2 leading-relaxed">
                    {proj.tagline}
                  </p>

                  <div className="flex items-center justify-between pt-2 text-[11px] text-neutral-400 border-t border-slate-200/50 dark:border-neutral-800/60">
                    <div className="flex items-center gap-1.5">
                      <Avatar src={proj.creator.avatar} name={proj.creator.name} size="xs" />
                      <span className="truncate">{proj.creator.name}</span>
                    </div>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10">
                      {proj.stage}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Jobs Results */}
        {(activeCategory === 'all' || activeCategory === 'jobs') && matchingJobs.length > 0 && (
          <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-neutral-800">
              <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider flex items-center gap-2">
                <Briefcase className="w-3.5 h-3.5 text-[#FFC928]" />
                <span>Jobs & Roles</span>
              </h3>
              <Badge count={matchingJobs.length} variant="neutral" size="xs" />
            </div>

            <div className="divide-y divide-slate-100 dark:divide-neutral-800/80">
              {matchingJobs.map((job) => (
                <div
                  key={job.id}
                  onClick={() => onSelectJob?.(job)}
                  className="py-3 p-2 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800/40 cursor-pointer transition-colors flex items-center justify-between gap-3"
                >
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white hover:underline">
                      {job.title}
                    </h4>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      {job.company} · {job.location} · {job.salary}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-xs font-semibold text-neutral-700 dark:text-neutral-300 shrink-0">
                    {job.type}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Posts Results */}
        {(activeCategory === 'all' || activeCategory === 'posts') && matchingPosts.length > 0 && (
          <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-neutral-800">
              <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider flex items-center gap-2">
                <MessageSquare className="w-3.5 h-3.5 text-[#FFC928]" />
                <span>Pitches & Posts</span>
              </h3>
              <Badge count={matchingPosts.length} variant="neutral" size="xs" />
            </div>

            <div className="divide-y divide-slate-100 dark:divide-neutral-800/80">
              {matchingPosts.map((post) => (
                <div key={post.id} className="py-3 p-2 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs">
                    <Avatar src={post.author.avatar} name={post.author.name} size="xs" />
                    <span className="font-semibold text-neutral-900 dark:text-white">
                      {post.author.name}
                    </span>
                    <span className="text-neutral-400">@{post.author.handle}</span>
                    <span className="text-neutral-400">· {post.createdAt}</span>
                  </div>
                  <p className="text-xs text-neutral-700 dark:text-neutral-300 line-clamp-3 leading-relaxed">
                    {post.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Articles Results */}
        {(activeCategory === 'all' || activeCategory === 'articles') && matchingArticles.length > 0 && (
          <div className="bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-neutral-800">
              <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-[#FFC928]" />
                <span>Articles & Essays</span>
              </h3>
              <Badge count={matchingArticles.length} variant="neutral" size="xs" />
            </div>

            <div className="divide-y divide-slate-100 dark:divide-neutral-800/80">
              {matchingArticles.map((art) => (
                <div
                  key={art.id}
                  onClick={() => onSelectArticle?.(art)}
                  className="py-3 p-2 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800/40 cursor-pointer transition-colors space-y-1 group"
                >
                  <span className="text-[11px] font-semibold text-[#B87A00] dark:text-[#FFC928]">
                    {art.category} · {art.readTime}
                  </span>
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white group-hover:underline">
                    {art.title}
                  </h4>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                    {art.excerpt}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {totalResults === 0 && (
          <div className="p-12 text-center bg-white dark:bg-[#12161D] rounded-2xl border border-slate-200 dark:border-neutral-800 space-y-2">
            <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              No matching results found for "{query}"
            </p>
            <p className="text-xs text-neutral-400">
              Try switching filters (e.g. People, Projects, Jobs) or trying different keywords.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
