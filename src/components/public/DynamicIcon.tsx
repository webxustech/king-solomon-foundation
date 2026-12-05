import React from "react";
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  Compass,
  Globe,
  GraduationCap,
  HandHeart,
  Heart,
  HeartPulse,
  Home,
  Leaf,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
  GraduationCap,
  BookOpen,
  HandHeart,
  Heart,
  HeartPulse,
  Briefcase,
  Building2,
  Calendar,
  Compass,
  Globe,
  Home,
  Leaf,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  Award,
};

export function DynamicIcon({
  name,
  size = 24,
  strokeWidth = 2,
}: {
  name?: string;
  size?: number;
  strokeWidth?: number;
}) {
  const Icon = (name && ICON_MAP[name]) || Sparkles;
  return <Icon size={size} strokeWidth={strokeWidth} />;
}
