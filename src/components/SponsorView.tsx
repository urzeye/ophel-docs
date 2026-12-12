import React, { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Heart,
  Maximize2,
  MessageSquareHeart,
  Star,
  User,
  X,
} from 'lucide-react';
import { CHROME_STORE_URL } from '../i18n';
import type { SupporterRecord, SupporterSource } from '../lib/supporters';

interface SponsorViewProps {
  locale: 'en' | 'zh';
  featured: SupporterRecord[];
  regular: SupporterRecord[];
  totalCount: number;
}

type QrChannel = 'wechat' | 'alipay';

const AFDIAN_URL = 'https://afdian.com/a/urzeye';
const KOFI_URL = 'https://ko-fi.com/urzeye';
const GITHUB_URL = 'https://github.com/urzeye/ophel';
const ISSUES_URL = 'https://github.com/urzeye/ophel/issues/new/choose';
const DISCORD_URL = 'https://discord.gg/rmPzb6Cx9u';
const SITE_URL = 'https://ophel.app';
const INITIAL_VISIBLE_SUPPORTERS = 10;

/** Official Afdian mark from Ophel extension source */
function AfdianIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 1027 1024"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      className="block shrink-0"
    >
      <g transform="translate(-145.5 -154.5) scale(1.3)">
        <path d="M247.562814 276.817487c7.38929 0.604971 14.77858 1.814913 22.167869 1.685277 83.486011-1.598852 166.972022-3.802675 250.501245-5.012618 58.379711-0.821032 115.030932 9.031354 167.576993 35.261173 75.751023 37.810693 135.81601 91.82597 165.113896 173.583491 13.006879 36.298266 10.457357 74.022534-3.11128 110.018315-6.784319 17.976284-5.660801 28.347217 13.957548 36.989661 33.705532 14.865004 46.064228 38.199603 36.730388 61.577415-9.506689 23.809934-42.045491 37.378571-72.250834 25.408786-21.390049-8.469595-33.359835-3.327341-48.4409 12.056209-42.21834 42.99616-96.233616 64.299785-154.09478 76.701693-73.374351 15.729248-146.143731 11.148753-217.789593-9.549901-53.972064-15.599612-103.579694-38.631726-136.118496-88.282568-33.014137-50.342237-26.618728-113.561717 16.93919-155.088661 5.185467-4.969405 10.11166-10.327721 15.815673-14.60573 17.673798-13.266152 29.730008-24.933451 15.037853-50.77436-11.753724-20.655442 13.525425-45.459256 41.008398-42.650462 11.27839 1.16673 22.081445 6.568258 33.359834 8.296746 7.821412 1.209942 16.679917 1.080306 23.982783-1.469215 4.796557-1.685277 7.734988-8.728869 11.494451-13.352576-5.358315-2.592733-10.457357-6.438621-16.118159-7.605351-70.997679-14.951428-142.946027-26.402667-212.776976-45.588893-29.686796-8.16711-58.077225-28.952188-81.54146-50.126177-35.304385-31.847407-29.730008-76.226358 9.809174-102.5426 43.039372-28.649702 91.480272-41.267671 143.032451-42.088703 5.660801-0.086424 12.488332 0.043212 16.766342 2.981643 8.426383 5.790438 20.050471 12.704393 21.692535 20.871503 1.598852 7.951049-5.617589 20.180107-12.531544 26.791577-8.55602 8.123898-20.828291 12.44512-31.544922 18.321981-6.61147 3.629827-13.266152 7.173229-19.920834 10.759843 0.38891 2.506309 0.821032 4.969405 1.253155 7.432502z m-98.955986-11.580875c-20.698654 11.191965-20.093683 25.88412-9.377052 37.032874 14.173608 14.77858 30.205342 31.760982 48.700173 37.594632 57.299405 18.192345 115.981601 32.279529 174.447736 46.582774 30.594252 7.518926 62.484872 10.154872 92.603789 19.013377 16.204583 4.753344 28.001519 5.358315 41.743006-4.580495 14.476094-10.50057 30.032494-20.050471 46.323501-27.266912 5.660801-2.506309 18.797316 1.037093 21.649322 5.83365 2.981643 5.05583-0.259273 16.507068-4.580495 22.340718-4.796557 6.525045-14.00076 9.679537-21.044352 14.648943-73.417563 51.681816-148.390767 101.332658-219.604506 155.952906-41.82943 32.063468-44.94071 77.998059-14.648943 120.648521 10.543782 14.821792 24.847027 28.822551 40.533063 37.767481 89.017175 50.817572 184.516183 62.225598 283.601806 38.977423 44.854285-10.543782 88.368992-26.66194 122.031312-60.583534 5.271891-5.315103 7.432502-14.173608 9.809174-21.822171 2.506309-8.080685 3.456978-16.593493 5.099042-24.933452 8.512808 1.901338 17.155252 3.327341 25.495211 5.83365 19.877622 5.920074 39.409546 12.877242 59.460016 18.062708 4.148373 1.080306 9.765962-3.586614 14.735367-5.617588-2.290248-5.401528-3.197704-13.741486-7.216441-15.642824-9.938811-4.839769-21.2172-8.94493-32.10668-9.33384-19.315863-0.734608-37.94033-2.549521-51.206482-17.760223-4.753344-5.44474-4.969405-14.821792-7.216441-22.38393 7.38929-1.94455 14.951428-3.456978 22.16787-5.963287 7.475714-2.592733 19.013377-4.27801 21.2172-9.549901 22.167869-53.280668 20.698654-104.357514-14.476094-153.187323-63.82445-88.671477-150.20568-134.778917-258.625142-137.112377-63.262691-1.382791-126.611807 3.586614-189.917712 3.586614-50.255813 0-100.641263-1.901338-150.767438-5.660801-23.248175-1.728489-45.891379-10.11166-48.82981-42.477613z m75.405325-25.927332c-0.907457-2.549521-1.858126-5.142254-2.765582-7.691776-13.61185 4.061949-27.482973 7.38929-40.619487 12.574757-4.537283 1.771701-7.173229 8.253534-10.716631 12.574756 6.179348 1.685277 13.827911 6.481833 18.321981 4.450859 12.617969-5.83365 23.93957-14.432882 35.779719-21.908596z" />
        <path d="M400.663713 624.546229c-8.642444-12.099422-17.803435-19.402287-17.846648-26.705152-0.043212-6.049711 10.716631-12.185846 16.679918-18.27877 6.395409 6.438621 16.463856 12.099422 17.976284 19.488712 1.16673 5.704013-8.469595 13.568637-16.809554 25.49521zM580.815462 681.197451c-8.123898-12.358695-17.544162-20.396168-16.291007-26.229818 1.55564-7.38929 11.753724-12.920454 18.235557-19.272651 5.83365 6.308984 16.33422 12.661181 16.247795 18.840529-0.086424 7.302865-9.33384 14.519306-18.192345 26.66194z" />
      </g>
    </svg>
  );
}

/** Official Ko-fi mark from Ophel extension source */
function KofiIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 1024 1024"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      className="block shrink-0"
    >
      <path d="M1018.912 381.792c-32.992-174.304-207.328-195.968-207.328-195.968H30.816c-25.76 0-28.96 34.048-28.96 34.048s-3.488 312.48-0.928 504.416c7.008 103.424 110.336 114.016 110.336 114.016s352.736-0.992 510.56-2.08c104.032-18.176 114.464-109.472 113.408-159.328 185.696 10.24 316.672-120.8 283.68-295.072z m-471.968 149.792c-53.152 61.984-171.136 169.632-171.136 169.632s-5.152 5.088-13.216 0.992c-3.232-2.432-4.608-3.84-4.608-3.84-18.912-18.816-143.712-130.08-172.128-168.704-30.24-41.184-44.416-115.2-3.872-158.304 40.576-43.104 128.224-46.336 186.144 17.376 0 0 66.784-76.032 147.968-41.088 81.248 34.976 78.176 128.48 30.848 183.936z m263.392 20.384c-39.584 4.96-71.776 1.184-71.776 1.184V310.752h75.52s84.096 23.52 84.096 112.544c0 81.632-42.016 113.792-87.84 128.64z" />
    </svg>
  );
}

/** Crisp WeChat Pay emblem */
function WeChatIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      className="block shrink-0"
    >
      <path d="M9.15 3.2C4.92 3.2 1.5 6.08 1.5 9.63c0 2.04 1.12 3.85 2.88 5.04l-.72 2.18 2.52-1.26c.93.26 1.93.41 2.97.41.32 0 .64-.02.95-.05a6.06 6.06 0 0 1-.27-1.78c0-3.32 3.16-6.02 7.05-6.02.27 0 .54.01.8.04C16.95 5.34 13.4 3.2 9.15 3.2Zm-2.55 5.2a.95.95 0 1 1 0-1.9.95.95 0 0 1 0 1.9Zm5.1 0a.95.95 0 1 1 0-1.9.95.95 0 0 1 0 1.9Zm5.18.92c-3.36 0-6.08 2.27-6.08 5.08 0 2.8 2.72 5.08 6.08 5.08.76 0 1.49-.12 2.16-.33l2.03 1.01-.57-1.74c1.37-.94 2.25-2.38 2.25-4.02 0-2.81-2.72-5.08-5.87-5.08Zm-2.06 4.18a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Zm4.12 0a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Z" />
    </svg>
  );
}

/** Crisp Alipay emblem */
function AlipayIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      className="block shrink-0"
    >
      <path d="M5.2 2h13.6A3.2 3.2 0 0 1 22 5.2v13.6a3.2 3.2 0 0 1-3.2 3.2H5.2A3.2 3.2 0 0 1 2 18.8V5.2A3.2 3.2 0 0 1 5.2 2Zm7.62 3.6h-1.74v1.74H6.95v1.34h4.13v1.18H7.75v1.26h6.45a10.4 10.4 0 0 1-1.67 2.82c-1.5-.56-3.16-1.06-4.4-.98-1.62.1-2.7 1.07-2.7 2.38 0 1.38 1.24 2.4 3.04 2.4 1.68 0 3.35-.74 4.86-2.16 1.72.72 3.82 1.62 6.04 2.44l.83-1.8c-1.95-.62-3.95-1.3-5.58-1.96a12.5 12.5 0 0 0 2.02-4.48h-1.85a10.3 10.3 0 0 1-.48 1.24h-.1V8.68h4.24V7.34h-4.24V5.6Zm-4.38 10.82c-.98 0-1.64-.46-1.64-1.1 0-.62.66-1.12 1.62-1.15.96-.03 2.15.32 3.38.82-1.06.92-2.22 1.43-3.36 1.43Z" />
    </svg>
  );
}

function SupporterAvatar({ person, size = 36 }: { person: SupporterRecord; size?: number }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(person.avatar) && !imgFailed;

  return (
    <span
      className={`sp-avatar sp-avatar--tone-${person.toneIndex}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {person.isAnonymous ? (
        <User size={Math.round(size * 0.44)} strokeWidth={1.9} />
      ) : (
        <span className="sp-avatar-mono">{person.monogram}</span>
      )}
      {showImage ? (
        <img
          src={person.avatar}
          alt=""
          width={size}
          height={size}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          className="sp-avatar-img"
          onError={() => setImgFailed(true)}
        />
      ) : null}
    </span>
  );
}

const SOURCE_LABELS: Record<'en' | 'zh', Record<SupporterSource, string>> = {
  zh: {
    wechat: '微信赞赏',
    alipay: '支付宝',
    afdian: '爱发电',
    'ko-fi': 'Ko-fi',
  },
  en: {
    wechat: 'WeChat Pay',
    alipay: 'Alipay',
    afdian: 'Afdian',
    'ko-fi': 'Ko-fi',
  },
};

export function SponsorView({ locale, featured, regular, totalCount }: SponsorViewProps) {
  const isZh = locale === 'zh';
  const [activeQr, setActiveQr] = useState<QrChannel>('wechat');
  const [zoomedQr, setZoomedQr] = useState<QrChannel | null>(null);
  const [copiedSite, setCopiedSite] = useState(false);
  const [showAllSupporters, setShowAllSupporters] = useState(false);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const copyTimerRef = useRef<number | null>(null);
  const lastQrTriggerRef = useRef<HTMLElement | null>(null);
  const lightboxCardRef = useRef<HTMLDivElement | null>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement | null>(null);
  const tabBaseId = useId();

  const openQrLightbox = (channel: QrChannel, trigger: HTMLElement | null) => {
    lastQrTriggerRef.current = trigger;
    setZoomedQr(channel);
  };

  const closeQrLightbox = () => {
    setZoomedQr(null);
    const trigger = lastQrTriggerRef.current;
    lastQrTriggerRef.current = null;
    if (trigger && document.contains(trigger)) {
      window.requestAnimationFrame(() => trigger.focus());
    }
  };

  useEffect(() => {
    if (!zoomedQr) return;
    lightboxCloseRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeQrLightbox();
        return;
      }
      if (e.key === 'Tab' && lightboxCardRef.current) {
        const focusables = Array.from(
          lightboxCardRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [zoomedQr]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopySiteUrl = async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(SITE_URL);
      copied = true;
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = SITE_URL;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }
    if (copied) {
      setCopiedSite(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedSite(false), 2000);
    }
  };

  const qrMeta: Record<
    QrChannel,
    {
      tabLabel: string;
      scanTitle: string;
      scanHint: string;
      imgSrc: string;
      imgAlt: string;
    }
  > = {
    wechat: {
      tabLabel: isZh ? '微信赞赏码' : 'WeChat Pay',
      scanTitle: isZh ? '微信扫一扫赞赏' : 'Scan with WeChat',
      scanHint: isZh
        ? '金额随意 · 0 手续费直达维护者 · 点击可放大'
        : 'Any amount · Zero platform fee · Click to enlarge',
      imgSrc: '/media/sponsor/wechat-pay.jpg',
      imgAlt: isZh ? '微信赞赏码' : 'WeChat Pay QR code',
    },
    alipay: {
      tabLabel: isZh ? '支付宝' : 'Alipay',
      scanTitle: isZh ? '支付宝扫一扫支持' : 'Scan with Alipay',
      scanHint: isZh
        ? '金额随意 · 实时直达维护者 · 点击可放大'
        : 'Any amount · Direct to maintainer · Click to enlarge',
      imgSrc: '/media/sponsor/alipay.png',
      imgAlt: isZh ? '支付宝赞赏二维码' : 'Alipay QR code',
    },
  };

  const currentQr = qrMeta[activeQr];

  const onlinePlatforms = isZh
    ? [
        {
          id: 'afdian',
          name: '爱发电',
          badge: '国内常用',
          desc: '为持续开发充个电，支持一次性或按月发电，方便留言与查看支持记录。',
          href: AFDIAN_URL,
          host: 'afdian.com/a/urzeye',
          tone: 'afdian' as const,
          icon: <AfdianIcon size={20} />,
        },
        {
          id: 'kofi',
          name: 'Ko-fi',
          badge: '国际渠道',
          desc: '支持 Visa / Mastercard / PayPal，方便海外用户请维护者喝杯咖啡。',
          href: KOFI_URL,
          host: 'ko-fi.com/urzeye',
          tone: 'kofi' as const,
          icon: <KofiIcon size={20} />,
        },
      ]
    : [
        {
          id: 'kofi',
          name: 'Ko-fi',
          badge: 'Recommended',
          desc: 'Buy me a coffee via card or PayPal — supports one-time tips or monthly backing.',
          href: KOFI_URL,
          host: 'ko-fi.com/urzeye',
          tone: 'kofi' as const,
          icon: <KofiIcon size={20} />,
        },
        {
          id: 'afdian',
          name: 'Afdian',
          badge: 'CN platform',
          desc: 'Fuel ongoing development with one-time or recurring support and custom notes.',
          href: AFDIAN_URL,
          host: 'afdian.com/a/urzeye',
          tone: 'afdian' as const,
          icon: <AfdianIcon size={20} />,
        },
      ];

  const pillars = isZh
    ? [
        {
          code: '01 / 适配维护',
          title: '多平台长期跟进与热修',
          desc: '持续跟进 ChatGPT、Gemini、Claude、DeepSeek、豆包等官网改版，保障大纲导航、导出与站点适配包稳定可用。',
        },
        {
          code: '02 / 基础设施',
          title: '域名、文档与多端发布',
          desc: '覆盖 ophel.app 域名与站点托管，以及 Chrome、Edge、Firefox、Safari、油猴多端构建测试与开发者账号开销。',
        },
        {
          code: '03 / 独立开源',
          title: '持续迭代并保持纯净',
          desc: '支持维护者在业余时间打磨新特性与细节，同时坚持 GPLv3 开源免费、零广告、零遥测与本地优先原则。',
        },
      ]
    : [
        {
          code: '01 / MAINTENANCE',
          title: 'Ongoing platform adaptation',
          desc: 'Keep outlines, exports, and Site Packs working reliably as ChatGPT, Gemini, Claude, DeepSeek, and other AI web apps ship layout changes.',
        },
        {
          code: '02 / INFRASTRUCTURE',
          title: 'Domain, docs & multi-browser builds',
          desc: 'Cover ophel.app domain and hosting costs, plus ongoing build verification and store upkeep across Chrome, Edge, Firefox, Safari, and userscripts.',
        },
        {
          code: '03 / OPEN SOURCE',
          title: 'Independent & ad-free forever',
          desc: 'Give the maintainer dedicated time to polish new features while keeping Ophel GPLv3 open-source, local-first, and free of paywalls or trackers.',
        },
      ];

  const freeActions = isZh
    ? [
        {
          icon: <Star size={17} strokeWidth={1.85} />,
          title: '给仓库点一颗 Star',
          desc: '在 GitHub 为 urzeye/ophel 点赞，帮助更多重度 AI 用户发现这个工具。',
          href: GITHUB_URL,
          cta: '前往 GitHub',
        },
        {
          icon: <MessageSquareHeart size={17} strokeWidth={1.85} />,
          title: '留下真实商店评价',
          desc: '在 Chrome、Edge 或 Firefox 商店分享你的使用感受，每一条反馈都很宝贵。',
          href: CHROME_STORE_URL,
          cta: '前往应用商店',
        },
        {
          icon: <Code2 size={17} strokeWidth={1.85} />,
          title: '参与讨论与共建',
          desc: '提交 Bug 报告、功能建议、站点适配包规则，或在社区交流使用技巧。',
          href: ISSUES_URL,
          cta: '反馈或贡献',
        },
      ]
    : [
        {
          icon: <Star size={17} strokeWidth={1.85} />,
          title: 'Star on GitHub',
          desc: 'Give urzeye/ophel a star on GitHub so more daily AI users can discover the project.',
          href: GITHUB_URL,
          cta: 'Open GitHub',
        },
        {
          icon: <MessageSquareHeart size={17} strokeWidth={1.85} />,
          title: 'Leave a store review',
          desc: 'Share an honest review on the Chrome Web Store, Edge Add-ons, or Firefox Add-ons.',
          href: CHROME_STORE_URL,
          cta: 'Chrome Web Store',
        },
        {
          icon: <Code2 size={17} strokeWidth={1.85} />,
          title: 'Report bugs or contribute',
          desc: 'Open issues, suggest ideas, maintain community Site Packs, or submit pull requests.',
          href: ISSUES_URL,
          cta: 'Get involved',
        },
      ];

  const sharePlatforms = isZh
    ? [
        { name: 'Linux.do', href: 'https://linux.do/' },
        { name: '小众软件', href: 'https://meta.appinn.net' },
        { name: '小红书', href: 'https://www.xiaohongshu.com' },
        { name: 'Bilibili', href: 'https://www.bilibili.com' },
        { name: 'X', href: 'https://x.com' },
      ]
    : [
        { name: 'Reddit', href: 'https://www.reddit.com' },
        { name: 'X', href: 'https://x.com' },
        { name: 'YouTube', href: 'https://www.youtube.com' },
        { name: 'Linux.do', href: 'https://linux.do/' },
        { name: 'Appinn', href: 'https://meta.appinn.net' },
      ];

  const faqs = isZh
    ? [
        {
          q: '赞助后能解锁额外功能吗？',
          a: '不会。Ophel Atlas 全部核心功能基于 GPLv3 开源免费，不设付费会员墙或功能限制。每一份赞助都是出于认可的自愿鼓励，帮助项目持续维护与打磨。',
        },
        {
          q: '赞助记录会出现在「感谢支持者」名单里吗？',
          a: '会的，维护者会定期将赞助记录整理同步到公开致谢名单中。如果你不希望公开展示或需要更正记录，随时可以通过 GitHub Issues 或 Discord 联系处理。',
        },
        {
          q: '不方便赞助的话，还有什么方式支持项目？',
          a: '传播同样是一种力量。给 GitHub 点 Star、在浏览器应用商店留下真实评价、把使用体验分享到 Linux.do / 小众软件 / 小红书 / Bilibili / X，或提交 Bug 与 PR，都在实实在在地帮助 Ophel 成长。',
        },
      ]
    : [
        {
          q: 'Does sponsoring unlock extra features or a Pro plan?',
          a: 'No. Every feature in Ophel Atlas is free and open-source under GPLv3 with zero paywalls. Sponsorship is purely voluntary support to help sustain ongoing maintenance and platform fixes.',
        },
        {
          q: 'Will my sponsorship appear on the Supporters list?',
          a: 'Yes. The maintainer periodically updates and syncs sponsorship records to the public list above. If you prefer not to be listed or need an entry corrected, reach out via GitHub Issues or Discord.',
        },
        {
          q: 'Are there non-monetary ways to support Ophel?',
          a: 'Absolutely. Starring the repository on GitHub, leaving a store review, sharing your workflow on Reddit, X, YouTube, Linux.do, or Appinn, and filing bug reports or PRs all help Ophel grow.',
        },
      ];

  const qrPanel = (
    <div className="sp-qr-card">
      <div className="sp-qr-top">
        <div
          className="sp-seg"
          role="tablist"
          aria-label={isZh ? '扫码赞赏渠道' : 'QR payment channels'}
        >
          {(['wechat', 'alipay'] as QrChannel[]).map((channel) => {
            const active = activeQr === channel;
            const otherChannel: QrChannel = channel === 'wechat' ? 'alipay' : 'wechat';
            return (
              <button
                key={channel}
                type="button"
                role="tab"
                id={`${tabBaseId}-tab-${channel}`}
                tabIndex={active ? 0 : -1}
                aria-selected={active}
                aria-controls={`${tabBaseId}-panel`}
                className={`sp-seg-btn${active ? ' is-active' : ''}`}
                onClick={() => setActiveQr(channel)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    setActiveQr(otherChannel);
                    document.getElementById(`${tabBaseId}-tab-${otherChannel}`)?.focus();
                  }
                }}
              >
                <span className={`sp-seg-icon sp-seg-icon--${channel}`}>
                  {channel === 'wechat' ? <WeChatIcon size={15} /> : <AlipayIcon size={15} />}
                </span>
                <span>{qrMeta[channel].tabLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        id={`${tabBaseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${tabBaseId}-tab-${activeQr}`}
        className="sp-qr-body"
      >
        <button
          type="button"
          className="sp-qr-trigger"
          onClick={(e) => openQrLightbox(activeQr, e.currentTarget)}
          aria-label={isZh ? `放大查看${currentQr.imgAlt}` : `Enlarge ${currentQr.imgAlt}`}
        >
          <span className="sp-qr-plate">
            <img
              src={currentQr.imgSrc}
              alt={currentQr.imgAlt}
              width={204}
              height={204}
              decoding="async"
              className="sp-qr-img"
            />
          </span>
          <span className="sp-qr-zoom-cue" aria-hidden="true">
            <Maximize2 size={13} strokeWidth={2} />
          </span>
        </button>

        <p className="sp-qr-title">{currentQr.scanTitle}</p>
        <p className="sp-qr-hint">{currentQr.scanHint}</p>
      </div>

      <div className="sp-qr-foot">
        <span className="sp-qr-foot-text">
          {isZh
            ? '微信与支付宝均直达维护者，感谢每一份支持。'
            : 'Both QR codes go directly to the maintainer. Thank you for your support.'}
        </span>
      </div>
    </div>
  );

  const onlineColumn = (
    <div className="sp-online-col">
      {onlinePlatforms.map((platform) => (
        <a
          key={platform.id}
          href={platform.href}
          target="_blank"
          rel="noopener noreferrer"
          className="sp-platform-card"
        >
          <div className="sp-platform-head">
            <span className={`sp-platform-icon sp-platform-icon--${platform.tone}`}>
              {platform.icon}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="sp-platform-name">{platform.name}</span>
                <span className="sp-platform-badge">{platform.badge}</span>
              </div>
              <span className="sp-platform-host">{platform.host}</span>
            </div>
            <ArrowUpRight size={16} strokeWidth={1.8} className="sp-platform-arrow" />
          </div>
          <p className="sp-platform-desc">{platform.desc}</p>
        </a>
      ))}

      <div className="sp-register-band">
        <p className="sp-register-title">
          {isZh ? '名单更正与联系维护者' : 'Questions or list updates'}
        </p>
        <p className="sp-register-desc">
          {isZh
            ? '致谢名单由维护者定期整理同步。如需更正信息、撤下展示或有其他疑问，可通过以下渠道联系：'
            : 'The supporters list is maintained manually and synced periodically. Reach out below for corrections, removals, or questions:'}
        </p>
        <div className="sp-register-links">
          <a
            href={ISSUES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="sp-inline-action"
          >
            <span>GitHub Issues</span>
            <ArrowUpRight size={13} strokeWidth={2} />
          </a>
          <span className="sp-dot-sep" aria-hidden="true">
            ·
          </span>
          <a
            href={DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="sp-inline-action"
          >
            <span>{isZh ? 'Discord 社区' : 'Discord'}</span>
            <ArrowUpRight size={13} strokeWidth={2} />
          </a>
        </div>
      </div>
    </div>
  );

  const renderSupporterRow = (person: SupporterRecord, isFeaturedRow: boolean) => {
    const displayName = person.isAnonymous ? (isZh ? '匿名支持者' : 'Anonymous') : person.rawName;
    const channelLabel = SOURCE_LABELS[locale][person.source];

    return (
      <div key={person.id} className={`sp-row${isFeaturedRow ? ' sp-row--featured' : ''}`}>
        <div className="sp-row-left">
          <SupporterAvatar person={person} size={isFeaturedRow ? 40 : 36} />
          <div className="min-w-0">
            <div className="sp-row-name-line">
              {person.url ? (
                <a
                  href={person.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sp-row-link"
                >
                  <span className="truncate">{displayName}</span>
                  <ArrowUpRight size={13} strokeWidth={1.9} className="shrink-0 opacity-65" />
                </a>
              ) : (
                <span className="sp-row-name">{displayName}</span>
              )}
              {isFeaturedRow ? (
                <span className="sp-featured-badge">
                  <Heart size={11.5} strokeWidth={2.2} className="shrink-0" />
                  <span>{isZh ? '天使支持特别鸣谢' : 'Angel Support'}</span>
                </span>
              ) : null}
            </div>
            <div className="sp-row-meta">
              <span className="sp-row-date">{person.date}</span>
              <span className="sp-row-channel">
                <span aria-hidden="true">·</span>
                <span>{channelLabel}</span>
              </span>
              {person.githubLogin &&
              person.githubLogin.toLowerCase() !== displayName.toLowerCase() ? (
                <span className="sp-row-handle">
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[12px]">@{person.githubLogin}</span>
                </span>
              ) : null}
            </div>
          </div>
        </div>

        {person.remark ? (
          <span className={`sp-amount${isFeaturedRow ? ' sp-amount--featured' : ''}`}>
            {person.remark}
          </span>
        ) : null}
      </div>
    );
  };

  const regularLimit = Math.max(0, INITIAL_VISIBLE_SUPPORTERS - featured.length);
  const hasMoreSupporters = regular.length > regularLimit;
  const visibleRegular = showAllSupporters ? regular : regular.slice(0, regularLimit);
  const hiddenCount = regular.length - regularLimit;
  const supportersListId = `${tabBaseId}-supporters-list`;

  return (
    <div className="sp-wrap">
      {/* 1. Centered Editorial Masthead */}
      <header className="sp-masthead">
        <h1 className="op-h1 text-[color:var(--title)]">{isZh ? '支持 Ophel' : 'Sponsor Ophel'}</h1>
        <p className="op-lede op-lede--split mt-4">
          {isZh ? (
            <>
              如果 Ophel Atlas 点亮了你的工作流，或为你节省了宝贵的时间，
              <br className="hidden sm:inline" />
              欢迎用一颗 Star 或一份赞助来为它续航。
            </>
          ) : (
            <>
              If Ophel Atlas has brightened your workflow or saved you valuable time,{' '}
              <br className="hidden sm:inline" />
              consider fueling its journey with a Star or a voluntary sponsorship.
            </>
          )}
        </p>
        <p className="mt-3.5 text-[13px] text-[color:var(--faint)]">
          {isZh
            ? 'GPLv3 开源免费 · 无付费功能墙 · 每一份支持直达维护者'
            : 'Free & open-source under GPLv3 · Zero paywalls · 100% voluntary'}
        </p>
      </header>

      {/* 2. Interactive 4-Channel Sponsor Showcase */}
      <section className="sp-section" aria-label={isZh ? '赞助渠道' : 'Sponsorship channels'}>
        <div className="sp-channels-grid">
          {isZh ? (
            <>
              {qrPanel}
              {onlineColumn}
            </>
          ) : (
            <>
              {onlineColumn}
              {qrPanel}
            </>
          )}
        </div>
      </section>

      {/* 3. Where Sponsorship Goes */}
      <section className="sp-section" aria-labelledby="sp-where-heading">
        <div className="sp-sec-head">
          <h2 id="sp-where-heading" className="sp-sec-title">
            {isZh ? '赞助会用在什么地方' : 'Where sponsorship goes'}
          </h2>
          <span className="sp-sec-hint">
            {isZh
              ? '每一份支持都投入到 Ophel 的长期维护与开源演进'
              : 'Sustaining long-term maintenance and open-source development'}
          </span>
        </div>

        <div className="sp-pillars">
          {pillars.map((pillar) => (
            <div key={pillar.code} className="sp-pillar">
              <span className="sp-pillar-code">{pillar.code}</span>
              <h3 className="sp-pillar-title">{pillar.title}</h3>
              <p className="sp-pillar-desc">{pillar.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Spread the Word — Other Ways to Support */}
      <section className="sp-section" aria-labelledby="sp-spread-heading">
        <div className="sp-sec-head">
          <h2 id="sp-spread-heading" className="sp-sec-title">
            {isZh ? '传播也是一种力量' : 'Other ways to support'}
          </h2>
          <span className="sp-sec-hint">
            {isZh
              ? '每一份反馈与口碑，都在帮助 Ophel 成长'
              : 'Every piece of feedback and every shoutout helps Ophel grow'}
          </span>
        </div>

        <div className="sp-spread-panel">
          <div className="sp-free-grid">
            {freeActions.map((action) => (
              <a
                key={action.title}
                href={action.href}
                target="_blank"
                rel="noopener noreferrer"
                className="sp-free-item"
              >
                <span className="sp-free-icon" aria-hidden="true">
                  {action.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="sp-free-title">{action.title}</div>
                  <p className="sp-free-desc">{action.desc}</p>
                  <span className="sp-free-cta">
                    <span>{action.cta}</span>
                    <ArrowUpRight size={13} strokeWidth={2} />
                  </span>
                </div>
              </a>
            ))}
          </div>

          <div className="sp-share-bar">
            <div className="sp-share-left">
              <span className="sp-share-label">
                {isZh ? '欢迎将使用体验分享至' : 'Share your experience on'}
              </span>
              <div className="sp-share-chips">
                {sharePlatforms.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sp-share-chip"
                  >
                    <span>{item.name}</span>
                    <ArrowUpRight size={11.5} strokeWidth={2} className="opacity-55" />
                  </a>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopySiteUrl}
              className="sp-copy-btn"
              aria-live="polite"
            >
              {copiedSite ? (
                <>
                  <Check size={13.5} strokeWidth={2.2} className="text-[color:var(--ok)]" />
                  <span className="text-[color:var(--ok)]">
                    {isZh ? '已复制链接' : 'Link copied'}
                  </span>
                </>
              ) : (
                <>
                  <Copy size={13.5} strokeWidth={1.9} />
                  <span>{isZh ? '复制 ophel.app' : 'Copy ophel.app'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* 5. Supporters Wall (Synced from ophel/docs/data/supporters.json) */}
      <section className="sp-section" aria-labelledby="sp-supporters-heading">
        <div className="sp-sec-head">
          <h2 id="sp-supporters-heading" className="sp-sec-title">
            {isZh ? '感谢支持者' : 'Supporters'}
          </h2>
          <span className="sp-sec-hint tabular-nums">
            {isZh
              ? `共 ${totalCount} 位支持者 · 最新在前`
              : `${totalCount} supporters · newest first`}
          </span>
        </div>

        <div className="sp-wall">
          <div id={supportersListId}>
            {featured.map((person) => renderSupporterRow(person, true))}
            {visibleRegular.map((person) => renderSupporterRow(person, false))}
          </div>

          {hasMoreSupporters ? (
            <button
              type="button"
              className="sp-wall-toggle"
              aria-expanded={showAllSupporters}
              aria-controls={supportersListId}
              onClick={() => setShowAllSupporters((prev) => !prev)}
            >
              <span>
                {showAllSupporters
                  ? isZh
                    ? '收起支持者列表'
                    : 'Show fewer supporters'
                  : isZh
                    ? `展开其余 ${hiddenCount} 位支持者`
                    : hiddenCount === 1
                      ? 'Show 1 more supporter'
                      : `Show ${hiddenCount} more supporters`}
              </span>
              <ChevronDown
                size={15}
                strokeWidth={1.9}
                className={`sp-wall-toggle-chevron${showAllSupporters ? ' is-open' : ''}`}
                aria-hidden="true"
              />
            </button>
          ) : null}
        </div>
      </section>

      {/* 6. Honest FAQ */}
      <section className="sp-section" aria-labelledby="sp-faq-heading">
        <div className="sp-sec-head">
          <h2 id="sp-faq-heading" className="sp-sec-title">
            {isZh ? '常见问题' : 'Frequently asked questions'}
          </h2>
        </div>

        <div className="sp-faq-list">
          {faqs.map((item, idx) => {
            const isOpen = openFaq === idx;
            const panelId = `${tabBaseId}-faq-${idx}`;
            return (
              <div key={item.q} className="sp-faq-item">
                <button
                  type="button"
                  className="sp-faq-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={16}
                    strokeWidth={1.85}
                    className={`sp-faq-chevron${isOpen ? ' is-open' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                <div id={panelId} hidden={!isOpen} className="sp-faq-answer">
                  <p>{item.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Fullscreen QR Lightbox */}
      {zoomedQr ? (
        <div
          className="sp-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={qrMeta[zoomedQr].imgAlt}
          onClick={closeQrLightbox}
        >
          <div
            ref={lightboxCardRef}
            className="sp-lightbox-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sp-lightbox-head">
              <span className="flex items-center gap-2 font-medium text-[color:var(--title)]">
                <span className={`sp-seg-icon sp-seg-icon--${zoomedQr}`}>
                  {zoomedQr === 'wechat' ? <WeChatIcon size={16} /> : <AlipayIcon size={16} />}
                </span>
                <span>{qrMeta[zoomedQr].scanTitle}</span>
              </span>
              <button
                ref={lightboxCloseRef}
                type="button"
                className="sp-lightbox-close"
                onClick={closeQrLightbox}
                aria-label={isZh ? '关闭放大预览' : 'Close QR preview'}
              >
                <X size={16} strokeWidth={2} />
              </button>
            </div>
            <div className="sp-lightbox-qr-wrap">
              <img
                src={qrMeta[zoomedQr].imgSrc}
                alt={qrMeta[zoomedQr].imgAlt}
                width={300}
                height={300}
                className="sp-lightbox-img"
              />
            </div>
            <p className="sp-lightbox-hint">
              {isZh
                ? '感谢每一份心意，按 Esc 或点击空白处关闭'
                : 'Thank you for your support — press Esc or click outside to close'}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
