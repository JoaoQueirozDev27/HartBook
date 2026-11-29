import React from 'react';
import { icons as LucideIcons } from 'lucide-react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

function createLucideIcon(IconComponent: React.ComponentType<React.SVGProps<SVGSVGElement>>) {
  return function LucideIcon({ className = 'w-4 h-4', ...props }: IconProps) {
    return <IconComponent className={className} strokeWidth={2} {...props} />;
  };
}

export const Icons = {
  ChevronDown: createLucideIcon(LucideIcons.ChevronDown),
  ChevronUp: createLucideIcon(LucideIcons.ChevronUp),
  ChevronRight: createLucideIcon(LucideIcons.ChevronRight),
  Book: createLucideIcon(LucideIcons.Book),
  FileText: createLucideIcon(LucideIcons.FileText),
  Settings: createLucideIcon(LucideIcons.Settings),
  Plus: createLucideIcon(LucideIcons.Plus),
  MoreHorizontal: createLucideIcon(LucideIcons.Ellipsis),
  Image: createLucideIcon(LucideIcons.Image),
  Tag: createLucideIcon(LucideIcons.Tag),
  Users: createLucideIcon(LucideIcons.Users),
  MessageSquare: createLucideIcon(LucideIcons.MessageSquare),
  Palette: createLucideIcon(LucideIcons.Palette),
  File: createLucideIcon(LucideIcons.File),
  Sparkles: createLucideIcon(LucideIcons.Sparkles),
  Send: createLucideIcon(LucideIcons.Send),
  House: createLucideIcon(LucideIcons.House),
  Search: createLucideIcon(LucideIcons.Search),
  Trash: createLucideIcon(LucideIcons.Trash),
  Copy: createLucideIcon(LucideIcons.Copy),
  Check: createLucideIcon(LucideIcons.Check),
  PanelLeftClose: createLucideIcon(LucideIcons.PanelLeftClose),
  PanelLeft: createLucideIcon(LucideIcons.PanelLeft),
  ChevronsUpDown: createLucideIcon(LucideIcons.ChevronsUpDown),
  BookOpen: createLucideIcon(LucideIcons.BookOpen),
  CloudCheck: createLucideIcon(LucideIcons.CloudCheck),
  Layers: createLucideIcon(LucideIcons.Layers),
  Bookmark: createLucideIcon(LucideIcons.Bookmark),
  Folder: createLucideIcon(LucideIcons.Folder),
  FolderOpen: createLucideIcon(LucideIcons.FolderOpen),
  Pen: createLucideIcon(LucideIcons.Pen),
  X: createLucideIcon(LucideIcons.X),
  LogOut: createLucideIcon(LucideIcons.LogOut),
  AlertTriangle: createLucideIcon(LucideIcons.Info),
};
