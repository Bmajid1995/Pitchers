import React, { useState, useRef } from 'react';
import {
  Briefcase,
  X,
  MapPin,
  DollarSign,
  Plus,
  Bold,
  Italic,
  Heading2,
  List,
  Sparkles,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  Building2,
  AlertCircle,
  Save,
} from 'lucide-react';
import { Project } from '../../types';

export interface CompanyJobPayload {
  title: string;
  department: string;
  location: string;
  workplace: 'remote' | 'on-site' | 'hybrid';
  type: 'Full-time' | 'Contract' | 'Remote' | 'Hybrid';
  experienceLevel: string;
  salary: string;
  description: string;
  skills: string[];
  requirements: string[];
  benefits: string[];
  deadline: string;
  status: 'open' | 'draft';
}

interface CompanyPostJobModalProps {
  project: Project;
  onClose: () => void;
  onSubmit: (payload: CompanyJobPayload) => void;
}

const DEPARTMENTS = ['Engineering', 'Product', 'Design', 'Growth & Marketing', 'Sales & Partnerships', 'Operations', 'Finance & Legal', 'Data & AI'];
const EXPERIENCE_LEVELS = ['Entry Level', 'Mid-Level (2–4 yrs)', 'Senior (5+ yrs)', 'Lead / Staff', 'Director / Executive'];
const SUGGESTED_SKILLS = [
  'React',
  'TypeScript',
  'Node.js',
  'Python',
  'Figma',
  'Product Strategy',
  'SQL',
  'AWS',
  'UI/UX Design',
  'Growth Marketing',
  'Next.js',
  'AI / ML',
];
const SUGGESTED_BENEFITS = ['Equity Package', 'Remote-first', 'Health Insurance', 'Learning Stipend', 'Flexible Hours', 'Paid Time Off'];

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700/80 bg-white dark:bg-[#0D1117] text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#FFC928]/60 focus:border-[#FFC928] transition-all';
const labelCls = 'block text-xs font-semibold text-neutral-800 dark:text-neutral-200 mb-1.5';

export const CompanyPostJobModal: React.FC<CompanyPostJobModalProps> = ({
  project,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [workplace, setWorkplace] = useState<'remote' | 'hybrid' | 'on-site'>('remote');
  const [type, setType] = useState<'Full-time' | 'Contract' | 'Remote' | 'Hybrid'>('Full-time');
  const [experienceLevel, setExperienceLevel] = useState('Mid-Level (2–4 yrs)');
  const [location, setLocation] = useState('Remote');
  const [salary, setSalary] = useState('');
  const [description, setDescription] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillDraft, setSkillDraft] = useState('');
  const [requirements, setRequirements] = useState<string[]>([]);
  const [reqDraft, setReqDraft] = useState('');
  const [benefits, setBenefits] = useState<string[]>([]);
  const [deadline, setDeadline] = useState('');
  const [showExtras, setShowExtras] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const descRef = useRef<HTMLTextAreaElement>(null);

  const initials = project.title
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const addSkill = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    if (!skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setSkills((prev) => [...prev, clean]);
    }
    setSkillDraft('');
    if (errorMsg) setErrorMsg('');
  };

  const addRequirement = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    setRequirements((prev) => [...prev, clean]);
    setReqDraft('');
  };

  const toggleBenefit = (b: string) => {
    setBenefits((prev) => (prev.includes(b) ? prev.filter((x) => x !== b) : [...prev, b]));
  };

  const insertFormat = (prefix: string, suffix = '', placeholder = 'text') => {
    const el = descRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = description.slice(start, end) || placeholder;
    const next = description.slice(0, start) + prefix + selected + suffix + description.slice(end);
    setDescription(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    }, 0);
  };

  const applyTemplate = () => {
    const roleName = title.trim() || 'Team Member';
    setDescription(
      `## About the Role\nWe are looking for a driven ${roleName} to join ${project.title} and help shape our core products in ${project.category || 'Technology'}.\n\n## What You'll Do\n- Own high-impact features from discovery through launch\n- Collaborate closely with founders, designers, and engineers\n- Raise the bar on quality, speed, and customer outcomes\n\n## Who You Are\n- Self-starter who thrives in a fast-moving startup environment\n- Strong communicator with a bias for action`
    );
    if (errorMsg) setErrorMsg('');
  };

  const handleAction = (status: 'open' | 'draft') => {
    if (!title.trim()) {
      setErrorMsg('Please enter a job title.');
      return;
    }
    if (status === 'open') {
      if (description.trim().length < 20) {
        setErrorMsg('Please write a job description (at least 20 characters).');
        return;
      }
      if (skills.length === 0) {
        setErrorMsg('Please add at least one required skill.');
        return;
      }
    }

    onSubmit({
      title: title.trim(),
      department,
      location: location.trim() || (workplace === 'remote' ? 'Remote' : 'On-site'),
      workplace,
      type,
      experienceLevel,
      salary: salary.trim() || 'Competitive + Equity',
      description:
        description.trim() ||
        `Join ${project.title} as ${title.trim()}. Help us build standout solutions in ${project.category || 'Technology'}.`,
      skills,
      requirements,
      benefits,
      deadline,
      status,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#12161D] border border-slate-200 dark:border-neutral-800 rounded-3xl w-full max-w-4xl max-h-[92vh] shadow-2xl flex flex-col overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-slate-100 dark:border-neutral-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#FFF6D6] dark:bg-amber-950/40 border border-[#F4DC8C] dark:border-amber-800/50 flex items-center justify-center shrink-0">
              <Briefcase className="w-5 h-5 text-[#B87A00] dark:text-[#FFC928]" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base sm:text-lg text-neutral-950 dark:text-white truncate">
                Post a Job at {project.title}
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                Published roles appear on your company page and in the Pitchers Jobs feed.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1 px-5 sm:px-7 py-5">
          {errorMsg && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT: Form Fields */}
            <div className="lg:col-span-8 space-y-5">
              {/* Section 1: Role Basics */}
              <div className="space-y-4">
                <div>
                  <label className={labelCls}>
                    Job Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="e.g. Senior Frontend Engineer"
                    className={inputCls}
                    autoFocus
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className={labelCls}>Department / Team</label>
                    <select value={department} onChange={(e) => setDepartment(e.target.value)} className={inputCls}>
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Experience Level</label>
                    <select value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)} className={inputCls}>
                      {EXPERIENCE_LEVELS.map((l) => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className={labelCls}>Workplace Mode</label>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 border border-slate-200/80 dark:border-neutral-700/70">
                      {(
                        [
                          { id: 'remote', label: 'Remote' },
                          { id: 'hybrid', label: 'Hybrid' },
                          { id: 'on-site', label: 'On-site' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setWorkplace(opt.id);
                            if (opt.id === 'remote' && (!location || location === 'San Francisco, CA')) {
                              setLocation('Remote');
                            } else if (opt.id !== 'remote' && location === 'Remote') {
                              setLocation('');
                            }
                          }}
                          className={`py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            workplace === opt.id
                              ? 'bg-[#FFC928] text-neutral-950 shadow-2xs'
                              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Employment Type</label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as CompanyJobPayload['type'])}
                      className={inputCls}
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Remote">Remote</option>
                      <option value="Hybrid">Hybrid</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className={labelCls}>Location</label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder={workplace === 'remote' ? 'Remote / Worldwide' : 'e.g. London, UK'}
                        className={`${inputCls} pl-9`}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Salary / Compensation</label>
                    <div className="relative">
                      <DollarSign className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={salary}
                        onChange={(e) => setSalary(e.target.value)}
                        placeholder="e.g. $120k – $160k + Equity"
                        className={`${inputCls} pl-9`}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: Description */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                    Job Description <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={applyTemplate}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B87A00] dark:text-[#FFC928] hover:underline cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    Use starter template
                  </button>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-neutral-700/80 overflow-hidden focus-within:ring-2 focus-within:ring-[#FFC928]/60 focus-within:border-[#FFC928] transition-all">
                  <div className="flex items-center gap-1 px-2.5 py-2 bg-neutral-50 dark:bg-neutral-900 border-b border-slate-200 dark:border-neutral-800">
                    <button
                      type="button"
                      onClick={() => insertFormat('**', '**', 'bold')}
                      className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"
                      title="Bold"
                    >
                      <Bold className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormat('*', '*', 'italic')}
                      className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"
                      title="Italic"
                    >
                      <Italic className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormat('\n## ', '', 'Section Heading')}
                      className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"
                      title="Heading"
                    >
                      <Heading2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertFormat('\n- ', '', 'Responsibility')}
                      className="p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 cursor-pointer"
                      title="Bullet list"
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                    <span className="ml-auto text-[11px] text-neutral-400 tabular-nums">
                      {description.length} chars
                    </span>
                  </div>
                  <textarea
                    ref={descRef}
                    rows={6}
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="Describe the role, core responsibilities, team culture, and what success looks like in the first 90 days..."
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-[#0D1117] text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none resize-y leading-relaxed"
                  />
                </div>
              </div>

              {/* Section 3: Skills */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                    Required Skills <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[11px] text-neutral-400 tabular-nums">{skills.length} added</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={skillDraft}
                    onChange={(e) => setSkillDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ',') {
                        e.preventDefault();
                        addSkill(skillDraft);
                      }
                    }}
                    placeholder="Type a skill (e.g. React, Figma) and press Enter"
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() => addSkill(skillDraft)}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-neutral-100 dark:bg-neutral-800 hover:bg-[#FFC928] text-neutral-800 dark:text-neutral-200 hover:text-neutral-950 transition-colors shrink-0 cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>

                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#FFF6D6] dark:bg-amber-950/40 text-[#8A5B00] dark:text-amber-200 border border-[#F4DC8C] dark:border-amber-800/50"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => setSkills((prev) => prev.filter((s) => s !== skill))}
                          className="hover:text-neutral-950 dark:hover:text-white cursor-pointer"
                          aria-label={`Remove ${skill}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-neutral-400">
                    Quick add:
                  </span>
                  {SUGGESTED_SKILLS.filter((s) => !skills.includes(s))
                    .slice(0, 8)
                    .map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => addSkill(s)}
                        className="text-[11px] px-2 py-0.5 rounded-md border border-slate-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-[#FFC928] hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
                      >
                        + {s}
                      </button>
                    ))}
                </div>
              </div>

              {/* Section 4: Optional Extras */}
              <div className="pt-2 border-t border-slate-100 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setShowExtras((v) => !v)}
                  className="text-xs font-bold text-neutral-700 dark:text-neutral-300 hover:text-[#B87A00] dark:hover:text-[#FFC928] flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className={`w-3.5 h-3.5 transition-transform ${showExtras ? 'rotate-45' : ''}`} />
                  <span>{showExtras ? 'Hide optional requirements & benefits' : 'Add requirements, benefits & deadline (optional)'}</span>
                </button>

                {showExtras && (
                  <div className="mt-4 space-y-4">
                    <div>
                      <label className={labelCls}>Key Requirements</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={reqDraft}
                          onChange={(e) => setReqDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addRequirement(reqDraft);
                            }
                          }}
                          placeholder="e.g. 3+ years shipping production React apps"
                          className={inputCls}
                        />
                        <button
                          type="button"
                          onClick={() => addRequirement(reqDraft)}
                          className="px-3.5 rounded-xl text-xs font-bold bg-neutral-100 dark:bg-neutral-800 hover:bg-[#FFC928] hover:text-neutral-950 cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                      {requirements.length > 0 && (
                        <ul className="mt-2 space-y-1.5">
                          {requirements.map((req, idx) => (
                            <li
                              key={idx}
                              className="flex items-center justify-between gap-2 text-xs text-neutral-700 dark:text-neutral-300 px-3 py-1.5 rounded-lg bg-neutral-50 dark:bg-[#0D1117] border border-slate-200/80 dark:border-neutral-800"
                            >
                              <span className="truncate">• {req}</span>
                              <button
                                type="button"
                                onClick={() => setRequirements((prev) => prev.filter((_, i) => i !== idx))}
                                className="text-neutral-400 hover:text-rose-500 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div>
                      <label className={labelCls}>Benefits & Perks</label>
                      <div className="flex flex-wrap gap-1.5">
                        {SUGGESTED_BENEFITS.map((b) => {
                          const active = benefits.includes(b);
                          return (
                            <button
                              key={b}
                              type="button"
                              onClick={() => toggleBenefit(b)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                                active
                                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-white dark:bg-[#0D1117] border-slate-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-300'
                              }`}
                            >
                              {active ? '✓ ' : '+ '}
                              {b}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="sm:w-1/2">
                      <label className={labelCls}>Application Deadline</label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="date"
                          value={deadline}
                          onChange={(e) => setDeadline(e.target.value)}
                          className={`${inputCls} pl-9`}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT: Live Preview Card */}
            <div className="lg:col-span-4 lg:sticky lg:top-2 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                Live Listing Preview
              </p>
              <div className="rounded-2xl border border-slate-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-[#0D1117] p-4 space-y-3.5">
                <div className="flex items-start gap-3">
                  {project.logo ? (
                    <img
                      src={project.logo}
                      alt={project.title}
                      className="w-11 h-11 rounded-xl object-cover border border-slate-200 dark:border-neutral-700 bg-white shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-neutral-900 dark:bg-[#FFC928] text-white dark:text-neutral-950 font-extrabold text-sm flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-sm text-neutral-950 dark:text-white truncate">
                      {title.trim() || 'Job Title'}
                    </h4>
                    <p className="text-xs text-neutral-500 flex items-center gap-1 truncate mt-0.5">
                      <Building2 className="w-3 h-3 shrink-0" />
                      {project.title}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/15 text-[#8A5B00] dark:text-[#FFC928]">
                    {type}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-neutral-200/70 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 capitalize">
                    {workplace}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-blue-500/10 text-blue-700 dark:text-blue-300">
                    {department}
                  </span>
                </div>

                <div className="space-y-1 text-xs text-neutral-600 dark:text-neutral-400">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-neutral-400" />
                    <span className="truncate">{location.trim() || 'Remote'}</span>
                  </p>
                  <p className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                    <DollarSign className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{salary.trim() || 'Competitive + Equity'}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 shrink-0 text-neutral-400" />
                    <span className="truncate">{experienceLevel}</span>
                  </p>
                </div>

                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed line-clamp-4 border-t border-slate-200/70 dark:border-neutral-800 pt-3">
                  {description.trim()
                    ? description.replace(/##\s*/g, '').replace(/\*\*/g, '')
                    : 'Your role description will appear here as you write it.'}
                </p>

                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {skills.slice(0, 6).map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-white dark:bg-[#161B22] border border-slate-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300"
                      >
                        {s}
                      </span>
                    ))}
                    {skills.length > 6 && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] text-neutral-400">
                        +{skills.length - 6}
                      </span>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-neutral-800 text-[11px] text-neutral-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Just now
                  </span>
                  {deadline && <span>Due {deadline}</span>}
                </div>
              </div>

              <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/50 p-3 flex items-start gap-2 text-[11px] text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Adding a clear description and 3–6 skills improves qualified applicant matches.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-7 py-4 border-t border-slate-100 dark:border-neutral-800 bg-neutral-50/60 dark:bg-[#0D1117]/60 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 text-xs sm:text-sm font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleAction('draft')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#161B22] text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200 hover:border-[#FFC928] transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save as Draft
            </button>
            <button
              type="button"
              onClick={() => handleAction('open')}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 font-bold text-xs sm:text-sm shadow-xs transition-all cursor-pointer"
            >
              <Briefcase className="w-4 h-4" />
              Publish Job
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
