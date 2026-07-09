'use client'

import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Calendar, Clock, ArrowLeft, User, Tag, Share2, Twitter, Linkedin, Facebook, BookOpen, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { getLocalizedBlogBySlug, getLocalizedBlogPosts } from '@/lib/blog-data'
import { useLanguage } from '@/contexts/LanguageContext'

// Parse markdown-like content to proper HTML
function parseContent(content: string): string {
  let html = content.trim()
  
  // Convert headers
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>')
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>')
  
  // Convert bold text
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  
  // Convert lists
  html = html.replace(/^- (.+)$/gm, '<li>$1</li>')
  html = html.replace(/^(\d+)\. (.+)$/gm, '<li>$2</li>')
  
  // Wrap consecutive list items in ul/ol
  html = html.replace(/(<li>.*<\/li>\n?)+/g, (match) => {
    return `<ul class="blog-list">${match}</ul>`
  })
  
  // Convert paragraphs (lines that aren't already wrapped)
  const lines = html.split('\n')
  const processedLines = lines.map(line => {
    const trimmed = line.trim()
    if (!trimmed) return ''
    if (trimmed.startsWith('<h') || trimmed.startsWith('<ul') || trimmed.startsWith('<li') || trimmed.startsWith('<ol')) {
      return trimmed
    }
    if (trimmed.length > 0 && !trimmed.startsWith('<')) {
      return `<p>${trimmed}</p>`
    }
    return trimmed
  })
  
  return processedLines.filter(line => line).join('\n')
}

export default function BlogPostPage() {
  const { language, t } = useLanguage()
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string
  
  const post = getLocalizedBlogBySlug(slug, language)
  
  if (!post) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-display font-bold mb-4">{t('blog.notFoundTitle')}</h1>
          <p className="text-muted-foreground mb-6">{t('blog.notFoundDesc')}</p>
          <Button onClick={() => router.push('/blog')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t('blog.backToBlog')}
          </Button>
        </div>
      </div>
    )
  }

  // Get related posts (same category, excluding current)
  const relatedPosts = getLocalizedBlogPosts(language)
    .filter(p => p.category === post.category && p.id !== post.id)
    .slice(0, 3)

  const dateLocale = language === 'de' ? 'de-DE' : 'en-US'

  const parsedContent = parseContent(post.content)

  const shareUrl = typeof window !== 'undefined' ? window.location.href : ''
  
  const handleShare = (platform: string) => {
    const text = encodeURIComponent(post.title)
    const url = encodeURIComponent(shareUrl)
    
    const links: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`
    }
    
    window.open(links[platform], '_blank', 'width=600,height=400')
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb */}
      <div className="border-b bg-secondary/30">
        <div className="container max-w-screen-xl mx-auto px-4 md:px-8 py-4">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">{t('blog.crumbHome')}</Link>
            <ChevronRight className="w-4 h-4" />
            <Link href="/blog" className="hover:text-foreground transition-colors">{t('blog.crumbBlog')}</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-foreground font-medium truncate max-w-[200px]">{post.title}</span>
          </nav>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative py-16 md:py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        
        <div className="container max-w-screen-lg mx-auto px-4 md:px-8 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <Badge variant="outline" className="mb-6 px-4 py-1.5">
              <Tag className="w-3 h-3 mr-2" />
              {post.category}
            </Badge>
            
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold mb-6 max-w-4xl mx-auto leading-tight">
              {post.title}
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              {post.excerpt}
            </p>
            
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground font-semibold text-sm">
                  {post.author.split(' ').map(n => n[0]).join('')}
                </div>
                <span className="font-medium text-foreground">{post.author}</span>
              </div>
              <Separator orientation="vertical" className="h-6" />
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {new Date(post.date).toLocaleDateString(dateLocale, { 
                  month: 'long', 
                  day: 'numeric', 
                  year: 'numeric' 
                })}
              </span>
              <Separator orientation="vertical" className="h-6" />
              <span className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                {post.readTime}
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Image */}
      <section className="pb-12">
        <div className="container max-w-screen-lg mx-auto px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative aspect-[21/9] rounded-2xl overflow-hidden shadow-elegant"
          >
            <img
              src={post.image}
              alt={post.title}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/20 to-transparent" />
          </motion.div>
        </div>
      </section>

      {/* Article Content */}
      <section className="py-12 md:py-16">
        <div className="container max-w-screen-md mx-auto px-4 md:px-8">
          <div className="grid lg:grid-cols-[1fr_auto] gap-8">
            {/* Main Content */}
            <motion.article
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="prose prose-lg dark:prose-invert max-w-none
                prose-headings:font-display prose-headings:font-bold prose-headings:text-foreground
                prose-h2:text-2xl prose-h2:mt-12 prose-h2:mb-4 prose-h2:pb-2 prose-h2:border-b prose-h2:border-border
                prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
                prose-p:text-muted-foreground prose-p:leading-relaxed prose-p:mb-4
                prose-li:text-muted-foreground prose-li:my-1
                prose-ul:my-4 prose-ul:pl-4
                prose-strong:text-foreground prose-strong:font-semibold
                prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                [&_.blog-list]:list-disc [&_.blog-list]:pl-6 [&_.blog-list]:space-y-2"
              dangerouslySetInnerHTML={{ __html: parsedContent }}
            />
            
            {/* Sidebar - Share buttons */}
            <aside className="hidden lg:block">
              <div className="sticky top-24 flex flex-col gap-3">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{t('blog.share')}</span>
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="rounded-full"
                  onClick={() => handleShare('twitter')}
                >
                  <Twitter className="w-4 h-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="rounded-full"
                  onClick={() => handleShare('linkedin')}
                >
                  <Linkedin className="w-4 h-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="rounded-full"
                  onClick={() => handleShare('facebook')}
                >
                  <Facebook className="w-4 h-4" />
                </Button>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Mobile Share */}
      <section className="py-8 lg:hidden border-t">
        <div className="container max-w-screen-md mx-auto px-4 md:px-8">
          <div className="flex items-center justify-center gap-4">
            <span className="text-sm font-medium text-muted-foreground">{t('blog.shareThis')}</span>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="icon" 
                className="rounded-full"
                onClick={() => handleShare('twitter')}
              >
                <Twitter className="w-4 h-4" />
              </Button>
              <Button 
                variant="outline" 
                size="icon" 
                className="rounded-full"
                onClick={() => handleShare('linkedin')}
              >
                <Linkedin className="w-4 h-4" />
              </Button>
              <Button 
                variant="outline" 
                size="icon" 
                className="rounded-full"
                onClick={() => handleShare('facebook')}
              >
                <Facebook className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Author Card */}
      <section className="py-12">
        <div className="container max-w-screen-md mx-auto px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-secondary/50 to-secondary/30 border rounded-2xl p-8 flex flex-col sm:flex-row items-center gap-6"
          >
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-2xl font-display font-bold shadow-lg">
              {post.author.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="text-center sm:text-left flex-1">
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">{t('blog.writtenBy')}</span>
              <h3 className="text-xl font-display font-bold mt-1 mb-2">{post.author}</h3>
              <p className="text-muted-foreground text-sm">
                {t('blog.authorBio')}
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <section className="py-16 md:py-24 bg-secondary/20 border-t">
          <div className="container max-w-screen-xl mx-auto px-4 md:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="text-center mb-12">
                <Badge variant="outline" className="mb-4">{t('blog.relatedBadge')}</Badge>
                <h2 className="text-2xl md:text-3xl font-display font-bold">
                  {t('blog.continueReading')}
                </h2>
              </div>
              
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {relatedPosts.map((relatedPost, index) => (
                  <motion.article
                    key={relatedPost.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 * index }}
                    className="group"
                  >
                    <Link href={`/blog/${relatedPost.slug}`}>
                      <div className="bg-card rounded-2xl overflow-hidden border shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                        <div className="relative aspect-[16/10] overflow-hidden">
                          <img
                            src={relatedPost.image}
                            alt={relatedPost.title}
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <div className="p-6">
                          <Badge variant="secondary" className="mb-3">
                            {relatedPost.category}
                          </Badge>
                          <h3 className="text-lg font-display font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                            {relatedPost.title}
                          </h3>
                          <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                            <Clock className="w-3.5 h-3.5" />
                            {relatedPost.readTime}
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.article>
                ))}
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Back to Blog CTA */}
      <section className="py-12 border-t">
        <div className="container max-w-screen-xl mx-auto px-4 md:px-8 text-center">
          <Button variant="outline" size="lg" onClick={() => router.push('/blog')} className="group">
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            {t('blog.backToAll')}
          </Button>
        </div>
      </section>
    </div>
  )
}
