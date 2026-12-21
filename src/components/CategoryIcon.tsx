import {
  Briefcase,
  Car,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  MoreHorizontal,
  PlusCircle,
  Repeat,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Utensils,
  Zap,
} from 'lucide-react'

const ICON_MAP = {
  Utensils,
  Home,
  Car,
  Zap,
  Sparkles,
  HeartPulse,
  ShoppingBag,
  GraduationCap,
  Repeat,
  MoreHorizontal,
  Briefcase,
  Laptop,
  TrendingUp,
  RotateCcw,
  PlusCircle,
}

export function CategoryIcon({ name, size = 18 }: { name: string; size?: number }) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] ?? MoreHorizontal
  return <Icon size={size} />
}
