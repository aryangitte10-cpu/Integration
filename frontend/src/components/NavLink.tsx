'use client'

import Link from "next/link"
import { usePathname } from "next/navigation"
import { forwardRef } from "react"
import { cn } from "@/lib/utils"

interface NavLinkProps extends React.ComponentPropsWithoutRef<typeof Link> {
  className?: string
  activeClassName?: string
  children: React.ReactNode
  end?: boolean
}

const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(
  ({ className, activeClassName, href, end = false, children, ...props }, ref) => {
    const pathname = usePathname()
    const hrefString = typeof href === 'string' ? href : href.pathname || ''
    
    const isActive = end 
      ? pathname === hrefString
      : pathname.startsWith(hrefString)

    return (
      <Link
        ref={ref}
        href={href}
        className={cn(className, isActive && activeClassName)}
        {...props}
      >
        {children}
      </Link>
    )
  }
)

NavLink.displayName = "NavLink"

export { NavLink }