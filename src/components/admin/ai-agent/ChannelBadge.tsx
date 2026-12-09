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
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    barColor: 'bg-emerald-500',
  },
  instagram: {
    label: 'Instagram',
    shortLabel: 'Instagram',
    icon: Instagram,
    iconColor: 'text-pink-600 dark:text-pink-400',
    barColor: 'bg-pink-500',
  },
  facebook: {
    label: 'Facebook',
    shortLabel: 'Facebook',
    icon: Facebook,
    iconColor: 'text-blue-600 dark:text-blue-400',
    barColor: 'bg-blue-500',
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
    iconColor: 'text-[#8B5CF6]',
    barColor: 'bg-[#8B5CF6]',
  },
};

export const ChannelBadge: React.FC<{
  canal: AiChannelId;
  compact?: boolean;
}> = ({ canal, compact = false }) => {
  const meta = CHANNEL_META[canal];
  const Icon = meta.icon;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 min-w-0">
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
        textClass: 'text-amber-700 dark:text-amber-400',
      };
    case 'ia_atendiendo':
      return {
        label: 'IA atendiendo',
        dotClass: 'bg-[#8B5CF6]',
        textClass: 'text-[#8B5CF6] dark:text-purple-300',
      };
    case 'resuelta':
      return {
        label: 'Resuelta',
        dotClass: 'bg-emerald-500',
        textClass: 'text-emerald-700 dark:text-emerald-400',
      };
  }
}
