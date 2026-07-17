// Icon set — Lucide-style strokes inlined (stroke 1.75 for a product look).
// Ported from the Claude Design prototype (design/project/src/icons.jsx).

import type { ReactNode, SVGProps } from "react";

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "ref"> {
  size?: number;
}

function Ic({
  size = 18,
  strokeWidth = 1.75,
  children,
  ...props
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  );
}

const Home = (p: IconProps) => (
  <Ic {...p}>
    <path d="M3 11.5 12 4l9 7.5" />
    <path d="M5 10v10h14V10" />
    <path d="M10 20v-5h4v5" />
  </Ic>
);
const Board = (p: IconProps) => (
  <Ic {...p}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M8 4v16" />
    <path d="M14 4v10" />
  </Ic>
);
const Notes = (p: IconProps) => (
  <Ic {...p}>
    <path d="M5 3h11l4 4v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
    <path d="M16 3v4h4" />
    <path d="M8 12h8" />
    <path d="M8 16h6" />
  </Ic>
);
const Calendar = (p: IconProps) => (
  <Ic {...p}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18" />
    <path d="M8 3v4M16 3v4" />
  </Ic>
);
const Repeat = (p: IconProps) => (
  <Ic {...p}>
    <path d="M17 2l4 4-4 4" />
    <path d="M3 12V9a3 3 0 0 1 3-3h15" />
    <path d="M7 22l-4-4 4-4" />
    <path d="M21 12v3a3 3 0 0 1-3 3H3" />
  </Ic>
);
const Bell = (p: IconProps) => (
  <Ic {...p}>
    <path d="M6 8a6 6 0 1 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9z" />
    <path d="M10 21a2 2 0 0 0 4 0" />
  </Ic>
);
const Search = (p: IconProps) => (
  <Ic {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Ic>
);
const Settings = (p: IconProps) => (
  <Ic {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
  </Ic>
);
const Plus = (p: IconProps) => (
  <Ic {...p}>
    <path d="M12 5v14M5 12h14" />
  </Ic>
);
const PlusSm = (p: IconProps) => (
  <Ic size={14} {...p}>
    <path d="M12 5v14M5 12h14" />
  </Ic>
);
const X = (p: IconProps) => (
  <Ic {...p}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Ic>
);
const Check = (p: IconProps) => (
  <Ic {...p}>
    <path d="m5 12 5 5L20 7" />
  </Ic>
);
const Chevron = (p: IconProps) => (
  <Ic {...p}>
    <path d="m6 9 6 6 6-6" />
  </Ic>
);
const ChevR = (p: IconProps) => (
  <Ic {...p}>
    <path d="m9 6 6 6-6 6" />
  </Ic>
);
const ChevL = (p: IconProps) => (
  <Ic {...p}>
    <path d="m15 6-6 6 6 6" />
  </Ic>
);
const ArrowR = (p: IconProps) => (
  <Ic {...p}>
    <path d="M5 12h14M13 5l7 7-7 7" />
  </Ic>
);
const Pencil = (p: IconProps) => (
  <Ic {...p}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" />
  </Ic>
);
const Dots = (p: IconProps) => (
  <Ic {...p}>
    <circle cx="5" cy="12" r="1.4" />
    <circle cx="12" cy="12" r="1.4" />
    <circle cx="19" cy="12" r="1.4" />
  </Ic>
);
const DotsV = (p: IconProps) => (
  <Ic {...p}>
    <circle cx="12" cy="5" r="1.4" />
    <circle cx="12" cy="12" r="1.4" />
    <circle cx="12" cy="19" r="1.4" />
  </Ic>
);
const Comment = (p: IconProps) => (
  <Ic {...p}>
    <path d="M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5.5A8 8 0 1 1 21 12z" />
  </Ic>
);
const Paperclip = (p: IconProps) => (
  <Ic {...p}>
    <path d="M21 12.5 12.5 21a5 5 0 0 1-7-7L14 5.5a3.5 3.5 0 0 1 5 5L10.5 19a2 2 0 0 1-3-3L15 8.5" />
  </Ic>
);
const Download = (p: IconProps) => (
  <Ic {...p}>
    <path d="M12 3v12" />
    <path d="m7 10 5 5 5-5" />
    <path d="M5 21h14" />
  </Ic>
);
const Filter = (p: IconProps) => (
  <Ic {...p}>
    <path d="M3 5h18l-7 9v6l-4-2v-4z" />
  </Ic>
);
const Folder = (p: IconProps) => (
  <Ic {...p}>
    <path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </Ic>
);
const Pin = (p: IconProps) => (
  <Ic {...p}>
    <path d="M12 2v6" />
    <path d="m9 2 6 0" />
    <path d="M7 14h10l-1-6H8z" />
    <path d="M12 14v8" />
  </Ic>
);
const Bold = (p: IconProps) => (
  <Ic {...p}>
    <path d="M6 4h6.5a3.5 3.5 0 0 1 0 7H6z" />
    <path d="M6 11h7.5a3.5 3.5 0 0 1 0 7H6z" />
  </Ic>
);
const Italic = (p: IconProps) => (
  <Ic {...p}>
    <path d="M19 4h-9M14 20H5M15 4l-6 16" />
  </Ic>
);
const H1 = (p: IconProps) => (
  <Ic {...p}>
    <path d="M4 4v16M12 4v16M4 12h8" />
    <path d="M17 8l3-2v14" />
  </Ic>
);
const H2 = (p: IconProps) => (
  <Ic {...p}>
    <path d="M4 4v16M12 4v16M4 12h8" />
    <path d="M17 8a2 2 0 1 1 4 0c0 2-4 4-4 6h4" />
  </Ic>
);
const List = (p: IconProps) => (
  <Ic {...p}>
    <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
  </Ic>
);
const ListOl = (p: IconProps) => (
  <Ic {...p}>
    <path d="M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4l2-2-2-2h2" />
  </Ic>
);
const Table = (p: IconProps) => (
  <Ic {...p}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M3 10h18M3 16h18M9 4v16M15 4v16" />
  </Ic>
);
const Code = (p: IconProps) => (
  <Ic {...p}>
    <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />
  </Ic>
);
const Link = (p: IconProps) => (
  <Ic {...p}>
    <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1 1" />
    <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1-1" />
  </Ic>
);
const Eye = (p: IconProps) => (
  <Ic {...p}>
    <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </Ic>
);
const EyeOff = (p: IconProps) => (
  <Ic {...p}>
    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6 0-10-7-10-7a19.78 19.78 0 0 1 4.06-5.06" />
    <path d="M1 1l22 22" />
    <path d="M9.9 5.08A10.94 10.94 0 0 1 12 5c6 0 10 7 10 7a19.78 19.78 0 0 1-3.06 4" />
    <path d="M14.12 14.12A3 3 0 0 1 9.88 9.88" />
  </Ic>
);
const User = (p: IconProps) => (
  <Ic {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </Ic>
);
const AlertTri = (p: IconProps) => (
  <Ic {...p}>
    <path d="M10.3 3.7 2.5 18a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 3.7a2 2 0 0 0-3.4 0z" />
    <path d="M12 9v4M12 17h.01" />
  </Ic>
);
const Clock = (p: IconProps) => (
  <Ic {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Ic>
);
const Flame = (p: IconProps) => (
  <Ic {...p}>
    <path d="M12 2s4 4 4 9a4 4 0 1 1-8 0c0-2 1-3 1-3s-3 1-3 5a6 6 0 0 0 12 0c0-6-6-11-6-11z" />
  </Ic>
);
const Hash = (p: IconProps) => (
  <Ic {...p}>
    <path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18" />
  </Ic>
);
const Inbox = (p: IconProps) => (
  <Ic {...p}>
    <path d="M22 12h-6l-2 3h-4l-2-3H2" />
    <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  </Ic>
);
const Trash = (p: IconProps) => (
  <Ic {...p}>
    <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14" />
  </Ic>
);
const Briefcase = (p: IconProps) => (
  <Ic {...p}>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <path d="M3 13h18" />
  </Ic>
);
const Sparkle = (p: IconProps) => (
  <Ic {...p}>
    <path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
  </Ic>
);
const Logo = (p: IconProps) => (
  <Ic {...p}>
    <rect x="3" y="3" width="8" height="8" rx="1.5" />
    <rect x="13" y="3" width="8" height="8" rx="1.5" />
    <rect x="3" y="13" width="8" height="8" rx="1.5" />
    <path d="M13 17a4 4 0 1 0 8 0 4 4 0 0 0-8 0z" />
  </Ic>
);
const Mention = (p: IconProps) => (
  <Ic {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
  </Ic>
);
const Move = (p: IconProps) => (
  <Ic {...p}>
    <path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20" />
  </Ic>
);
const Send = (p: IconProps) => (
  <Ic {...p}>
    <path d="m22 2-7 20-4-9-9-4z" />
    <path d="M22 2 11 13" />
  </Ic>
);
const Tag = (p: IconProps) => (
  <Ic {...p}>
    <path d="M20.59 13.41 13 21a2 2 0 0 1-2.83 0L2 12.83V4a2 2 0 0 1 2-2h8.83a2 2 0 0 1 1.41.59l8.34 8.34a2 2 0 0 1 0 2.48z" />
    <circle cx="7.5" cy="7.5" r="1.5" />
  </Ic>
);
const Pause = (p: IconProps) => (
  <Ic {...p}>
    <rect x="6" y="5" width="4" height="14" rx="1" />
    <rect x="14" y="5" width="4" height="14" rx="1" />
  </Ic>
);
const Play = (p: IconProps) => (
  <Ic {...p}>
    <path d="M6 4l14 8-14 8z" />
  </Ic>
);
const Mail = (p: IconProps) => (
  <Ic {...p}>
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <path d="m3 7 9 7 9-7" />
  </Ic>
);
const Lock = (p: IconProps) => (
  <Ic {...p}>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </Ic>
);
const LogOut = (p: IconProps) => (
  <Ic {...p}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <path d="m16 17 5-5-5-5" />
    <path d="M21 12H9" />
  </Ic>
);
const Archive = (p: IconProps) => (
  <Ic {...p}>
    <rect x="3" y="4" width="18" height="5" rx="1" />
    <path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9" />
    <path d="M10 13h4" />
  </Ic>
);
const RotateCcw = (p: IconProps) => (
  <Ic {...p}>
    <path d="M3 12a9 9 0 1 0 3-6.7" />
    <path d="M3 4v5h5" />
  </Ic>
);

export const I = {
  Home,
  Board,
  Notes,
  Calendar,
  Repeat,
  Bell,
  Search,
  Settings,
  Plus,
  PlusSm,
  X,
  Check,
  Chevron,
  ChevR,
  ChevL,
  ArrowR,
  Pencil,
  Dots,
  DotsV,
  Comment,
  Paperclip,
  Download,
  Filter,
  Folder,
  Pin,
  Bold,
  Italic,
  H1,
  H2,
  List,
  ListOl,
  Table,
  Code,
  Link,
  Eye,
  EyeOff,
  User,
  AlertTri,
  Clock,
  Flame,
  Hash,
  Inbox,
  Trash,
  Briefcase,
  Sparkle,
  Logo,
  Mention,
  Move,
  Send,
  Tag,
  Pause,
  Play,
  Mail,
  Lock,
  LogOut,
  Archive,
  RotateCcw,
};

export type IconComponent = (p: IconProps) => ReactNode;
