"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/config";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Category {
  id: number;
  name: string;
  slug: string;
  parent_id?: number;
  children?: Category[];
}

interface CategorySelectorProps {
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  showAll?: boolean; // Show all categories including children, or only leaf categories
}

// Build category tree
function buildCategoryTree(categories: Category[]): Category[] {
  const categoryMap = new Map<number, Category>();
  const rootCategories: Category[] = [];

  categories.forEach(cat => {
    categoryMap.set(cat.id, { ...cat, children: [] });
  });

  categories.forEach(cat => {
    const category = categoryMap.get(cat.id)!;
    if (cat.parent_id && categoryMap.has(cat.parent_id)) {
      const parent = categoryMap.get(cat.parent_id)!;
      if (!parent.children) {
        parent.children = [];
      }
      parent.children.push(category);
    } else {
      rootCategories.push(category);
    }
  });

  return rootCategories;
}

// Render category options recursively
function renderCategoryOptions(
  categories: Category[],
  level: number = 0,
  showAll: boolean = true
): JSX.Element[] {
  let options: JSX.Element[] = [];
  
  categories.forEach(cat => {
    const indent = level > 0 ? "— ".repeat(level) : "";
    const hasChildren = cat.children && cat.children.length > 0;
    
    // Only show leaf categories if showAll is false
    if (!showAll && hasChildren) {
      // Skip parent categories, only show children
      if (cat.children) {
        options = options.concat(renderCategoryOptions(cat.children, level, showAll));
      }
    } else {
      // Show all categories
      options.push(
        <SelectItem key={cat.id} value={String(cat.id)}>
          {indent}{cat.name}
        </SelectItem>
      );
      
      if (hasChildren) {
        options = options.concat(renderCategoryOptions(cat.children!, level + 1, showAll));
      }
    }
  });
  
  return options;
}

export default function CategorySelector({
  value,
  onValueChange,
  placeholder = "Chọn ngành nghề",
  showAll = true,
}: CategorySelectorProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const response: any = await apiRequest('/categories');
      if (response.success && response.data) {
        const cats = Array.isArray(response.data) 
          ? response.data 
          : response.data.categories || [];
        setCategories(cats);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Select disabled>
        <SelectTrigger>
          <SelectValue placeholder="Đang tải..." />
        </SelectTrigger>
      </Select>
    );
  }

  const categoryTree = buildCategoryTree(categories);
  const options = renderCategoryOptions(categoryTree, 0, showAll);

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className="max-h-[300px]">
        {options.length > 0 ? (
          options
        ) : (
          <SelectItem value="none" disabled>
            Không có ngành nghề nào
          </SelectItem>
        )}
      </SelectContent>
    </Select>
  );
}

