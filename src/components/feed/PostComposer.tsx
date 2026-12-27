import React from 'react';
import { 
  Image as ImageIcon, 
  Video, 
  FileText, 
  BarChart2 
} from 'lucide-react';
import { User, ComposerMode } from '../../types';
import { Avatar } from '../common/Avatar';

interface PostComposerProps {
  currentUser: User;
  onOpenModal: (mode?: ComposerMode) => void;
  placeholder?: string;
  buttonLabel?: string;
}

export const PostComposer: React.FC<PostComposerProps> = ({
  currentUser,
  onOpenModal,
  placeholder = 'Share an update, ask a question or post a role... use #tags',
  buttonLabel = 'Pitch',
}) => {
  const actions: {
    id: ComposerMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'photo', label: 'Photo', icon: ImageIcon },
    { id: 'video', label: 'Video', icon: Video },
    { id: 'article', label: 'Article', icon: FileText },
    { id: 'poll', label: 'Poll', icon: BarChart2 },
  ];

  return (
    <div className="bg-white dark:bg-[#16171B] border border-gray-200/90 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-2xs transition-colors space-y-3.5">
      {/* Top Input Row */}
      <div className="flex items-center gap-3">
        <Avatar src={currentUser.avatar} name={currentUser.name} size="md" className="w-9 h-9 rounded-full object-cover shrink-0" />
        <button
          type="button"
          onClick={() => onOpenModal()}
          className="flex-1 text-left px-4 py-2.5 rounded-lg bg-gray-50/80 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-neutral-400 dark:text-neutral-500 text-xs sm:text-[13px] hover:border-gray-300 dark:hover:border-neutral-700 transition-colors cursor-pointer select-none truncate"
        >
          {placeholder}
        </button>
      </div>

      {/* Bottom Action Bar */}
      <div className="flex items-center justify-between gap-1 sm:gap-2 pt-0.5">
        <div className="flex items-center gap-1 sm:gap-3 overflow-x-auto no-scrollbar">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => onOpenModal(action.id)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white hover:bg-gray-100/70 dark:hover:bg-neutral-800/60 transition-colors cursor-pointer shrink-0"
              >
                <Icon className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />
                <span>{action.label}</span>
              </button>
            );
          })}
        </div>

        {/* Yellow Action Button */}
        <button
          type="button"
          onClick={() => onOpenModal()}
          className="px-5 py-1.5 rounded-lg bg-[#FDE68A] hover:bg-[#FCD34D] text-[#92400E] dark:bg-[#FFC928]/25 dark:text-[#FFC928] dark:hover:bg-[#FFC928]/35 font-semibold text-xs shadow-2xs transition-colors cursor-pointer shrink-0"
        >
          {buttonLabel}
        </button>
      </div>
    </div>
  );
};
