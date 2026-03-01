"use client";

import { useEffect, useState } from "react";
import { categoriesApi, Category } from "@/lib/api/categories";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Search, ChevronDown, ChevronRight, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface MultiCategorySelectorProps {
  value?: number[];
  onValueChange?: (value: number[]) => void;
  placeholder?: string;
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

// Category Tree Item Component
function CategoryTreeItem({
  category,
  selectedIds,
  onToggle,
  level = 0,
  searchTerm = "",
  expandedCategories,
  onToggleExpand,
}: {
  category: Category;
  selectedIds: number[];
  onToggle: (id: number) => void;
  level?: number;
  searchTerm?: string;
  expandedCategories: Set<number>;
  onToggleExpand: (id: number) => void;
}) {
  const hasChildren = category.children && category.children.length > 0;
  const isSelected = selectedIds.includes(category.id);
  const isExpanded = expandedCategories.has(category.id);
  const indent = level * 16;

  const matchesSearch = !searchTerm || 
    category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (category.description && category.description.toLowerCase().includes(searchTerm.toLowerCase()));

  const shouldShow = matchesSearch || (hasChildren && category.children?.some(child => 
    child.name.toLowerCase().includes(searchTerm.toLowerCase())
  ));

  if (!shouldShow) return null;

  return (
    <div>
      <div className={`flex items-center gap-2 py-1.5 px-2 rounded-md hover:bg-gray-50 transition-colors ${isSelected ? 'bg-blue-50' : ''}`}>
        <div style={{ marginLeft: `${indent}px` }} className="flex items-center gap-2 flex-1 min-w-0">
          {hasChildren ? (
            <button
              type="button"
              onClick={() => onToggleExpand(category.id)}
              className="h-5 w-5 p-0 hover:bg-gray-200 rounded flex items-center justify-center flex-shrink-0 transition-colors"
            >
              {isExpanded ? (
                <ChevronDown className="h-3.5 w-3.5 text-gray-600" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-gray-600" />
              )}
            </button>
          ) : (
            <div className="w-5" />
          )}
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Checkbox
              checked={isSelected}
              onCheckedChange={() => onToggle(category.id)}
              id={`category-${category.id}`}
              className="flex-shrink-0"
            />
            <label
              htmlFor={`category-${category.id}`}
              className="text-sm leading-tight cursor-pointer flex-1 min-w-0"
            >
              <span className={`font-medium ${isSelected ? 'text-blue-700' : 'text-gray-900'}`}>
                {category.name}
              </span>
              {category.description && (
                <span className="text-xs text-gray-500 ml-1.5 block truncate">
                  {category.description}
                </span>
              )}
            </label>
          </div>
        </div>
      </div>
      {hasChildren && isExpanded && (
        <div className="ml-4">
          {category.children?.map((child) => (
            <CategoryTreeItem
              key={child.id}
              category={child}
              selectedIds={selectedIds}
              onToggle={onToggle}
              level={level + 1}
              searchTerm={searchTerm}
              expandedCategories={expandedCategories}
              onToggleExpand={onToggleExpand}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function MultiCategorySelector({
  value = [],
  onValueChange,
  placeholder = "Chọn ngành nghề",
}: MultiCategorySelectorProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>(value);
  const [expandedCategories, setExpandedCategories] = useState<Set<number>>(new Set());

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    setSelectedIds(value);
  }, [value]);

  const loadCategories = async () => {
    try {
      setLoading(true);
      // Load all categories (both parent and children) using get_all parameter
      console.log('Loading categories with get_all=true...');
      const response = await categoriesApi.getCategories({
        include_job_count: false,
        get_all: true,  // Request all categories
      });
      console.log('Categories API response:', response);
      if (response.success && response.data) {
        const cats = response.data.categories || [];
        console.log('Loaded categories:', cats.length);
        setCategories(cats);
      } else {
        console.error('Failed to load categories:', response.message);
        // Try loading without get_all as fallback
        console.log('Trying fallback: loading all categories without get_all...');
        const fallbackResponse = await categoriesApi.getCategories({
          include_job_count: false,
        });
        console.log('Fallback response:', fallbackResponse);
        if (fallbackResponse.success && fallbackResponse.data) {
          setCategories(fallbackResponse.data.categories || []);
        }
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (categoryId: number) => {
    const newSelectedIds = selectedIds.includes(categoryId)
      ? selectedIds.filter(id => id !== categoryId)
      : [...selectedIds, categoryId];
    
    setSelectedIds(newSelectedIds);
    onValueChange?.(newSelectedIds);
  };

  const handleRemove = (categoryId: number) => {
    const newSelectedIds = selectedIds.filter(id => id !== categoryId);
    setSelectedIds(newSelectedIds);
    onValueChange?.(newSelectedIds);
  };

  const handleToggleExpand = (categoryId: number) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  const getCategoryName = (id: number): string => {
    const findCategory = (cats: Category[]): Category | null => {
      for (const cat of cats) {
        if (cat.id === id) return cat;
        if (cat.children) {
          const found = findCategory(cat.children);
          if (found) return found;
        }
      }
      return null;
    };
    const category = findCategory(categories);
    return category?.name || `Category ${id}`;
  };

  const categoryTree = buildCategoryTree(categories);

  return (
    <div className="space-y-3">
      {/* Search and Selected Count */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Tìm kiếm ngành nghề..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        {selectedIds.length > 0 && (
          <Badge variant="secondary" className="whitespace-nowrap">
            Đã chọn: {selectedIds.length}
          </Badge>
        )}
      </div>

      {/* Selected Categories - Compact */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap gap-2 p-2.5 bg-blue-50 rounded-lg border border-blue-200">
          {selectedIds.map((id) => (
            <Badge key={id} variant="secondary" className="flex items-center gap-1.5 bg-white hover:bg-gray-100">
              <span className="text-sm">{getCategoryName(id)}</span>
              <button
                type="button"
                onClick={() => handleRemove(id)}
                className="ml-0.5 hover:bg-red-100 rounded-full p-0.5 transition-colors"
              >
                <X className="h-3 w-3 text-red-600" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {/* Category Tree - Compact */}
      <div className="border rounded-lg bg-white">
        <div className="p-3 max-h-[350px] overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
              <span className="ml-2 text-sm text-gray-600">Đang tải...</span>
            </div>
          ) : categoryTree.length === 0 ? (
            <div className="text-center py-12 text-gray-500 text-sm">
              Không có ngành nghề nào
            </div>
          ) : (
            <div className="space-y-0.5">
              {categoryTree.map((category) => (
                <CategoryTreeItem
                  key={category.id}
                  category={category}
                  selectedIds={selectedIds}
                  onToggle={handleToggle}
                  level={0}
                  searchTerm={searchTerm}
                  expandedCategories={expandedCategories}
                  onToggleExpand={handleToggleExpand}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedIds.length === 0 && !loading && (
        <p className="text-xs text-gray-500 text-center">
          {placeholder} - Bạn có thể chọn nhiều ngành nghề
        </p>
      )}
    </div>
  );
}

