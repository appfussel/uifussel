import {
  ChevronDown as LucideChevronDown,
  ChevronLeft as LucideChevronLeft,
  ChevronRight as LucideChevronRight,
  Check,
  Copy,
  Heart,
  House,
  Info,
  Minus,
  Package,
  Plus,
  RefreshCw,
  Scale,
  Search,
  Settings,
  SlidersHorizontal,
  Square,
  SquareArrowOutUpRight,
  SquareTerminal,
  X,
  type LucideIcon,
} from "@lucide/svelte";

export type IconType = LucideIcon;

/** The icons the shared parts draw; the apps add their own next to them. */
export const ChevronDown = LucideChevronDown;
export const ChevronRight = LucideChevronRight;
export const ChevronLeft = LucideChevronLeft;
export const CheckIcon = Check;
export const CloseIcon = X;
export const PlusIcon = Plus;
export const MinusIcon = Minus;
export const MaximizeIcon = Square;
export const CopyIcon = Copy;
export const RefreshIcon = RefreshCw;
export const GearIcon = Settings;
/** The settings of one project, as opposed to the app's (`GearIcon`). */
export const ProjectSettingsIcon = SlidersHorizontal;
export const HomeIcon = House;
export const ConsoleIcon = SquareTerminal;
export const SearchIcon = Search;
export const PackageIcon = Package;
export const InfoIcon = Info;
export const LicenseIcon = Scale;
export const ThanksIcon = Heart;
/** Opens a page in the browser. */
export const ExternalIcon = SquareArrowOutUpRight;

/** Icons drawn smaller than 16px unless a size is given; an app can add its own. */
export const defaultSizes = new Map<IconType, number>([[ChevronDown, 12], [ChevronRight, 12], [ChevronLeft, 12], [CloseIcon, 10]]);
