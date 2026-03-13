'use client';

import {
  Building2,
  Headphones,
  Shield,
  Clock,
  Users,
  TrendingUp,
  Award,
  Globe,
  Phone,
  Mail,
  MapPin,
  Heart,
} from 'lucide-react';

const features = [
  {
    icon: <Headphones className="w-6 h-6" />,
    title: '24時間対応コールセンター',
    description:
      'お客様のお問い合わせに迅速に対応。購入・売却・賃貸あらゆるご相談を専門スタッフが承ります。',
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: '安心の取引サポート',
    description:
      '経験豊富な宅建士が在籍。契約から引き渡しまで、安全で透明性の高い取引をサポートします。',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
  },
  {
    icon: <Globe className="w-6 h-6" />,
    title: '全国4拠点のネットワーク',
    description:
      '東京・大阪・名古屋・福岡の4拠点で全国をカバー。地域に密着したきめ細やかなサービスを提供。',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
  },
  {
    icon: <TrendingUp className="w-6 h-6" />,
    title: '投資物件のプロフェッショナル',
    description:
      '利回り分析から物件選定まで、投資用不動産に関する専門的なアドバイスを提供します。',
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10',
  },
  {
    icon: <Heart className="w-6 h-6" />,
    title: 'お客様満足度94%以上',
    description:
      '丁寧なヒアリングと的確な提案で高い顧客満足度を維持。リピーターのお客様も多数。',
    color: 'text-pink-400',
    bg: 'bg-pink-500/10',
  },
  {
    icon: <Award className="w-6 h-6" />,
    title: '業界トップクラスの実績',
    description:
      '年間取扱高500億円以上。大規模開発から個人の住まい探しまで幅広く対応します。',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
  },
];

const stats = [
  { label: '年間取扱件数', value: '3,120', suffix: '件以上' },
  { label: '顧客満足度', value: '94.2', suffix: '%' },
  { label: '在籍エージェント', value: '63', suffix: '名' },
  { label: '平均応答時間', value: '3.5', suffix: '分' },
  { label: 'プロジェクト数', value: '8', suffix: '件進行中' },
  { label: '全国拠点数', value: '4', suffix: '拠点' },
];

export default function AboutPage() {
  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="card bg-gradient-to-br from-slate-800/80 to-slate-900/80 border-slate-700/30">
        <div className="max-w-3xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center">
              <Building2 className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">
                大吉不動産コールセンターサービス
              </h1>
              <p className="text-sm text-cyan-400">
                Daikichi Real Estate Call Center Service
              </p>
            </div>
          </div>
          <p className="text-slate-300 leading-relaxed text-base">
            大吉不動産は、お客様の不動産に関するあらゆるご相談に対応する
            総合コールセンターサービスを運営しています。
            購入・売却・賃貸・投資のご相談から、物件管理に関するお問い合わせまで、
            経験豊富な専門スタッフが迅速かつ丁寧にサポートいたします。
          </p>
          <p className="text-slate-400 mt-3 leading-relaxed text-sm">
            2015年の設立以来、首都圏を中心に全国4拠点でサービスを展開。
            年間3,000件以上のお問い合わせに対応し、94%以上の高い顧客満足度を維持しています。
            テクノロジーを活用した効率的な問い合わせ管理システムにより、
            お客様一人ひとりに最適な対応を実現しています。
          </p>
        </div>
      </div>

      {/* Features Grid */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">サービスの特徴</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="card hover:border-slate-600/50 transition-all"
            >
              <div
                className={`w-12 h-12 rounded-lg ${feature.bg} flex items-center justify-center ${feature.color} mb-4`}
              >
                {feature.icon}
              </div>
              <h3 className="text-base font-bold text-white mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Statistics */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">実績データ</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="card text-center">
              <p className="text-2xl font-bold text-cyan-400">{stat.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{stat.suffix}</p>
              <p className="text-xs text-slate-400 mt-2">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Company Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-bold text-white mb-4">会社概要</h2>
          <table className="w-full text-sm">
            <tbody className="divide-y divide-slate-700/50">
              {[
                ['社名', '大吉不動産株式会社'],
                ['設立', '2015年4月1日'],
                ['代表取締役', '大吉 太郎'],
                ['資本金', '5億円'],
                ['従業員数', '250名（2026年3月現在）'],
                ['事業内容', '不動産売買仲介・賃貸管理・コールセンター運営'],
                ['免許番号', '国土交通大臣(3)第12345号'],
              ].map(([label, value]) => (
                <tr key={label}>
                  <td className="py-3 pr-4 text-slate-500 font-medium whitespace-nowrap w-32">
                    {label}
                  </td>
                  <td className="py-3 text-slate-300">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h2 className="text-lg font-bold text-white mb-4">お問い合わせ</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/50">
              <Phone className="w-5 h-5 text-cyan-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-white">代表電話</p>
                <p className="text-sm text-slate-400">03-1234-5678</p>
                <p className="text-xs text-slate-500 mt-1">
                  受付時間: 9:00〜21:00（年中無休）
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/50">
              <Mail className="w-5 h-5 text-cyan-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-white">メール</p>
                <p className="text-sm text-slate-400">info@daikichi-re.co.jp</p>
                <p className="text-xs text-slate-500 mt-1">
                  24時間受付・翌営業日までに返信
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/50">
              <MapPin className="w-5 h-5 text-cyan-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-white">本社所在地</p>
                <p className="text-sm text-slate-400">
                  東京都港区赤坂1-2-3 大吉ビル5F
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-700/50">
            <h3 className="text-sm font-medium text-white mb-3">拠点一覧</h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { name: '東京本社', location: '港区赤坂' },
                { name: '大阪支店', location: '北区梅田' },
                { name: '名古屋支店', location: '中区栄' },
                { name: '福岡支店', location: '博多区' },
              ].map((office) => (
                <div
                  key={office.name}
                  className="flex items-center gap-2 text-sm"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <span className="text-slate-300">{office.name}</span>
                  <span className="text-slate-500 text-xs">
                    ({office.location})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
