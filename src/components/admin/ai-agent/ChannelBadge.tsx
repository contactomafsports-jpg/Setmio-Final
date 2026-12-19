import React from 'react';
import {
  MessageCircle,
  Instagram,
  Facebook,
  Globe,
  Sparkles,
} from 'lucide-react';
import { AiChannelId, AiConversationStatus } from '../../../types/aiAgent';
import { adminT } from '../../../lib/adminI18n';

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
    iconColor: 'text-[#8B5CF6]',
    barColor: 'bg-[#8B5CF6]',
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
    iconColor: 'text-[#0B1A2D] dark:text-white',
    barColor: 'bg-[#0B1A2D] dark:bg-[#8B5CF6]',
  },
  setmio_web: {
    label: 'Chat del portal del club',
    shortLabel: 'Portal club',
    icon: Sparkles,
    iconColor: 'text-[#8B5CF6]',
    barColor: 'bg-[#8B5CF6]',
  },
};

export function getChannelLabel(canal: AiChannelId, lang?: string, compact = false): string {
  if (canal === 'club_web') return adminT(lang, compact ? 'ai.ch.club_web_short' : 'ai.ch.club_web');
  if (canal === 'setmio_web') return adminT(lang, compact ? 'ai.ch.setmio_web_short' : 'ai.ch.setmio_web');
  return adminT(lang, `ai.ch.${canal}`);
}

export const ChannelBadge: React.FC<{
  canal: AiChannelId;
  compact?: boolean;
  lang?: string;
}> = ({ canal, compact = false, lang }) => {
  const meta = CHANNEL_META[canal];
  const Icon = meta.icon;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] dark:text-slate-300 min-w-0">
      <Icon className={`w-4 h-4 shrink-0 ${meta.iconColor}`} />
      <span className="leading-snug break-words">{getChannelLabel(canal, lang, compact)}</span>
    </span>
  );
};

export function getStatusLabel(status: AiConversationStatus, lang?: string): {
  label: string;
  dotClass: string;
  textClass: string;
} {
  switch (status) {
    case 'esperando_persona':
      return {
        label: adminT(lang, 'ai.st.waiting'),
        dotClass: 'bg-[#0B1A2D] dark:bg-[#8B5CF6]',
        textClass: 'text-[#0B1A2D] dark:text-white',
      };
    case 'ia_atendiendo':
      return {
        label: adminT(lang, 'ai.st.handling'),
        dotClass: 'bg-[#8B5CF6]',
        textClass: 'text-[#8B5CF6]',
      };
    case 'resuelta':
      return {
        label: adminT(lang, 'ai.st.resolved'),
        dotClass: 'bg-[#B7F229]',
        textClass: 'text-[#0B1A2D] dark:text-[#B7F229]',
      };
  }
}
