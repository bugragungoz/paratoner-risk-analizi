// Renk temaları. Renklerin kendisi stil/temalar.css dosyasındadır; buradaki sekiz renk yalnızca
// Ayarlar'daki küçük resimler içindir (tests/temalar.test.js ikisinin aynı olduğunu denetler).

/** bg, surface, line, border-control, ink, muted, accent, accent-ink */
type OrnekRenkler = readonly [string, string, string, string, string, string, string, string];

export interface Tema {
  id: string;
  ad: string;
  koyu: boolean;
  /** Programın kendi teması; öbürleri "Daha fazla tema" altında durur. */
  kendi?: true;
  renk: OrnekRenkler;
  /** Renklerin alındığı proje ve lisansı. */
  kaynak?: string;
}

export const TEMALAR: readonly Tema[] = [
  { id: 'bugra', ad: 'Bugra', koyu: true, kendi: true, renk: ['#131110', '#1b1917', 'rgba(244,241,236,0.09)', '#857e74', '#f4f1ec', '#a29b91', '#3ddc84', '#3ddc84'] },
  { id: 'bugra-light', ad: 'Bugra açık', koyu: false, kendi: true, renk: ['#f6f3ee', '#ffffff', 'rgba(19,17,16,0.1)', '#7a7369', '#131110', '#5f5850', '#3ddc84', '#086b37'] },
  { id: 'lab', ad: 'Lab', koyu: true, kendi: true, renk: ['#0b1733', '#2a2b37', 'rgba(245,245,247,0.09)', '#808595', '#f5f5f7', '#a7abb5', '#0a84ff', '#4ca4fd'] },
  { id: 'scope', ad: 'Scope', koyu: true, kendi: true, renk: ['#000000', '#202021', 'rgba(248,246,241,0.09)', '#7b7b78', '#f8f6f1', '#a19f9c', '#18d0e0', '#18d0e0'] },
  { id: 'graphite', ad: 'Graphite', koyu: true, kendi: true, renk: ['#1e1f22', '#2b2d30', 'rgba(223,225,229,0.09)', '#848588', '#dfe1e5', '#a8aaad', '#3574f0', '#79a0ec'] },
  { id: 'midnight', ad: 'Midnight', koyu: true, kendi: true, renk: ['#0b1020', '#111830', 'rgba(230,236,255,0.09)', '#6c7284', '#e6ecff', '#8e94a5', '#2dd4bf', '#2dd4bf'] },
  { id: 'paper', ad: 'Paper', koyu: false, kendi: true, renk: ['#f4f5f7', '#ffffff', 'rgba(17,19,23,0.1)', '#7d7e82', '#111317', '#5d5f62', '#1f5fd1', '#1f5fd1'] },
  { id: 'nord', ad: 'Nord', koyu: true, renk: ['#2e3440', '#363c48', 'rgba(216,222,233,0.09)', '#8c929d', '#d8dee9', '#b9bfca', '#88c0d0', '#88c0d0'] },
  { id: 'dracula', ad: 'Dracula', koyu: true, renk: ['#282a36', '#31333e', 'rgba(248,248,242,0.09)', '#8a8b8f', '#f8f8f2', '#b6b6b6', '#bd93f9', '#c29bf8'] },
  { id: 'mocha', ad: 'Catppuccin Mocha', koyu: true, renk: ['#1e1e2e', '#262637', 'rgba(205,214,244,0.09)', '#767a90', '#cdd6f4', '#9ba2bc', '#cba6f7', '#cba6f7'] },
  { id: 'latte', ad: 'Catppuccin Latte', koyu: false, renk: ['#eff1f5', '#f9fafc', 'rgba(70,73,97,0.1)', '#808394', '#464961', '#5a5d72', '#8839ef', '#833ae4'] },
  { id: 'tokyo-night', ad: 'Tokyo Night', koyu: true, renk: ['#1a1b26', '#20222e', 'rgba(176,183,217,0.09)', '#71758d', '#b0b7d9', '#949ab8', '#7aa2f7', '#7aa2f7'] },
  { id: 'gruvbox-dark', ad: 'Gruvbox', koyu: true, renk: ['#282828', '#31302e', 'rgba(235,219,178,0.09)', '#8e8670', '#ebdbb2', '#baae8f', '#d79921', '#d79921'] },
  { id: 'gruvbox-light', ad: 'Gruvbox açık', koyu: false, renk: ['#fbf1c7', '#fefaeb', 'rgba(60,56,54,0.1)', '#888170', '#3c3836', '#625d53', '#458588', '#426c6e'] },
  { id: 'rose-pine', ad: 'Rosé Pine', koyu: true, renk: ['#191724', '#22202d', 'rgba(224,222,244,0.09)', '#777586', '#e0def4', '#9d9bae', '#ebbcba', '#ebbcba'] },
  { id: 'rose-pine-dawn', ad: 'Rosé Pine Dawn', koyu: false, renk: ['#faf4ed', '#fdfbf9', 'rgba(77,72,106,0.1)', '#888397', '#4d486a', '#645f7c', '#d7827e', '#845f72'] },
  { id: 'everforest', ad: 'Everforest', koyu: true, renk: ['#2d353b', '#343c40', 'rgba(227,219,201,0.09)', '#919089', '#e3dbc9', '#bfb9ac', '#a7c080', '#a7c080'] },
  { id: 'everforest-light', ad: 'Everforest açık', koyu: false, renk: ['#fdf6e3', '#fefcf5', 'rgba(66,76,82,0.1)', '#828684', '#424c52', '#5b6366', '#93b259', '#5c6d54'] },
  { id: 'kanagawa', ad: 'Kanagawa', koyu: true, renk: ['#1f1f28', '#28272f', 'rgba(220,215,186,0.09)', '#828075', '#dcd7ba', '#a6a391', '#7e9cd8', '#7e9cd8'] },
  { id: 'one-dark', ad: 'One Dark Pro', koyu: true, renk: ['#282c34', '#2e323a', 'rgba(201,206,214,0.09)', '#81858d', '#c9ced6', '#a8adb5', '#4aa5f0', '#59aaed'] },
  { id: 'night-owl', ad: 'Night Owl', koyu: true, renk: ['#011627', '#0b1f30', 'rgba(214,222,235,0.09)', '#657484', '#d6deeb', '#8f9ba9', '#82aaff', '#82aaff'] },
  { id: 'ayu-dark', ad: 'Ayu', koyu: true, renk: ['#0b0e14', '#13161b', 'rgba(191,189,182,0.09)', '#696a69', '#bfbdb6', '#91918d', '#e6b450', '#e6b450'] },
  { id: 'solarized-light', ad: 'Solarized açık', koyu: false, renk: ['#fdf6e3', '#fefcf5', 'rgba(65,79,84,0.1)', '#818885', '#414f54', '#5a6567', '#268bd2', '#32719b'] },
  { id: 'tonal-mor', ad: 'Tonal mor', koyu: true, renk: ['#141218', '#211f26', '#49454f', '#938f99', '#e6e0e9', '#cac4d0', '#d0bcff', '#d0bcff'], kaynak: 'Google Material 3 temel renkleri. Apache-2.0.' },
  { id: 'tonal-mor-acik', ad: 'Tonal mor açık', koyu: false, renk: ['#fef7ff', '#f3edf7', '#cac4d0', '#79747e', '#1d1b20', '#49454f', '#6750a4', '#6750a4'], kaynak: 'Google Material 3 temel renkleri. Apache-2.0.' },
  { id: 'tonal-yesil', ad: 'Tonal yeşil', koyu: true, renk: ['#101510', '#1c211c', '#414942', '#8b938a', '#dfe4dc', '#c1c9bf', '#96d5a6', '#96d5a6'], kaynak: 'Bugra yeşilinden, Google\'ın material-color-utilities aracıyla üretildi. Apache-2.0.' },
  { id: 'seftali', ad: 'Şeftali', koyu: true, renk: ['#0a0a0a', '#141414', 'rgba(238,238,238,0.09)', '#707070', '#eeeeee', '#929292', '#fab283', '#fab283'], kaynak: 'opencode\'un kendi varsayılan temasındaki renkler. MIT, © 2025 opencode.' },
  { id: 'tunc', ad: 'Tunç', koyu: true, renk: ['#12121f', '#1a1a2e', 'rgba(255,248,220,0.09)', '#cd7f32', '#fff8dc', '#9b978d', '#ffbf00', '#ffbf00'], kaynak: 'Altın, tunç ve lacivert tonlar Hermes Agent\'ın varsayılan görünümünden; zemin, bilgi rengi ve düzen özgün. MIT, Nous Research.' },
  { id: 'synthwave-84', ad: 'Synthwave \'84', koyu: true, renk: ['#262335', '#302d3e', 'rgba(255,255,255,0.09)', '#87858f', '#ffffff', '#afaeb4', '#ff7edb', '#ff7edb'], kaynak: 'SynthWave \'84. MIT, © 2019 Robb Owen.' },
  { id: 'solarized-dark', ad: 'Solarized koyu', koyu: true, renk: ['#002b36', '#073642', 'rgba(195,202,202,0.09)', '#70878b', '#c3caca', '#9fadaf', '#2aa198', '#5baea8'], kaynak: 'Solarized, Ethan Schoonover; VS Code\'daki sürümü. MIT, © Microsoft.' },
  { id: 'flexoki', ad: 'Flexoki', koyu: false, renk: ['#fffcf0', '#fffefa', 'rgba(16,15,15,0.1)', '#888680', '#100f0f', '#64635f', '#bc5215', '#ae4d15'], kaynak: 'Flexoki. MIT, Steph Ango.' },
  { id: 'murekkep', ad: 'Mürekkep', koyu: true, renk: ['#0c0c0c', '#161616', 'rgba(242,242,242,0.09)', '#727272', '#f2f2f2', '#959595', '#ededed', '#ededed'], kaynak: 'Özgün, bu sayfa için hazırlandı.' },
  { id: 'ozalit', ad: 'Ozalit', koyu: true, renk: ['#12397d', '#1c4183', 'rgba(255,255,255,0.18)', '#8ba0c5', '#eef4ff', '#becbe2', '#ffe08a', '#ffe08a'], kaynak: 'Özgün, bu sayfa için hazırlandı.' },
];

/** Windows'un açık/koyu ayarı izlenirken kullanılan iki tema. */
export const KOYU_TEMA = 'bugra';
export const ACIK_TEMA = 'bugra-light';

export const temaBul = (id: string): Tema => TEMALAR.find((t) => t.id === id) ?? TEMALAR[0]!;
export const temaMi = (id: unknown): id is string => TEMALAR.some((t) => t.id === id);
