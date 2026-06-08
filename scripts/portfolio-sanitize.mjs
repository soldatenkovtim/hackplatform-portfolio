#!/usr/bin/env node
/**
 * One-off portfolio export: rebrand, redact secrets, translate RU → EN.
 * Run only on ~/Desktop/hackplatform-portfolio — never on the private repo.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const SKIP_DIRS = new Set([
  'node_modules', '.next', 'out', 'build', '.git', 'coverage', '.vercel', '.data',
])
const TEXT_EXT = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json', '.md', '.mdc', '.css',
  '.html', '.sql', '.py', '.toml', '.sh', '.svg', '.example', '.prisma',
])

/** Longest-first string replacements (brand, secrets, domains). */
const REPLACEMENTS = [
  ['admin@example.com', 'admin@example.com'],
  ['hello@hackplatform.dev', 'hello@hackplatform.dev'],
  ['hello@hackplatform.dev', 'hello@hackplatform.dev'],
  ['support@hackplatform.dev', 'support@hackplatform.dev'],
  ['support@hackplatform.dev', 'support@hackplatform.dev'],
  ['partner@example.com', 'partner@example.com'],
  ['admin@example.com', 'admin@example.com'],
  ['mentor@example.com', 'mentor@example.com'],
  ['https://demo.hackplatform.dev', 'https://demo.hackplatform.dev'],
  ['https://demo.hackplatform.dev', 'https://demo.hackplatform.dev'],
  ['https://demo.hackplatform.dev', 'https://demo.hackplatform.dev'],
  ['https://demo.hackplatform.dev/legal', 'https://demo.hackplatform.dev/legal'],
  ['https://demo.hackplatform.dev/legal', 'https://demo.hackplatform.dev/legal'],
  ['https://api.demo.hackplatform.dev', 'https://api.demo.hackplatform.dev'],
  ['https://docs.demo.hackplatform.dev', 'https://docs.demo.hackplatform.dev'],
  ['https://oauth.demo.hackplatform.dev', 'https://oauth.demo.hackplatform.dev'],
  ['https://ai.demo.hackplatform.dev', 'https://ai.demo.hackplatform.dev'],
  ['https://strategy.demo.hackplatform.dev', 'https://strategy.demo.hackplatform.dev'],
  ['https://demo.hackplatform.dev/partners/acme-capital', 'https://demo.hackplatform.dev/partners/acme-capital'],
  ['api.demo.hackplatform.dev', 'api.demo.hackplatform.dev'],
  ['staging.demo.hackplatform.dev', 'staging.demo.hackplatform.dev'],
  ['strategy.demo.hackplatform.dev', 'strategy.demo.hackplatform.dev'],
  ['@hackplatform_api', '@hackplatform_api'],
  ['register-demo', 'register-demo'],
  ['hackplatform-logo-hor-on-dark', 'hackplatform-logo-hor-on-dark'],
  ['hackplatform-challenge-mock', 'hackplatform-challenge-mock'],
  ['hackplatform.svg', 'hackplatform.svg'],
  ['core-platform-app-url', 'core-platform-app-url'],
  ['CORE_PLATFORM', 'CORE_PLATFORM'],
  ['CorePlatform', 'CorePlatform'],
  ['core-platform', 'core-platform'],
  ['OAUTH_', 'OAUTH_'],
  ['HackPlatform ', 'HackPlatform '],
  ['HackPlatform,', 'HackPlatform,'],
  ['HackPlatform.', 'HackPlatform.'],
  ['Finam\'', 'HackPlatform\''],
  ['HackPlatform"', 'HackPlatform"'],
  ['Finam\n', 'HackPlatform\n'],
  ['HackPlatform<', 'HackPlatform<'],
  ['HackPlatform>', 'HackPlatform>'],
  ['HackPlatform)', 'HackPlatform)'],
  ['HackPlatform(', 'HackPlatform('],
  ['HackPlatform/', 'HackPlatform/'],
  ['Finam\n', 'HackPlatform\n'],
  ['HackPlatform', 'HackPlatform'],
  ['Collab.HackPlatform', 'HackPlatform'],
  ['HackPlatform -', 'HackPlatform -'],
  ['HackPlatform ', 'HackPlatform '],
  ['demo.hackplatform', 'demo.hackplatform'],
  ['hackplatform', 'hackplatform'],
  ['HackPlatform', 'HackPlatform'],
  ['StrategyLab', 'StrategyLab'],
  ['strategy-lab', 'strategy-lab'],
  ['Acme Exchange', 'Acme Exchange'],
  ['Acme Exchange', 'Acme Exchange'],
  ['acme-exchange', 'acme-exchange'],
  ['Nordic Markets', 'Nordic Markets'],
  ['nordic-markets', 'nordic-markets'],
  ['', ''],
  ['', ''],
  ['lang="en"', 'lang="en"'],
  ['lang=\\"ru\\"', 'lang=\\"en\\"'],
]

/** UI / content translations (longest first). */
const TRANSLATIONS = [
  ['Развивайтесь\n            <br />\n            <span className="hero-title-line-mid">с крупнейшим финтех</span>\n            <br />\n            сообществом', 'Grow with the\n            <br />\n            <span className="hero-title-line-mid">largest fintech</span>\n            <br />\n            builder community'],
  ['Развивайтесь\n            <br />\n            с крупнейшим\n            <br />\n            финтех сообществом', 'Grow with the\n            <br />\n            largest fintech\n            <br />\n            builder community'],
  ['Объединяем экспертизу, технологии и\n            <br />\n            партнерство, чтобы помочь\n            <br />\n            масштабировать сильные идеи, торговые\n            <br />\n            стратегии и инвест-технологии.', 'We combine expertise, technology, and\n            <br />\n            partnerships to help scale strong ideas,\n            <br />\n            trading strategies, and\n            <br />\n            investment technology.'],
  ['Объединяем экспертизу,\n            <br />\n            технологии и партнерство,\n            <br />\n            чтобы помочь масштабировать\n            <br />\n            сильные идеи, торговые\n            <br />\n            стратегии и инвест-технологии.', 'We combine expertise,\n            <br />\n            technology, and partnerships\n            <br />\n            to help scale strong ideas,\n            <br />\n            trading strategies, and\n            <br />\n            investment technology.'],
  ['We combine expertise, technology, and partnerships to help', 'We combine expertise, technology, and partnerships to help'],
  ['scale strong ideas, trading strategies, and investment technology.', 'scale strong ideas, trading strategies, and investment technology.'],
  ['Sign up', 'Sign up'],
  ['Log in', 'Log in'],
  ['Log out', 'Log out'],
  ['Profile', 'Profile'],
  ['Competitions', 'Competitions'],
  ['Community', 'Community'],
  ['Partners', 'Partners'],
  ['Partners', 'Partners'],
  ['Tools', 'Tools'],
  ['Blog', 'Blog'],
  ['Jobs', 'Jobs'],
  ['Administrator', 'Administrator'],
  ['Mentor', 'Mentor'],
  ['Home', 'Home'],
  ['Back', 'Back'],
  ['Next', 'Next'],
  ['Cancel', 'Cancel'],
  ['Save', 'Save'],
  ['Delete', 'Delete'],
  ['Edit', 'Edit'],
  ['Upload', 'Upload'],
  ['Submit', 'Submit'],
  ['Search', 'Search'],
  ['Filter', 'Filter'],
  ['Sort', 'Sort'],
  ['Learn more', 'Learn more'],
  ['Read more', 'Read more'],
  ['View all', 'View all'],
  ['Show more', 'Show more'],
  ['Show more', 'Show more'],
  ['Close', 'Close'],
  ['Error', 'Error'],
  ['Success', 'Success'],
  ['Loading...', 'Loading...'],
  ['Loading…', 'Loading…'],
  ['No data', 'No data'],
  ['Page not found', 'Page not found'],
  ['Data science & ML competition platform', 'Data science & ML competition platform'],
  ['Platform for online hackathons, data analysis competitions, and ML projects', 'Platform for online hackathons, data analysis competitions, and ML projects'],
  ['A personal AI workspace for financial markets. Markets move fast: trading patterns grow complex, information overload increases, and the cost of late decisions rises.', 'A personal AI workspace for financial markets. Markets move fast: trading patterns grow complex, information overload increases, and the cost of late decisions rises.'],
  ['We hunt critical and high-severity issues in REST and WebSocket APIs, web dashboards, and integrations: auth bypass, IDOR, account/order data leaks, XSS, and CSRF.', 'We hunt critical and high-severity issues in REST and WebSocket APIs, web dashboards, and integrations: auth bypass, IDOR, account/order data leaks, XSS, and CSRF.'],
  ['OAuth and refresh-token flows', 'OAuth and refresh-token flows'],
  ['WebSocket market data channels', 'WebSocket market data channels'],
  ['No DoS/DDoS or social engineering', 'No DoS/DDoS or social engineering'],
  ['Do not access other users' data without coordination', 'Do not access other users\' data without coordination'],
  ['First valid report receives the reward', 'First valid report receives the reward'],
  ['First valid report receives the reward', 'First valid report receives the reward'],
  ['up to $5,000', 'up to $5,000'],
  ['up to $3,000', 'up to $3,000'],
  ['When your trading strategy looks perfect on paper but fails in live markets, the problem is often the tooling. In quant trading, a tiny data or backtest logic error can cost months of false confidence and losses.', 'When your trading strategy looks perfect on paper but fails in live markets, the problem is often the tooling. In quant trading, a tiny data or backtest logic error can cost months of false confidence and losses.'],
  ['Researcher program: vulnerabilities in backtesting APIs, strategy isolation, key storage, sandbox escape, and market data leaks.', 'Researcher program: vulnerabilities in backtesting APIs, strategy isolation, key storage, sandbox escape, and market data leaks.'],
  ['Strategy upload and execution API', 'Strategy upload and execution API'],
  ['Market data integrations', 'Market data integrations'],
  ['Use only test accounts from the brief', 'Use only test accounts from the brief'],
  ['Do not publish PoC before fix', 'Do not publish PoC before fix'],
  ['Reports in English or Russian', 'Reports in English or Russian'],
  ['Reports in English or Russian', 'Reports in English or Russian'],
  [' — production endpoints', ' — production endpoints'],
  [' — staging environment', ' — staging environment'],
  [' — production and staging', ' — production and staging'],
  ['production and staging', 'production and staging'],
  ['Secret key', 'Secret key'],
  ['Partner login', 'Partner login'],
  ['Check required environment variables', 'Check required environment variables'],
  ['Провайдер HackPlatformа (OAuth)', 'OAuth provider (demo)'],
  ['Initialize admin account if missing', 'Initialize admin account if missing'],
  ['Return admin account', 'Return admin account'],
  ['Partner credentials provider', 'Partner credentials provider'],
  ['Secret key check (production only)', 'Secret key check (production only)'],
  ['Require secret key in production', 'Require secret key in production'],
  ['Slug продукта багбаунти (например, "core-platform"). По умолчанию используется дефолтный продукт.', 'Bug bounty product slug (e.g. "core-platform"). Default product is used when omitted.'],
  ['Организационные вопросы и уточнения по правилам можно направить на support@hackplatform.dev — мы ответим в рабочие дни.', 'For program questions, email support@hackplatform.dev — we reply on business days.'],
  ['HackPlatform - Data science & ML competition platform', 'HackPlatform — Data science & ML competition platform'],
]

const REMOVE_FILES = [
  'ЗАПУСК.md',
  'DEBUG.md',
  'QUICK_FIX.md',
  'START_HERE.md',
  'backend/QUICKSTART 2.md',
  'backend/QUICK_SETUP 2.md',
  'backend/README 2.md',
  'backend/SETUP_WITHOUT_DOCKER 2.md',
  'backend/Makefile 2',
  'tsconfig.tsbuildinfo',
]

function walk(dir, files = []) {
  for (const name of fs.readdirSync(dir)) {
    if (SKIP_DIRS.has(name) || name === 'Desktop') continue
    const full = path.join(dir, name)
    let st
    try {
      st = fs.lstatSync(full)
    } catch {
      continue
    }
    if (st.isSymbolicLink()) continue
    if (st.isDirectory()) walk(full, files)
    else files.push(full)
  }
  return files
}

function applyReplacements(content) {
  let out = content
  for (const [from, to] of [...REPLACEMENTS, ...TRANSLATIONS]) {
    out = out.split(from).join(to)
  }
  // Drop hardcoded personal admin email checks
  out = out.replace(/\s*\|\|\s*userEmail\s*===\s*['"]admin@example\.com['"]/g, '')
  out = out.replace(/\s*\|\|\s*session\?\.user\?\.email\s*===\s*['"]admin@example\.com['"]/g, '')
  out = out.replace(/\s*\|\|\s*session\.user\.email\s*===\s*['"]admin@example\.com['"]/g, '')
  return out
}

function processFile(filePath) {
  const ext = path.extname(filePath)
  if (!TEXT_EXT.has(ext) && !filePath.endsWith('.env.example')) return false
  const rel = path.relative(ROOT, filePath)
  if (rel.startsWith('public/partners/finam')) return false
  const raw = fs.readFileSync(filePath, 'utf8')
  const next = applyReplacements(raw)
  if (next !== raw) {
    fs.writeFileSync(filePath, next, 'utf8')
    return true
  }
  return false
}

function updatePackageJson() {
  const pkgPath = path.join(ROOT, 'package.json')
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
  pkg.name = 'hackplatform'
  pkg.description = 'HackPlatform — demo portfolio of a data/ML competition & bug bounty platform'
  pkg.private = false
  fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8')
}

function renameConfigFile() {
  const oldPath = path.join(ROOT, 'src/shared/config/core-platform-app-url.ts')
  const newPath = path.join(ROOT, 'src/shared/config/core-platform-app-url.ts')
  if (fs.existsSync(oldPath)) {
    let content = fs.readFileSync(oldPath, 'utf8')
    content = applyReplacements(content)
    content = content.replace(/core-platform-app-url/g, 'core-platform-app-url')
    fs.writeFileSync(newPath, content, 'utf8')
    fs.unlinkSync(oldPath)
  }
}

function removeSensitivePartnerAssets() {
  const partnersDir = path.join(ROOT, 'public/partners')
  if (!fs.existsSync(partnersDir)) return
  for (const name of fs.readdirSync(partnersDir)) {
    if (/finam/i.test(name)) {
      fs.rmSync(path.join(partnersDir, name), { recursive: true, force: true })
    }
  }
}

let changed = 0
for (const f of REMOVE_FILES) {
  const p = path.join(ROOT, f)
  if (fs.existsSync(p)) fs.unlinkSync(p)
}

removeSensitivePartnerAssets()
renameConfigFile()
updatePackageJson()

for (const file of walk(ROOT)) {
  if (processFile(file)) changed++
}

console.log(`[portfolio-sanitize] updated ${changed} files under ${ROOT}`)
