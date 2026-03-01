"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { adminApi } from "@/lib/api";
import { showToast } from "@/lib/toast";
import { Tag, Plus, Edit2, Trash2, Search, X, Save, ChevronRight, ChevronDown, Folder, FolderOpen, ArrowDown, ArrowUp, Copy } from "lucide-react";
import toast from "react-hot-toast";
import * as Icons from "lucide-react";
import IconPicker from "@/components/IconPicker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  parent_id?: number;
  is_active: boolean;
  sort_order: number;
  job_count?: number;
  children?: Category[];
}

interface Skill {
  id: number;
  name: string;
  category?: string;
  is_active: boolean;
}

// Helper function to build tree structure
function buildCategoryTree(categories: Category[]): Category[] {
  const categoryMap = new Map<number, Category>();
  const rootCategories: Category[] = [];

  // First pass: create map and initialize children arrays
  categories.forEach(cat => {
    categoryMap.set(cat.id, { ...cat, children: [] });
  });

  // Second pass: build tree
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

  // Sort by sort_order
  const sortCategories = (cats: Category[]) => {
    cats.sort((a, b) => a.sort_order - b.sort_order);
    cats.forEach(cat => {
      if (cat.children && cat.children.length > 0) {
        sortCategories(cat.children);
      }
    });
  };

  sortCategories(rootCategories);
  return rootCategories;
}

export default function AdminCategoriesPage() {
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [categoriesTree, setCategoriesTree] = useState<Category[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"categories" | "skills">("categories");
  const [search, setSearch] = useState("");
  const [categorySearch, setCategorySearch] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<Set<number>>(new Set());
  
  // Dialog states
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [skillDialogOpen, setSkillDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  
  // Delete confirmation dialogs
  const [deleteCategoryDialogOpen, setDeleteCategoryDialogOpen] = useState(false);
  const [deleteSkillDialogOpen, setDeleteSkillDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  const [skillToDelete, setSkillToDelete] = useState<Skill | null>(null);
  
  // Form states
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    description: "",
    icon: "",
    parent_id: undefined as number | undefined,
    is_active: true,
  });
  
  const [skillForm, setSkillForm] = useState({
    name: "",
    category: "",
    is_active: true,
  });

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (activeTab === "categories") {
        const response = await adminApi.getCategories();
        if (response.success && response.data) {
          const cats = response.data.categories || [];
          console.log('Loaded categories:', cats.length, 'total');
          console.log('Categories with parent_id:', cats.filter(c => c.parent_id).length);
          setAllCategories(cats);
          const tree = buildCategoryTree(cats);
          console.log('Built tree with root categories:', tree.length);
          setCategoriesTree(tree);
        } else {
          showToast.error(response.message || "Không thể tải danh sách ngành nghề");
        }
      } else {
        const response = await adminApi.getSkills({ category: categorySearch || undefined });
        if (response.success && response.data) {
          setSkills(response.data.skills || []);
        } else {
          showToast.error(response.message || "Không thể tải danh sách kỹ năng");
        }
      }
    } catch (error: any) {
      console.error('Error loading data:', error);
      showToast.error(error?.message || "Đã xảy ra lỗi khi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  }, [activeTab, categorySearch]);

  const toggleCategory = (categoryId: number) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId);
      } else {
        newSet.add(categoryId);
      }
      return newSet;
    });
  };

  const handleCreateCategory = async () => {
    const loadingToast = showToast.loading(
      editingCategory ? "Đang cập nhật ngành nghề..." : "Đang tạo ngành nghề..."
    );
    
    try {
      if (editingCategory) {
        const response = await adminApi.updateCategory(editingCategory.id, categoryForm);
        if (response.success) {
          toast.dismiss(loadingToast);
          showToast.success("Cập nhật ngành nghề thành công");
          setCategoryDialogOpen(false);
          setEditingCategory(null);
          resetCategoryForm();
          // Force reload data to ensure children are loaded correctly
          await loadData();
        } else {
          toast.dismiss(loadingToast);
          showToast.error(response.message || "Không thể cập nhật ngành nghề");
        }
      } else {
        const response = await adminApi.createCategory(categoryForm);
        if (response.success) {
          toast.dismiss(loadingToast);
          showToast.success("Tạo ngành nghề thành công");
          setCategoryDialogOpen(false);
          resetCategoryForm();
          loadData();
        } else {
          toast.dismiss(loadingToast);
          showToast.error(response.message || "Không thể tạo ngành nghề");
        }
      }
    } catch (error: any) {
      toast.dismiss(loadingToast);
      showToast.error(error?.message || "Đã xảy ra lỗi khi lưu ngành nghề");
    }
  };

  const handleDeleteCategoryClick = (category: Category) => {
    setCategoryToDelete(category);
    setDeleteCategoryDialogOpen(true);
  };

  const handleDeleteCategoryConfirm = async () => {
    if (!categoryToDelete) return;
    
    setDeleteCategoryDialogOpen(false);
    const loadingToast = showToast.loading("Đang xóa ngành nghề...");
    try {
      const response = await adminApi.deleteCategory(categoryToDelete.id);
      if (response.success) {
        toast.dismiss(loadingToast);
        showToast.success("Xóa ngành nghề thành công");
        setCategoryToDelete(null);
        loadData();
      } else {
        toast.dismiss(loadingToast);
        showToast.error(response.message || "Không thể xóa ngành nghề");
      }
    } catch (error: any) {
      toast.dismiss(loadingToast);
      showToast.error(error?.message || "Đã xảy ra lỗi khi xóa ngành nghề");
    }
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setCategoryForm({
      name: category.name,
      description: category.description || "",
      icon: category.icon || "",
      parent_id: category.parent_id,
      is_active: category.is_active,
    });
    setCategoryDialogOpen(true);
  };

  const handleCreateChildCategory = (parentCategory: Category) => {
    setEditingCategory(null);
    setCategoryForm({
      name: "",
      description: "",
      icon: "",
      parent_id: parentCategory.id,
      is_active: true,
    });
    setCategoryDialogOpen(true);
  };

  const handleCreateSkill = async () => {
    const loadingToast = showToast.loading(
      editingSkill ? "Đang cập nhật kỹ năng..." : "Đang tạo kỹ năng..."
    );
    
    try {
      if (editingSkill) {
        const response = await adminApi.updateSkill(editingSkill.id, skillForm);
        if (response.success) {
          toast.dismiss(loadingToast);
          showToast.success("Cập nhật kỹ năng thành công");
          setSkillDialogOpen(false);
          resetSkillForm();
          loadData();
        } else {
          toast.dismiss(loadingToast);
          showToast.error(response.message || "Không thể cập nhật kỹ năng");
        }
      } else {
        const response = await adminApi.createSkill(skillForm);
        if (response.success) {
          toast.dismiss(loadingToast);
          showToast.success("Tạo kỹ năng thành công");
          setSkillDialogOpen(false);
          resetSkillForm();
          loadData();
        } else {
          toast.dismiss(loadingToast);
          showToast.error(response.message || "Không thể tạo kỹ năng");
        }
      }
    } catch (error: any) {
      toast.dismiss(loadingToast);
      showToast.error(error?.message || "Đã xảy ra lỗi khi lưu kỹ năng");
    }
  };

  const handleDeleteSkillClick = (skill: Skill) => {
    setSkillToDelete(skill);
    setDeleteSkillDialogOpen(true);
  };

  const handleDeleteSkillConfirm = async () => {
    if (!skillToDelete) return;
    
    setDeleteSkillDialogOpen(false);
    const loadingToast = showToast.loading("Đang xóa kỹ năng...");
    try {
      const response = await adminApi.deleteSkill(skillToDelete.id);
      if (response.success) {
        toast.dismiss(loadingToast);
        showToast.success("Xóa kỹ năng thành công");
        setSkillToDelete(null);
        loadData();
      } else {
        toast.dismiss(loadingToast);
        showToast.error(response.message || "Không thể xóa kỹ năng");
      }
    } catch (error: any) {
      toast.dismiss(loadingToast);
      showToast.error(error?.message || "Đã xảy ra lỗi khi xóa kỹ năng");
    }
  };

  const handleEditSkill = (skill: Skill) => {
    setEditingSkill(skill);
    setSkillForm({
      name: skill.name,
      category: skill.category || "",
      is_active: skill.is_active,
    });
    setSkillDialogOpen(true);
  };

  const resetCategoryForm = () => {
    setCategoryForm({
      name: "",
      description: "",
      icon: "",
      parent_id: undefined,
      is_active: true,
    });
    setEditingCategory(null);
  };

  const resetSkillForm = () => {
    setSkillForm({
      name: "",
      category: "",
      is_active: true,
    });
    setEditingSkill(null);
  };

  // Filter categories recursively - memoized for performance
  const filterCategories = useCallback((cats: Category[], searchTerm: string): Category[] => {
    if (!searchTerm) return cats;
    
    return cats.filter(cat => {
      const matches = cat.name.toLowerCase().includes(searchTerm.toLowerCase());
      const children = cat.children ? filterCategories(cat.children, searchTerm) : [];
      return matches || children.length > 0;
    }).map(cat => ({
      ...cat,
      children: cat.children ? filterCategories(cat.children, searchTerm) : undefined
    }));
  }, []);

  const filteredCategoriesTree = useMemo(() => 
    filterCategories(categoriesTree, search), 
    [categoriesTree, search, filterCategories]
  );

  const filteredSkills = useMemo(() => 
    skills.filter(skill =>
      skill.name.toLowerCase().includes(search.toLowerCase())
    ),
    [skills, search]
  );

  // Render category tree recursively
  const renderCategoryTree = (categories: Category[], level: number = 0) => {
    return categories.map((category) => {
      const hasChildren = category.children && category.children.length > 0;
      const isExpanded = expandedCategories.has(category.id);
      
      return (
        <div key={category.id}>
          <div
            className={`flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 ${
              level > 0 ? 'ml-6' : ''
            }`}
          >
            <div className="flex items-center gap-3 flex-1">
              {hasChildren ? (
                <button
                  onClick={() => toggleCategory(category.id)}
                  className="p-1 hover:bg-gray-200 rounded"
                >
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4 text-gray-600" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-gray-600" />
                  )}
                </button>
              ) : (
                <div className="w-6" />
              )}
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                {(() => {
                  if (category.icon) {
                    try {
                      const IconComponent = (Icons as any)[category.icon];
                      if (IconComponent) {
                        const Icon = IconComponent;
                        return <Icon className="h-4 w-4 text-blue-600" />;
                      }
                    } catch (e) {
                      // Icon not found
                    }
                  }
                  return isExpanded ? (
                    <FolderOpen className="h-4 w-4 text-blue-600" />
                  ) : (
                    <Folder className="h-4 w-4 text-blue-600" />
                  );
                })()}
              </div>
              <div className="flex-1">
                <div className="font-medium text-gray-900">{category.name}</div>
                {category.description && (
                  <div className="text-sm text-gray-500">{category.description}</div>
                )}
                <div className="flex gap-2 mt-1">
                  {category.job_count !== undefined && (
                    <Badge variant="outline" className="text-xs">
                      {category.job_count} việc làm
                    </Badge>
                  )}
                  {category.parent_id && (
                    <Badge variant="secondary" className="text-xs">
                      Danh mục con
                    </Badge>
                  )}
                  {!category.is_active && (
                    <Badge className="bg-red-100 text-red-700 text-xs">Inactive</Badge>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleCreateChildCategory(category)}
                title="Tạo ngành nghề con"
                className="text-blue-600 hover:text-blue-700"
              >
                <Plus className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleEditCategory(category)}
                title="Sửa"
              >
                <Edit2 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDeleteCategoryClick(category)}
                title="Xóa"
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
          {hasChildren && isExpanded && (
            <div className="mt-1">
              {renderCategoryTree(category.children!, level + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  // Get all categories for select (flat list) - memoized
  const getAllCategoriesFlat = useCallback((cats: Category[]): Category[] => {
    let result: Category[] = [];
    cats.forEach(cat => {
      result.push(cat);
      if (cat.children && cat.children.length > 0) {
        result = result.concat(getAllCategoriesFlat(cat.children));
      }
    });
    return result;
  }, []);

  const allCategoriesFlat = useMemo(() => 
    getAllCategoriesFlat(categoriesTree),
    [categoriesTree, getAllCategoriesFlat]
  );

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Quản lý Ngành nghề & Kỹ năng</h1>
        <p className="text-gray-600">Quản lý danh mục ngành nghề và kỹ năng trong hệ thống</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <Button
          variant={activeTab === "categories" ? "default" : "outline"}
          onClick={() => setActiveTab("categories")}
        >
          <Tag className="h-4 w-4 mr-2" />
          Ngành nghề
        </Button>
        <Button
          variant={activeTab === "skills" ? "default" : "outline"}
          onClick={() => setActiveTab("skills")}
        >
          Kỹ năng
        </Button>
      </div>

      {/* Categories Tab */}
      {activeTab === "categories" && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Ngành nghề ({allCategories.length})</CardTitle>
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Tìm kiếm ngành nghề..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
                <Dialog open={categoryDialogOpen} onOpenChange={(open) => {
                  setCategoryDialogOpen(open);
                  if (!open) resetCategoryForm();
                }}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Thêm ngành nghề
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>
                        {editingCategory ? "Sửa ngành nghề" : "Thêm ngành nghề mới"}
                      </DialogTitle>
                      <DialogDescription>
                        {editingCategory 
                          ? "Cập nhật thông tin ngành nghề"
                          : "Tạo ngành nghề mới. Có thể tạo ngành nghề con bằng cách chọn ngành nghề cha."}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div>
                        <Label>
                          Tên ngành nghề <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          value={categoryForm.name}
                          onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                          placeholder="Ví dụ: Công nghệ thông tin, Frontend Developer, ..."
                        />
                      </div>
                      <div>
                        <Label>Mô tả</Label>
                        <Textarea
                          value={categoryForm.description}
                          onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                          placeholder="Mô tả về ngành nghề..."
                          rows={3}
                        />
                      </div>
                      <div>
                        <Label>Icon</Label>
                        <IconPicker
                          value={categoryForm.icon}
                          onChange={(iconName) => setCategoryForm({ ...categoryForm, icon: iconName })}
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Chọn icon để hiển thị cho ngành nghề này
                        </p>
                      </div>
                      <div>
                        <Label>Ngành nghề cha (tùy chọn)</Label>
                        <Select
                          value={categoryForm.parent_id ? String(categoryForm.parent_id) : "none"}
                          onValueChange={(value) => setCategoryForm({ 
                            ...categoryForm, 
                            parent_id: value === "none" ? undefined : parseInt(value)
                          })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn ngành nghề cha (để tạo ngành nghề con)" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">Không có (Ngành nghề chính)</SelectItem>
                            {allCategoriesFlat
                              .filter(cat => !editingCategory || cat.id !== editingCategory.id)
                              .map((cat) => {
                                const getCategoryPath = (category: Category, allCats: Category[]): string => {
                                  if (!category.parent_id) return category.name;
                                  const parent = allCats.find(c => c.id === category.parent_id);
                                  if (!parent) return category.name;
                                  return `${getCategoryPath(parent, allCats)} > ${category.name}`;
                                };
                                const path = getCategoryPath(cat, allCategories);
                                return (
                                  <SelectItem key={cat.id} value={String(cat.id)}>
                                    {path}
                                  </SelectItem>
                                );
                              })}
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-gray-500 mt-1">
                          Chọn ngành nghề cha để tạo ngành nghề con. Ví dụ: IT → Frontend Developer
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="is_active"
                          checked={categoryForm.is_active}
                          onCheckedChange={(checked) =>
                            setCategoryForm({ ...categoryForm, is_active: checked as boolean })
                          }
                        />
                        <Label htmlFor="is_active" className="cursor-pointer">
                          Kích hoạt ngành nghề này
                        </Label>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => {
                        setCategoryDialogOpen(false);
                        resetCategoryForm();
                      }}>
                        Hủy
                      </Button>
                      <Button onClick={handleCreateCategory}>
                        <Save className="h-4 w-4 mr-2" />
                        {editingCategory ? "Cập nhật" : "Tạo mới"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
              </div>
            ) : filteredCategoriesTree.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                {search ? "Không tìm thấy ngành nghề nào" : "Chưa có ngành nghề nào. Hãy thêm ngành nghề đầu tiên!"}
              </div>
            ) : (
              <div className="space-y-2">
                {renderCategoryTree(filteredCategoriesTree)}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Skills Tab */}
      {activeTab === "skills" && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Kỹ năng ({skills.length})</CardTitle>
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Tìm kiếm kỹ năng..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
                <Dialog open={skillDialogOpen} onOpenChange={(open) => {
                  setSkillDialogOpen(open);
                  if (!open) resetSkillForm();
                }}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Thêm kỹ năng
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>
                        {editingSkill ? "Sửa kỹ năng" : "Thêm kỹ năng mới"}
                      </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div>
                        <Label>Tên kỹ năng <span className="text-red-500">*</span></Label>
                        <Input
                          value={skillForm.name}
                          onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                          placeholder="Ví dụ: React, Python, Communication, ..."
                        />
                      </div>
                      <div>
                        <Label>Loại kỹ năng</Label>
                        <Input
                          value={skillForm.category}
                          onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                          placeholder="Ví dụ: technical, soft, language"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => {
                        setSkillDialogOpen(false);
                        resetSkillForm();
                      }}>
                        Hủy
                      </Button>
                      <Button onClick={handleCreateSkill}>
                        <Save className="h-4 w-4 mr-2" />
                        Lưu
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
              </div>
            ) : filteredSkills.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                Không có kỹ năng nào
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredSkills.map((skill) => (
                  <div
                    key={skill.id}
                    className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{skill.name}</div>
                      {skill.category && (
                        <div className="text-sm text-gray-500">{skill.category}</div>
                      )}
                      {!skill.is_active && (
                        <Badge className="bg-red-100 text-red-700 text-xs mt-1">Inactive</Badge>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditSkill(skill)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteSkillClick(skill)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Delete Category Confirmation Dialog */}
      <AlertDialog open={deleteCategoryDialogOpen} onOpenChange={setDeleteCategoryDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa ngành nghề</AlertDialogTitle>
            <AlertDialogDescription>
              {categoryToDelete && (
                <>
                  Bạn có chắc chắn muốn xóa ngành nghề <strong>"{categoryToDelete.name}"</strong>?
                  {categoryToDelete.children && categoryToDelete.children.length > 0 && (
                    <span className="block mt-2 text-red-600">
                      ⚠️ Cảnh báo: Tất cả {categoryToDelete.children.length} ngành nghề con cũng sẽ bị xóa!
                    </span>
                  )}
                  <span className="block mt-2">Hành động này không thể hoàn tác.</span>
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setCategoryToDelete(null)}>
              Hủy
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteCategoryConfirm}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
            >
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Skill Confirmation Dialog */}
      <AlertDialog open={deleteSkillDialogOpen} onOpenChange={setDeleteSkillDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa kỹ năng</AlertDialogTitle>
            <AlertDialogDescription>
              {skillToDelete && (
                <>
                  Bạn có chắc chắn muốn xóa kỹ năng <strong>"{skillToDelete.name}"</strong>?
                  <span className="block mt-2">Hành động này không thể hoàn tác.</span>
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSkillToDelete(null)}>
              Hủy
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteSkillConfirm}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
            >
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
