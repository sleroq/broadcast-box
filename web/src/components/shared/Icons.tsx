import {
  ClipboardDocumentIcon, CodeBracketSquareIcon, LanguageIcon, PlayIcon,
  SquaresPlusIcon, VideoCameraIcon,
} from '@heroicons/react/24/outline';

const icons = {
  Play: PlayIcon,
  Camera: VideoCameraIcon,
  SquaresPlus: SquaresPlusIcon,
  CodeBracketSquare: CodeBracketSquareIcon,
  Language: LanguageIcon,
  Copy: ClipboardDocumentIcon,
};

export type IconType = keyof typeof icons;

export function getIcon(name: IconType) {
  const Icon = icons[name];
  return <Icon className="size-5 shrink-0" />;
}
