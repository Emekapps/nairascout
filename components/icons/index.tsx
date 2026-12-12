import type { HTMLAttributes } from 'react';

export {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BadgePercent,
  Ban,
  Banknote,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  Calculator,
  Calendar,
  Camera,
  Check,
  CheckCheck,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  CopyPlus,
  CreditCard,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck,
  FileText,
  FileUp,
  Filter,
  Flag,
  Flame,
  Gavel,
  GitBranch,
  HelpCircle,
  History,
  Home,
  ImagePlus,
  Inbox,
  Info,
  KeyRound,
  Layers,
  LifeBuoy,
  Link2,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MailCheck,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Moon,
  Package,
  PackagePlus,
  Pause,
  Pencil,
  Percent,
  Play,
  Plus,
  QrCode,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  Scale,
  Search,
  Send,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Smartphone,
  Star,
  Store,
  Sun,
  Tag,
  Tags,
  TicketPercent,
  Trash2,
  TrendingUp,
  Truck,
  Upload,
  User,
  UserPlus,
  Users,
  Video,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';

export interface ShareArrowProps extends HTMLAttributes<HTMLSpanElement> {
  size?: number | string;
}

export function ShareArrow({
  size,
  className = 'w-4 h-4',
  style,
  ...props
}: ShareArrowProps) {
  const dimensionStyle =
    size !== undefined ? { width: size, height: size, ...style } : style;

  return (
    <span
      aria-hidden="true"
      className={`icon-share-arrow inline-block shrink-0 bg-current ${className}`}
      style={dimensionStyle}
      {...props}
    />
  );
}
