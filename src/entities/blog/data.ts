import { BlogPost } from './types'
import { blogImages } from './images'

export const blogPosts: BlogPost[] = [
  {
    id: '1',
    title: 'Acme Capital: 25 years in financial technology',
    excerpt: 'How Acme Capital grew from a small brokerage into a market leader, and how we continue to evolve in the age of digital finance.',
    content: `Acme Capital began as a regional brokerage focused on giving individual investors access to public markets. Over 25 years, the company expanded into institutional services, proprietary technology, and algorithmic trading infrastructure.

Today, Acme Capital operates across equities, FX, and derivatives while investing heavily in developer APIs, research tooling, and education. The firm's growth reflects a broader shift in finance: markets are faster, data is richer, and technology is no longer optional.

Through HackPlatform, Acme Capital shares that infrastructure with the next generation of quants, engineers, and product builders who want hands-on experience with real market problems.`,
    author: {
      name: 'Andrew Morozkin',
      position: 'CEO, Acme Capital',
    },
    publishedAt: '2024-01-15',
    category: 'Company',
    tags: ['Acme Capital', 'History', 'Finance'],
    readTime: 5,
    imageUrl: blogImages.image1,
    reactions: {
      like: 12,
      love: 5,
      insightful: 8,
      helpful: 3,
      celebrate: 2,
    },
    upvotes: 45,
    downvotes: 2,
  },
  {
    id: '2',
    title: 'Our approach to working with young talent: investing in the future',
    excerpt: 'How Acme Capital helps early-career specialists grow in financial technology and why we treat it as a company priority.',
    content: `Building durable fintech products requires more than capital and market access. It requires people who can translate research into production systems, communicate across disciplines, and learn quickly under real constraints.

Acme Capital runs internships, mentorship tracks, and competition partnerships designed to lower the barrier for newcomers. Participants work with market data, backtesting workflows, and engineering practices used by professional teams.

HackPlatform extends that model by giving students and career switchers a structured path from learning to portfolio-ready projects.`,
    author: {
      name: 'Michael Vodolagin',
      position: 'Head of Data Science',
    },
    publishedAt: '2024-01-22',
    category: 'Education',
    tags: ['Youth', 'Education', 'Career'],
    readTime: 4,
    imageUrl: blogImages.image2,
    reactions: {
      like: 18,
      love: 7,
      insightful: 12,
      helpful: 6,
      celebrate: 4,
    },
    upvotes: 67,
    downvotes: 1,
  },
  {
    id: '3',
    title: 'Machine learning in finance: from theory to practice',
    excerpt: 'How we apply ML models to market forecasting, risk management, and investment strategy design. Practical lessons from the Acme Capital team.',
    content: `Machine learning in finance is not a single model type or a magic forecast button. It is a pipeline: data quality, feature design, validation discipline, and deployment constraints.

At Acme Capital, ML supports screening, risk monitoring, and research workflows rather than replacing human judgment. Models are evaluated on out-of-sample stability, operational latency, and interpretability — not leaderboard scores alone.

For HackPlatform participants, the lesson is practical: the best models are the ones that survive contact with messy market data and production requirements.`,
    author: {
      name: 'Timur Soldatenkov',
      position: 'Lead ML Engineer',
    },
    publishedAt: '2024-02-05',
    category: 'Technology',
    tags: ['ML', 'AI', 'Finance', 'Technology'],
    readTime: 6,
    imageUrl: blogImages.image3,
    reactions: {
      like: 25,
      love: 10,
      insightful: 15,
      helpful: 8,
      celebrate: 5,
    },
    upvotes: 89,
    downvotes: 3,
  },
  {
    id: '4',
    title: 'Why hackathons matter: lessons from running competitions',
    excerpt: 'Why we run hackathons and data competitions, and what participants, partners, and the industry gain from them.',
    content: `Competitions surface talent that traditional hiring funnels often miss. They reward reproducibility, communication, and the ability to work under time pressure with incomplete information — all traits that matter in trading and fintech teams.

For Acme Capital, sponsoring challenges on HackPlatform is both recruitment and research. We see how candidates handle real datasets, document assumptions, and respond to feedback.

For participants, competitions provide portfolio proof, peer visibility, and a direct line to teams building production systems.`,
    author: {
      name: 'Ilya Neizvestny',
      position: 'Competition Program Lead',
    },
    publishedAt: '2024-02-12',
    category: 'Competitions',
    tags: ['Hackathons', 'Competitions', 'Community'],
    readTime: 5,
    imageUrl: blogImages.image4,
    reactions: {
      like: 15,
      love: 6,
      insightful: 10,
      helpful: 5,
      celebrate: 3,
    },
    upvotes: 56,
    downvotes: 2,
  },
  {
    id: '5',
    title: 'Women in Data Science: breaking stereotypes',
    excerpt: 'On the importance of team diversity, experience in technology, and how we build an inclusive environment at Acme Capital.',
    content: `Diverse teams make better decisions because they challenge assumptions, catch blind spots, and design products for broader audiences. In quantitative finance, that matters when models encode historical biases or when tooling excludes non-traditional backgrounds.

Acme Capital invests in mentorship, transparent career paths, and community partnerships that support women entering data science and engineering roles.

HackPlatform reflects the same principle: competitions and collaboration programs are open by design, and success is measured by work quality rather than pedigree.`,
    author: {
      name: 'Maria Malyavina',
      position: 'Head of Analytics',
    },
    publishedAt: '2024-02-20',
    category: 'Career',
    tags: ['Career', 'Diversity', 'Data Science'],
    readTime: 4,
    imageUrl: blogImages.image5,
    reactions: {
      like: 22,
      love: 9,
      insightful: 14,
      helpful: 7,
      celebrate: 6,
    },
    upvotes: 78,
    downvotes: 1,
  },
]
