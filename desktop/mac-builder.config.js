// Binkx Browse — macOS packaging config.
//
// Electron 45+ is required for macOS 26 (Tahoe) and 27 (Golden Gate).
// Signing/notarisation are automatic when Apple credentials are present in the
// environment (CSC_LINK or APPLE_ID / APPLE_API_KEY). Without them the build is
// unsigned but still works locally: right-click the app → Open on first launch.
const pkg = require('./package.json');

const hasSigning = !!(
  process.env.CSC_LINK ||
  process.env.CSC_NAME ||
  process.env.APPLE_API_KEY ||
  process.env.APPLE_ID
);

const signing = hasSigning
  ? { hardenedRuntime: true }
  : { identity: null, hardenedRuntime: false, notarize: false };

module.exports = {
  ...pkg.build,
  mac: {
    category: 'public.app-category.web-browsers',
    icon: 'assets/icon.icns',
    target: ['dmg', 'zip'],
    artifactName: 'Binkx-${version}-mac-${arch}.${ext}',
    gatekeeperAssess: false,
    ...signing
  },
  dmg: {
    contents: [
      { x: 130, y: 220 },
      { x: 410, y: 220, type: 'link', path: '/Applications' }
    ]
  },
  // The Windows config uses an .ico; macOS needs its own icon for .html files.
  fileAssociations: [
    {
      ext: ['html', 'htm', 'xhtml'],
      name: 'HTML document',
      description: 'Web page',
      role: 'Viewer',
      icon: 'assets/icon.icns'
    }
  ]
};
