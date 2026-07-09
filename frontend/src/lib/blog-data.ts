export interface BlogPost {
  id: number
  slug: string
  title: string
  excerpt: string
  content: string
  author: string
  date: string
  readTime: string
  category: string
  image: string
  featured: boolean
}

export const blogPosts: BlogPost[] = [
  {
    id: 1,
    slug: 'sustainable-living-guide-2024',
    title: 'The Complete Guide to Sustainable Living in 2024',
    excerpt: 'Discover practical tips and strategies for reducing your environmental footprint while maintaining a comfortable lifestyle. From energy-efficient homes to eco-friendly transportation.',
    content: `
## Introduction

Living sustainably in 2024 has never been more accessible or more important. As climate concerns continue to grow, individuals around the world are seeking practical ways to reduce their environmental impact without sacrificing quality of life.

## Energy Efficiency at Home

### Smart Thermostats
One of the easiest ways to reduce energy consumption is by installing a smart thermostat. These devices learn your habits and automatically adjust temperatures to minimize waste while keeping you comfortable.

### LED Lighting
Switching to LED bulbs can reduce your lighting energy consumption by up to 75%. Modern LEDs offer warm, pleasant light and last significantly longer than traditional bulbs.

### Solar Power
Residential solar panels have become increasingly affordable. Many homeowners are now generating their own clean energy and even selling excess power back to the grid.

## Sustainable Transportation

### Electric Vehicles
The EV market has matured significantly. With longer ranges, faster charging, and more affordable options, electric vehicles are now practical for most drivers.

### Public Transit & Cycling
For urban dwellers, utilizing public transportation or cycling can dramatically reduce your carbon footprint while also saving money on fuel and parking.

## Reducing Waste

### Composting
Home composting systems turn food scraps into nutrient-rich soil for your garden. Even apartment dwellers can participate with compact composting solutions.

### Mindful Shopping
Before purchasing, ask yourself if you truly need the item. When you do buy, choose products with minimal packaging and opt for secondhand when possible.

## Water Conservation

Simple changes like fixing leaky faucets, installing low-flow showerheads, and collecting rainwater for gardening can significantly reduce water usage.

## Conclusion

Sustainable living is a journey, not a destination. Start with small changes and gradually incorporate more eco-friendly practices into your daily routine. Every action, no matter how small, contributes to a healthier planet for future generations.
    `,
    author: 'Sarah Mitchell',
    date: '2024-12-15',
    readTime: '8 min read',
    category: 'Sustainability',
    image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&h=400&fit=crop',
    featured: true,
  },
  {
    id: 2,
    slug: 'community-gardens-urban-areas',
    title: 'How Community Gardens Are Transforming Urban Areas',
    excerpt: 'Explore the growing movement of urban community gardens and their positive impact on local neighborhoods, food security, and community bonding.',
    content: `
## The Rise of Urban Agriculture

In cities around the world, vacant lots and unused spaces are being transformed into thriving community gardens. These green oases provide far more than fresh produce—they're rebuilding the social fabric of urban neighborhoods.

## Benefits Beyond Food

### Mental Health
Studies show that gardening reduces stress, anxiety, and depression. The simple act of nurturing plants provides a sense of purpose and accomplishment.

### Physical Activity
Gardening is excellent low-impact exercise. Digging, planting, weeding, and harvesting keep gardeners active and engaged with their physical health.

### Community Building
Gardens bring together people from diverse backgrounds. They create spaces for intergenerational learning and cross-cultural exchange.

## Food Security Impact

### Fresh Produce Access
Many urban areas lack access to affordable, fresh produce. Community gardens help fill this gap, providing nutritious food to neighborhoods that need it most.

### Education
Children who participate in gardening learn where food comes from and are more likely to eat vegetables. Schools are increasingly incorporating garden programs into their curriculum.

## Environmental Benefits

Urban gardens reduce the heat island effect, improve air quality, and provide habitat for pollinators. They also reduce food miles and the carbon footprint associated with transporting produce.

## Starting Your Own Community Garden

1. Find available land (parks departments, churches, and schools often have space)
2. Build a core group of committed gardeners
3. Develop a governance structure and rules
4. Secure water access and basic tools
5. Start small and grow organically

## Conclusion

Community gardens represent one of the most positive trends in urban development. They prove that even in the densest cities, we can create spaces that nourish both body and soul.
    `,
    author: 'Michael Chen',
    date: '2024-12-12',
    readTime: '6 min read',
    category: 'Community',
    image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&h=400&fit=crop',
    featured: false,
  },
  {
    id: 3,
    slug: 'corporate-sustainability-initiatives',
    title: '10 Corporate Sustainability Initiatives That Actually Work',
    excerpt: 'Learn from successful companies that have implemented effective sustainability programs. Real case studies with measurable environmental impact.',
    content: `
## Why Corporate Sustainability Matters

Businesses have an outsized impact on the environment. The good news is that many companies are proving that sustainability and profitability can go hand in hand.

## 1. Carbon Neutrality Commitments

Leading companies like Microsoft and Apple have committed to becoming carbon negative. They're investing in renewable energy, carbon capture, and sustainable supply chains.

## 2. Circular Economy Models

Patagonia's Worn Wear program encourages customers to repair and recycle their clothing. This reduces waste while building customer loyalty.

## 3. Sustainable Packaging

Companies like Loop are pioneering reusable packaging systems. Customers return containers for cleaning and refilling, eliminating single-use waste.

## 4. Remote Work Policies

Post-pandemic remote work has shown that productivity can be maintained while dramatically reducing commute-related emissions.

## 5. Supply Chain Transparency

Blockchain technology is enabling companies to track the environmental impact of every component in their products.

## 6. Employee Engagement Programs

Companies with strong sustainability cultures often involve employees in green initiatives, from volunteer programs to innovation challenges.

## 7. Science-Based Targets

The Science Based Targets initiative helps companies set emissions reduction goals aligned with climate science.

## 8. Water Stewardship

Beverage companies are leading the way in water conservation, implementing programs that replenish more water than they use.

## 9. Sustainable Agriculture Partnerships

Food companies are working directly with farmers to implement regenerative agriculture practices that improve soil health and sequester carbon.

## 10. Green Building Certification

More companies are building and leasing LEED-certified spaces, reducing energy use and improving employee health.

## Key Takeaways

Successful sustainability initiatives share common traits: executive commitment, measurable goals, employee engagement, and transparent reporting. Start with what's achievable and build from there.
    `,
    author: 'Emma Rodriguez',
    date: '2024-12-10',
    readTime: '10 min read',
    category: 'Business',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=400&fit=crop',
    featured: false,
  },
  {
    id: 4,
    slug: 'zero-waste-lifestyle-beginners',
    title: "Zero Waste Lifestyle: A Beginner's Journey",
    excerpt: "Starting your zero-waste journey can feel overwhelming. Here's a step-by-step guide to help you reduce waste without sacrificing convenience.",
    content: `
## What is Zero Waste?

Zero waste is a philosophy that aims to reduce the amount of trash we send to landfills. While achieving absolute zero waste is nearly impossible, the goal is continuous improvement.

## The 5 R's of Zero Waste

### Refuse
Say no to things you don't need—promotional items, free samples, single-use plastics.

### Reduce
Buy less, choose quality over quantity, and declutter your life.

### Reuse
Find alternatives to disposable items. Invest in reusable bags, bottles, and containers.

### Recycle
When you can't refuse, reduce, or reuse, recycle properly. Learn your local recycling rules.

### Rot
Compost food scraps and yard waste to return nutrients to the soil.

## Easy First Steps

### Kitchen
- Replace paper towels with cloth napkins
- Use beeswax wraps instead of plastic wrap
- Buy in bulk with your own containers
- Compost food scraps

### Bathroom
- Switch to bar soap and shampoo bars
- Use a bamboo toothbrush
- Try reusable makeup remover pads
- Choose products with minimal packaging

### Shopping
- Always carry reusable bags
- Shop at farmers markets
- Choose secondhand when possible
- Avoid products with excessive packaging

## Overcoming Challenges

### Perfectionism
Don't let perfect be the enemy of good. Every small change helps.

### Social Pressure
Be prepared to explain your choices, but don't preach. Lead by example.

### Convenience
Plan ahead. Keep reusable items in your car, bag, and office.

## Conclusion

Zero waste living is a journey of continuous improvement. Start with one change, master it, then add another. Over time, these small steps lead to significant impact.
    `,
    author: 'David Park',
    date: '2024-12-08',
    readTime: '7 min read',
    category: 'Lifestyle',
    image: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800&h=400&fit=crop',
    featured: false,
  },
  {
    id: 5,
    slug: 'renewable-energy-home-solutions',
    title: 'Renewable Energy Solutions for Every Home',
    excerpt: 'From solar panels to wind turbines, discover the best renewable energy options for residential properties and how to get started.',
    content: `
## The Home Energy Revolution

Homeowners today have more options than ever for generating clean energy. Whether you live in a sunny desert or a windy coastal area, there's likely a renewable solution that makes sense for your home.

## Solar Power

### Rooftop Panels
Traditional rooftop solar remains the most popular option. Modern panels are more efficient and affordable than ever.

### Solar Shingles
For those who prefer a seamless look, solar shingles integrate directly into your roof design.

### Community Solar
If your roof isn't suitable, you can often buy into a community solar project and receive credits on your utility bill.

## Wind Energy

### Small Wind Turbines
Homes in windy areas can benefit from small wind turbines. They work well in combination with solar to provide 24-hour generation.

### Regulations
Check local zoning laws before installing. Some areas have restrictions on turbine height and placement.

## Geothermal Systems

Geothermal heat pumps use the earth's constant temperature to heat and cool your home efficiently. While installation costs are higher, operating costs are significantly lower.

## Battery Storage

### Home Batteries
Products like the Tesla Powerwall store excess solar energy for use when the sun isn't shining.

### Grid Independence
With sufficient battery capacity, some homeowners are going completely off-grid.

## Financial Incentives

### Federal Tax Credits
The Investment Tax Credit can cover 30% of installation costs.

### State Programs
Many states offer additional rebates and incentives.

### Net Metering
Sell excess power back to the grid and reduce your utility bills.

## Getting Started

1. Assess your energy usage
2. Get multiple quotes from certified installers
3. Research available incentives
4. Consider financing options
5. Plan for future needs (electric vehicles, etc.)

## Conclusion

The transition to renewable energy is no longer a question of if, but when. Starting your journey today means lower bills, energy independence, and a cleaner planet.
    `,
    author: 'Lisa Thompson',
    date: '2024-12-05',
    readTime: '9 min read',
    category: 'Energy',
    image: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&h=400&fit=crop',
    featured: false,
  },
  {
    id: 6,
    slug: 'eco-friendly-travel-destinations',
    title: 'Top Eco-Friendly Travel Destinations for 2025',
    excerpt: 'Plan your next sustainable adventure with our curated list of destinations that prioritize environmental conservation and responsible tourism.',
    content: `
## Traveling Sustainably

Travel broadens our horizons, but it can also strain local environments and communities. Fortunately, many destinations are leading the way in sustainable tourism.

## Costa Rica

### Why Visit
Costa Rica has been a pioneer in ecotourism for decades. The country generates nearly all its electricity from renewable sources and has reversed deforestation.

### What to Do
- Visit cloud forests and wildlife reserves
- Stay in eco-lodges
- Participate in conservation volunteer programs

## Slovenia

### Why Visit
Named European Green Capital, Slovenia has extensive protected areas and a commitment to sustainable agriculture.

### What to Do
- Explore Lake Bled by bicycle
- Visit organic farms
- Hike in Triglav National Park

## Bhutan

### Why Visit
The only carbon-negative country in the world, Bhutan limits tourist numbers to preserve its culture and environment.

### What to Do
- Trek to Tiger's Nest monastery
- Experience traditional Bhutanese culture
- Observe unique wildlife

## New Zealand

### Why Visit
New Zealand combines stunning natural beauty with strong environmental protections and indigenous-led tourism experiences.

### What to Do
- Explore Fiordland National Park
- Learn about Maori conservation practices
- Visit organic vineyards

## The Azores

### Why Visit
This Portuguese archipelago has been certified as a sustainable tourism destination, with strict environmental regulations.

### What to Do
- Whale watching with responsible operators
- Explore volcanic landscapes
- Enjoy local, sustainable cuisine

## Tips for Eco-Friendly Travel

1. Choose direct flights when possible
2. Stay in certified eco-accommodations
3. Support local businesses and guides
4. Minimize plastic use
5. Respect wildlife and local customs

## Conclusion

Sustainable travel allows us to explore the world while ensuring these beautiful places remain for future generations. Choose your destinations wisely and travel with intention.
    `,
    author: 'James Wilson',
    date: '2024-12-02',
    readTime: '5 min read',
    category: 'Travel',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop',
    featured: false,
  },
  {
    id: 7,
    slug: 'sustainable-fashion-revolution',
    title: 'The Sustainable Fashion Revolution: How to Build an Eco-Conscious Wardrobe',
    excerpt: 'Fast fashion is one of the largest polluters. Learn how to curate a wardrobe that looks great while minimizing environmental impact through mindful choices.',
    content: `
## The Problem with Fast Fashion

The fashion industry is responsible for 10% of global carbon emissions and is the second-largest consumer of water. Fast fashion's model of cheap, disposable clothing creates enormous waste.

## Understanding Sustainable Fashion

### What Makes Fashion Sustainable?
- Ethical labor practices
- Environmentally friendly materials
- Durability and timeless design
- Transparent supply chains

## Building a Sustainable Wardrobe

### Quality Over Quantity
Invest in well-made pieces that will last for years. Calculate cost-per-wear rather than just the purchase price.

### Classic Styles
Choose timeless designs that won't go out of fashion. A well-cut blazer or quality jeans can be worn for decades.

### Natural Materials
Look for organic cotton, linen, hemp, and responsibly sourced wool. Avoid synthetic fabrics that shed microplastics.

## Shopping Sustainably

### Secondhand First
Thrift stores, consignment shops, and online resale platforms offer unique finds at lower prices and environmental cost.

### Research Brands
Look for certifications like B Corp, Fair Trade, and GOTS. Many brands now publish sustainability reports.

### Capsule Wardrobe Concept
Create a wardrobe of versatile pieces that mix and match well, reducing the need for many items.

## Caring for Your Clothes

### Washing
Wash less frequently, use cold water, and air dry when possible. This extends garment life and saves energy.

### Repairs
Learn basic mending skills or find a local tailor. A replaced button or mended seam can extend a garment's life significantly.

### Proper Storage
Store clothes properly to prevent damage. Use cedar blocks instead of mothballs.

## The Future of Fashion

Innovations like fabric recycling, bio-based materials, and rental services are making sustainable fashion more accessible. Support these innovations with your purchasing power.

## Conclusion

Building a sustainable wardrobe is a process, not an overnight change. Start by reassessing what you already own, shopping more mindfully, and taking better care of your clothes.
    `,
    author: 'Nina Patel',
    date: '2024-11-28',
    readTime: '7 min read',
    category: 'Lifestyle',
    image: 'https://images.unsplash.com/photo-1558171813-4c088753af8f?w=800&h=400&fit=crop',
    featured: false,
  },
  {
    id: 8,
    slug: 'ocean-conservation-matters',
    title: 'Why Ocean Conservation Matters More Than Ever',
    excerpt: 'Our oceans are facing unprecedented challenges. Discover the critical role they play in our ecosystem and what you can do to help protect marine life.',
    content: `
## The Ocean Crisis

Our oceans cover 71% of Earth's surface and contain 97% of our water. They regulate climate, produce half our oxygen, and support billions of people's livelihoods. Yet they face unprecedented threats.

## Current Challenges

### Plastic Pollution
8 million metric tons of plastic enter our oceans annually. By 2050, there could be more plastic than fish by weight.

### Climate Change
Oceans absorb 30% of CO2 emissions, causing acidification. Warming waters are bleaching coral reefs and shifting marine ecosystems.

### Overfishing
35% of fish stocks are overfished. Industrial fishing practices also cause significant bycatch and habitat destruction.

### Dead Zones
Nutrient runoff from agriculture creates oxygen-depleted areas where marine life cannot survive.

## Why It Matters

### Climate Regulation
Oceans absorb heat and CO2, moderating global temperatures. Healthy marine ecosystems are crucial for climate stability.

### Biodiversity
Oceans contain the majority of life on Earth, from microscopic plankton to the largest animals ever to exist.

### Economy
Over 3 billion people depend on marine resources for their livelihoods. The ocean economy is worth trillions of dollars.

### Food Security
Fish provide primary protein for over a billion people worldwide.

## Solutions and Hope

### Marine Protected Areas
Expanding protected areas allows ecosystems to recover. Some areas have seen remarkable rebounds when protected.

### Sustainable Fishing
Science-based catch limits and sustainable fishing practices can restore fish populations.

### Plastic Reduction
Single-use plastic bans and improved waste management are reducing plastic entering oceans.

### Blue Carbon
Protecting coastal ecosystems like mangroves and seagrass sequesters significant carbon.

## What You Can Do

1. Reduce single-use plastic
2. Choose sustainable seafood
3. Support ocean conservation organizations
4. Reduce carbon footprint
5. Participate in beach cleanups
6. Vote for ocean-friendly policies

## Conclusion

The ocean's health is inextricably linked to our own. By taking action now, we can ensure that future generations inherit vibrant, productive seas.
    `,
    author: 'Dr. Marcus Rivera',
    date: '2024-11-25',
    readTime: '8 min read',
    category: 'Sustainability',
    image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=800&h=400&fit=crop',
    featured: false,
  },
]

export const categories = ['All', 'Sustainability', 'Community', 'Business', 'Lifestyle', 'Energy', 'Travel']

export function getBlogBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find(post => post.slug === slug)
}

export function filterBlogsByCategory(category: string): BlogPost[] {
  if (category === 'All') return blogPosts
  return blogPosts.filter(post => post.category === category)
}

import { blogPostsDe, categoryEnToDe } from './blog-data-de'

export type BlogLang = 'en' | 'de'

export function getLocalizedPost(post: BlogPost, lang: BlogLang): BlogPost {
  if (lang !== 'de') return post
  const de = blogPostsDe[post.id]
  if (!de) return post
  return { ...post, ...de }
}

export function getLocalizedBlogBySlug(slug: string, lang: BlogLang): BlogPost | undefined {
  const p = getBlogBySlug(slug)
  return p ? getLocalizedPost(p, lang) : undefined
}

export function getLocalizedBlogPosts(lang: BlogLang): BlogPost[] {
  return blogPosts.map((p) => getLocalizedPost(p, lang))
}

export function getLocalizedCategories(lang: BlogLang): string[] {
  if (lang !== 'de') return categories
  return categories.map((c) => categoryEnToDe[c] ?? c)
}

/** Filter localized posts by a localized category label. */
export function filterLocalizedBlogs(posts: BlogPost[], category: string, lang: BlogLang): BlogPost[] {
  const allLabel = lang === 'de' ? (categoryEnToDe['All'] ?? 'All') : 'All'
  if (category === allLabel || category === 'All') return posts
  return posts.filter((post) => post.category === category)
}
