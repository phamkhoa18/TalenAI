"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { motion } from "framer-motion";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export default function Breadcrumb({ items, className = "" }: BreadcrumbProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center space-x-2 text-sm ${className}`}
    >
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
      >
        <Link
          href="/"
          className="flex items-center text-gray-500 hover:text-blue-600 transition-colors"
        >
          <Home className="h-4 w-4" />
        </Link>
      </motion.div>

      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <div key={index} className="flex items-center space-x-2">
            <ChevronRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
            <motion.div
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: index * 0.05 }}
            >
              {isLast ? (
                <span className="text-gray-900 font-medium truncate max-w-[200px] md:max-w-none">
                  {item.label}
                </span>
              ) : item.href ? (
                <Link
                  href={item.href}
                  className="text-gray-600 hover:text-blue-600 transition-colors truncate max-w-[200px] md:max-w-none"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-gray-600 truncate max-w-[200px] md:max-w-none">
                  {item.label}
                </span>
              )}
            </motion.div>
          </div>
        );
      })}
    </nav>
  );
}
