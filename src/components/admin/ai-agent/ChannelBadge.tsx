import React from 'react';
import {
  MessageCircle,
  Instagram,
  Facebook,
  Globe,
  Sparkles,
} from 'lucide-react';
import { AiChannelId, AiConversationStatus } from '../../../types/aiAgent';

export const CHANNEL_META: Record<
  AiChannelId,
  {
    label: string;
    shortLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    iconColor: string;
    barColor: string;
  }
> = {
  whatsapp: {
    label: 'WhatsApp',
    shortLabel: 'WhatsApp',
    icon: MessageCircle,
    iconColor: 'text-[#0B1A2D] dark:text-[#B7F229]',
    barColor: 'bg-[#0B1A2D] dark:bg-[#B7F229]',
  },
  instagram: {
    label: 'Instagram',
    shortLabel: 'Instagram',
    icon: Instagram,
    iconColor: 'text-sky-600 dark:text-sky-400',
    barColor: 'bg-sky-600 dark:bg-sky-400',
  },
  facebook: {
    label: 'Facebook',
    shortLabel: 'Facebook',
    icon: Facebook,
    iconColor: 'text-[#64748B] dark:text-slate-300',
    barColor: 'bg-[#64748B]',
  },
  club_web: {
    label: 'Chat de la web del club',
    shortLabel: 'Web del club',
    icon: Globe,
    iconColor: 'text-[#0B1A2D] dark:text-[#B7F229]',
    barColor: 'bg-[#0B1A2D] dark:bg-[#B7F229]',
  },
  setmio_web: {
    label: 'Chat del portal del club',
    shortLabel: 'Portal club',
    icon: Sparkles,
    iconColor: 'text-[#3F6212] dark:text-[#B7F229]',
    barColor: 'bg-[#3F6212] dark:bg-[#B7F229]',
  },
};

export const ChannelBadge: React.FC<{
  canal: AiChannelId;
  compact?: boolean;
}> = ({ canal, compact = false }) => {
  const meta = CHANNEL_META[canal];
  const Icon = meta.icon;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] dark:text-slate-300 min-w-0">
      <Icon className={`w-3.5 h-3.5 shrink-0 ${meta.iconColor}`} />
      <span className="truncate">{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
};

export function getStatusLabel(status: AiConversationStatus): {
  label: string;
  dotClass: string;
  textClass: string;
} {
  switch (status) {
    case 'esperando_persona':
      return {
        label: 'Esperando persona',
        dotClass: 'bg-amber-500',
        textClass: 'text-amber-700 dark:text-amber-300',
      };
    case 'ia_atendiendo':
      return {
        label: 'IA atendiendo',
        dotClass: 'bg-sky-600 dark:bg-sky-400',
        textClass: 'text-sky-700 dark:text-sky-300',
      };
    case 'resuelta':
      return {
        label: 'Resuelta',
        dotClass: 'bg-[#B7F229]',
        textClass: 'text-[#0B1A2D] dark:text-[#B7F229]',
      };
  }
}
