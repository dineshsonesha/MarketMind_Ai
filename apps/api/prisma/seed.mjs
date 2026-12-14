import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function ensureRecord(findFn, updateFn, createFn) {
  const existing = await findFn();
  if (existing) {
    return updateFn(existing);
  }
  return createFn();
}

async function main() {
  console.log("Seeding MarketMind AI database...");

  // 1. Seed Community Contributors (UserProfile)
  const users = [
    {
      id: "seed_user_aarav",
      clerkId: "seed_clerk_aarav",
      email: "aarav.mehta@marketmind.seed",
      name: "Aarav Mehta",
      username: "aarav_markets",
      bio: "Tracking NSE large-caps, banking credit cycles, and institutional volume trends.",
      role: "USER",
    },
    {
      id: "seed_user_priya",
      clerkId: "seed_clerk_priya",
      email: "priya.sharma@marketmind.seed",
      name: "Priya Sharma",
      username: "priya_quant",
      bio: "Quantitative equity analyst focused on IT services, AI semiconductors, and RSI momentum.",
      role: "PREMIUM_USER",
    },
    {
      id: "seed_user_rohan",
      clerkId: "seed_clerk_rohan",
      email: "rohan.verma@marketmind.seed",
      name: "Rohan Verma",
      username: "rohan_macro",
      bio: "Macro & commodities researcher covering gold, energy, and RBI policy impacts.",
      role: "USER",
    },
    {
      id: "seed_user_ananya",
      clerkId: "seed_clerk_ananya",
      email: "ananya.iyer@marketmind.seed",
      name: "Ananya Iyer",
      username: "ananya_tech",
      bio: "Long-term compounder research across Indian tech and global AI infrastructure.",
      role: "USER",
    },
  ];

  for (const user of users) {
    await ensureRecord(
      () => prisma.userProfile.findUnique({ where: { clerkId: user.clerkId } }),
      (existing) =>
        prisma.userProfile.update({
          where: { id: existing.id },
          data: { name: user.name, username: user.username, bio: user.bio },
        }),
      () => prisma.userProfile.create({ data: user }),
    );
  }

  // 2. Seed Categories
  const categories = [
    {
      id: "seed_cat_tech",
      name: "Technology & AI",
      slug: "technology",
      description: "IT services, semiconductors, cloud, and AI compute leaders.",
      sortOrder: 1,
      isVisible: true,
    },
    {
      id: "seed_cat_banking",
      name: "Banking & Finance",
      slug: "banking",
      description: "Private and public sector banks, NBFCs, and financial services.",
      sortOrder: 2,
      isVisible: true,
    },
    {
      id: "seed_cat_energy",
      name: "Energy & Conglomerates",
      slug: "energy",
      description: "Integrated energy, refining, retail, and telecom giants.",
      sortOrder: 3,
      isVisible: true,
    },
    {
      id: "seed_cat_gold",
      name: "Commodities & Gold",
      slug: "gold",
      description: "Precious metals, spot gold benchmarks, and commodity hedges.",
      sortOrder: 4,
      isVisible: true,
    },
  ];

  for (const cat of categories) {
    await ensureRecord(
      () => prisma.category.findUnique({ where: { slug: cat.slug } }),
      (existing) =>
        prisma.category.update({
          where: { id: existing.id },
          data: { name: cat.name, description: cat.description, sortOrder: cat.sortOrder },
        }),
      () => prisma.category.create({ data: cat }),
    );
  }

  // 3. Seed Instruments
  const instruments = [
    {
      id: "seed_inst_reliance",
      symbol: "RELIANCE",
      name: "Reliance Industries Ltd.",
      exchange: "NSE",
      assetType: "EQUITY",
      currency: "INR",
      sector: "Energy & Conglomerate",
      status: "ACTIVE",
    },
    {
      id: "seed_inst_tcs",
      symbol: "TCS",
      name: "Tata Consultancy Services Ltd.",
      exchange: "NSE",
      assetType: "EQUITY",
      currency: "INR",
      sector: "Information Technology",
      status: "ACTIVE",
    },
    {
      id: "seed_inst_infy",
      symbol: "INFY",
      name: "Infosys Limited",
      exchange: "NSE",
      assetType: "EQUITY",
      currency: "INR",
      sector: "Information Technology",
      status: "ACTIVE",
    },
    {
      id: "seed_inst_hdfcbank",
      symbol: "HDFCBANK",
      name: "HDFC Bank Limited",
      exchange: "NSE",
      assetType: "EQUITY",
      currency: "INR",
      sector: "Banking & Finance",
      status: "ACTIVE",
    },
    {
      id: "seed_inst_nvda",
      symbol: "NVDA",
      name: "NVIDIA Corporation",
      exchange: "NASDAQ",
      assetType: "EQUITY",
      currency: "INR",
      sector: "Semiconductors & AI",
      status: "ACTIVE",
    },
    {
      id: "seed_inst_gold",
      symbol: "GOLD",
      name: "Gold Spot 24K",
      exchange: "COMMODITY",
      assetType: "COMMODITY",
      currency: "INR",
      sector: "Precious Metals",
      status: "ACTIVE",
    },
  ];

  for (const inst of instruments) {
    await ensureRecord(
      () => prisma.instrument.findUnique({ where: { symbol: inst.symbol } }),
      (existing) =>
        prisma.instrument.update({
          where: { id: existing.id },
          data: { name: inst.name, status: inst.status },
        }),
      () => prisma.instrument.create({ data: inst }),
    );
  }

  // 4. Seed Community Posts
  const now = Date.now();
  const hoursAgo = (h) => new Date(now - h * 3_600_000);

  const posts = [
    {
      id: "seed_post_reliance_breakout",
      authorId: "seed_user_aarav",
      title: "RELIANCE holding above 20-day SMA with steady volume accumulation",
      content:
        "Looking at the daily chart for RELIANCE, price action has consolidated cleanly above ₹2,950 with RSI sitting near 62. Retail and telecom EBITDA margins continue to anchor long-term valuation comfort. Watching ₹3,050 as the next key resistance zone.",
      symbol: "RELIANCE",
      category: "Energy & Conglomerate",
      sentiment: "BULLISH",
      hashtags: ["nifty50", "reliance", "technicalanalysis"],
      createdAt: hoursAgo(2),
    },
    {
      id: "seed_post_nvda_ai",
      authorId: "seed_user_priya",
      title: "Semiconductor demand & hyperscaler capex trends for NVDA",
      content:
        "Data-center GPU backlog visibility remains strong heading into the next two quarters. Even with elevated P/E multiples, free cash flow conversion and software ecosystem lock-in keep institutional sentiment constructive. Key risk remains export restriction headlines.",
      symbol: "NVDA",
      category: "Technology & AI",
      sentiment: "BULLISH",
      hashtags: ["ai", "semiconductors", "nvda"],
      createdAt: hoursAgo(5),
    },
    {
      id: "seed_post_hdfcbank_nim",
      authorId: "seed_user_rohan",
      title: "HDFCBANK deposit growth vs NIM compression: what to watch next quarter",
      content:
        "Credit-to-deposit ratio normalization is taking longer than consensus expected. While asset quality remains pristine, near-term net interest margin expansion may stay muted until domestic liquidity eases. Staying neutral until a clear volume breakout.",
      symbol: "HDFCBANK",
      category: "Banking & Finance",
      sentiment: "NEUTRAL",
      hashtags: ["banking", "hdfcbank", "niftybank"],
      createdAt: hoursAgo(9),
    },
    {
      id: "seed_post_tcs_dealwins",
      authorId: "seed_user_ananya",
      title: "TCS deal pipeline and BFSI recovery signals",
      content:
        "Total contract value (TCV) wins in North America BFSI are showing early signs of stabilization. Operating margins held above 24.5% despite wage headwinds, making TCS a steady defensive compounder in the IT pack.",
      symbol: "TCS",
      category: "Technology & AI",
      sentiment: "BULLISH",
      hashtags: ["itsector", "tcs", "earnings"],
      createdAt: hoursAgo(14),
    },
    {
      id: "seed_post_gold_macro",
      authorId: "seed_user_rohan",
      title: "Gold 24K consolidating near ₹76,450 amid global yield shifts",
      content:
        "Central bank buying continues to provide a structural floor for gold prices, though short-term real yield spikes are capping upside momentum. Keeping a close eye on currency movements and CPI prints.",
      symbol: "GOLD",
      category: "Commodities & Gold",
      sentiment: "NEUTRAL",
      hashtags: ["gold", "macro", "commodities"],
      createdAt: hoursAgo(20),
    },
    {
      id: "seed_post_infy_guidance",
      authorId: "seed_user_priya",
      title: "INFY discretionary tech spend: cautious near-term outlook",
      content:
        "While cloud migration deals are steady, discretionary consulting projects in Europe remain slow to ramp up. Support near ₹1,820 is important to hold on a weekly closing basis.",
      symbol: "INFY",
      category: "Technology & AI",
      sentiment: "BEARISH",
      hashtags: ["infy", "itsector", "technicalanalysis"],
      createdAt: hoursAgo(28),
    },
  ];

  for (const post of posts) {
    await ensureRecord(
      () => prisma.communityPost.findUnique({ where: { id: post.id } }),
      (existing) =>
        prisma.communityPost.update({
          where: { id: existing.id },
          data: {
            title: post.title,
            content: post.content,
            symbol: post.symbol,
            category: post.category,
            sentiment: post.sentiment,
            hashtags: post.hashtags,
          },
        }),
      () => prisma.communityPost.create({ data: post }),
    );
  }

  // 5. Seed Comments & Replies
  const comments = [
    {
      id: "seed_comment_1",
      postId: "seed_post_reliance_breakout",
      authorId: "seed_user_priya",
      parentId: null,
      content: "Agreed — the 20-day SMA crossover on above-average delivery volume looks constructive.",
      createdAt: hoursAgo(1.5),
    },
    {
      id: "seed_comment_2",
      postId: "seed_post_reliance_breakout",
      authorId: "seed_user_aarav",
      parentId: "seed_comment_1",
      content: "Thanks Priya! Keeping an eye on ₹3,050 resistance over the next few sessions.",
      createdAt: hoursAgo(1),
    },
    {
      id: "seed_comment_3",
      postId: "seed_post_nvda_ai",
      authorId: "seed_user_ananya",
      parentId: null,
      content: "Software moat via CUDA continues to be the biggest differentiator in enterprise adoption.",
      createdAt: hoursAgo(4),
    },
    {
      id: "seed_comment_4",
      postId: "seed_post_hdfcbank_nim",
      authorId: "seed_user_aarav",
      parentId: null,
      content: "Good breakdown. Deposit mobilization pace over the next two quarters will be key.",
      createdAt: hoursAgo(7),
    },
  ];

  for (const comment of comments) {
    await ensureRecord(
      () => prisma.communityComment.findUnique({ where: { id: comment.id } }),
      (existing) =>
        prisma.communityComment.update({
          where: { id: existing.id },
          data: { content: comment.content },
        }),
      () => prisma.communityComment.create({ data: comment }),
    );
  }

  // 6. Seed Likes
  const likes = [
    { postId: "seed_post_reliance_breakout", userId: "seed_user_priya" },
    { postId: "seed_post_reliance_breakout", userId: "seed_user_rohan" },
    { postId: "seed_post_reliance_breakout", userId: "seed_user_ananya" },
    { postId: "seed_post_nvda_ai", userId: "seed_user_aarav" },
    { postId: "seed_post_nvda_ai", userId: "seed_user_ananya" },
    { postId: "seed_post_tcs_dealwins", userId: "seed_user_priya" },
    { postId: "seed_post_hdfcbank_nim", userId: "seed_user_aarav" },
    { postId: "seed_post_gold_macro", userId: "seed_user_ananya" },
  ];

  for (const like of likes) {
    await ensureRecord(
      () =>
        prisma.communityLike.findUnique({
          where: { postId_userId: { postId: like.postId, userId: like.userId } },
        }),
      (existing) => existing,
      () => prisma.communityLike.create({ data: like }),
    );
  }

  // 7. Seed Follows
  const follows = [
    { followerId: "seed_user_aarav", followedId: "seed_user_priya" },
    { followerId: "seed_user_priya", followedId: "seed_user_aarav" },
    { followerId: "seed_user_ananya", followedId: "seed_user_priya" },
    { followerId: "seed_user_rohan", followedId: "seed_user_aarav" },
  ];

  for (const follow of follows) {
    await ensureRecord(
      () =>
        prisma.communityFollow.findUnique({
          where: { followerId_followedId: { followerId: follow.followerId, followedId: follow.followedId } },
        }),
      (existing) => existing,
      () => prisma.communityFollow.create({ data: follow }),
    );
  }

  console.log(
    "Seed completed: 4 contributors, 4 categories, 6 instruments, 6 community posts, 4 comments, 8 likes, 4 follows.",
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
