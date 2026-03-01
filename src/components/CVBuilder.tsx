"use client";

import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { cvApi } from "@/lib/api/cv";
import { useToast } from "@/components/providers/ToastProvider";
import {
  Save,
  Download,
  Eye,
  EyeOff,
  Plus,
  GripVertical,
  Trash2,
  Edit2,
  Layout,
  Columns,
  Columns2,
  Columns3,
  Columns4,
  Palette,
  Type,
  User,
  Briefcase,
  GraduationCap,
  Award,
  Languages,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Globe,
  X,
  Check,
  Settings,
  Maximize2,
  Minimize2,
  Grid3x3,
  Sparkles,
  Lightbulb,
  Move,
  Copy,
  RotateCcw,
  RotateCw,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Underline,
  Image,
  Layers,
  Sliders,
  FileText,
  Code,
  Zap,
  Wand2,
  CopyCheck,
  PanelLeft,
  PanelRight,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  useDroppable,
  useDraggable,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ColorPicker } from "@/components/ui/color-picker";
import { motion, AnimatePresence } from "framer-motion";

// CV Section Types
type SectionType = 
  | "header"
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "languages"
  | "certifications"
  | "projects"
  | "references";

type LayoutType = "one-column" | "two-column" | "grid";

interface SectionStyle {
  // Background Colors
  backgroundColor?: string;
  backgroundGradient?: string; // linear-gradient format
  backgroundImage?: string;
  
  // Text Colors
  textColor?: string;
  titleColor?: string;
  subtitleColor?: string;
  linkColor?: string;
  accentColor?: string;
  
  // Border Colors
  borderColor?: string;
  borderTopColor?: string;
  borderBottomColor?: string;
  borderLeftColor?: string;
  borderRightColor?: string;
  borderWidth?: number;
  borderStyle?: "solid" | "dashed" | "dotted" | "none" | "double";
  borderRadius?: number;
  borderTopLeftRadius?: number;
  borderTopRightRadius?: number;
  borderBottomLeftRadius?: number;
  borderBottomRightRadius?: number;
  
  // Spacing
  padding?: number;
  paddingTop?: number;
  paddingBottom?: number;
  paddingLeft?: number;
  paddingRight?: number;
  margin?: number;
  marginTop?: number;
  marginBottom?: number;
  marginLeft?: number;
  marginRight?: number;
  
  // Typography
  fontFamily?: string;
  fontSize?: string;
  titleFontSize?: string;
  subtitleFontSize?: string;
  fontWeight?: string;
  titleFontWeight?: string;
  textAlign?: "left" | "center" | "right" | "justify";
  lineHeight?: number;
  letterSpacing?: number;
  
  // Effects
  boxShadow?: string;
  opacity?: number;
  transform?: string;
  transition?: string;
  
  // Custom
  customCSS?: string;
}

interface CVSection {
  id: string;
  type: SectionType;
  title: string;
  data: any;
  visible: boolean;
  gridPosition?: { row: number; col: number; span?: number };
  style?: SectionStyle;
}

interface GridRow {
  id: string;
  columns: number;
  cells: GridCell[];
}

interface GridCell {
  id: string;
  sectionId: string | null;
  span: number;
  style?: {
    backgroundColor?: string;
    backgroundGradient?: string;
    borderColor?: string;
    borderWidth?: number;
    borderStyle?: "solid" | "dashed" | "dotted" | "none";
    borderRadius?: number;
    padding?: number;
    paddingTop?: number;
    paddingBottom?: number;
    paddingLeft?: number;
    paddingRight?: number;
    gap?: number;
    alignItems?: "start" | "center" | "end" | "stretch";
    justifyContent?: "start" | "center" | "end" | "space-between" | "space-around";
    boxShadow?: string;
    opacity?: number;
  };
}

interface CVTemplate {
  id: string;
  name: string;
  preview: string;
  color: string;
}

interface LayoutSuggestion {
  id: string;
  name: string;
  description: string;
  preview: string;
  rows: GridRow[];
}

const templates: CVTemplate[] = [
  { id: "modern", name: "Hiện đại", preview: "Modern", color: "bg-gradient-to-br from-blue-500 to-blue-600" },
  { id: "classic", name: "Cổ điển", preview: "Classic", color: "bg-gradient-to-br from-gray-700 to-gray-800" },
  { id: "creative", name: "Sáng tạo", preview: "Creative", color: "bg-gradient-to-br from-purple-500 to-pink-500" },
  { id: "minimal", name: "Tối giản", preview: "Minimal", color: "bg-gradient-to-br from-green-500 to-emerald-600" },
  { id: "professional", name: "Chuyên nghiệp", preview: "Pro", color: "bg-gradient-to-br from-indigo-600 to-indigo-700" },
  { id: "elegant", name: "Thanh lịch", preview: "Elegant", color: "bg-gradient-to-br from-rose-500 to-rose-600" },
  { id: "bold", name: "Nổi bật", preview: "Bold", color: "bg-gradient-to-br from-orange-500 to-red-500" },
  { id: "tech", name: "Công nghệ", preview: "Tech", color: "bg-gradient-to-br from-cyan-500 to-blue-500" },
];

const layoutSuggestions: LayoutSuggestion[] = [
  {
    id: "classic-1col",
    name: "1 Cột truyền thống",
    description: "Layout đơn giản, dễ đọc",
    preview: "1 cột",
    rows: [
      {
        id: "r1",
        columns: 1,
        cells: [{ id: "c1", sectionId: null, span: 1 }],
      },
    ],
  },
  {
    id: "modern-2col",
    name: "2 Cột hiện đại",
    description: "Kinh nghiệm bên trái, kỹ năng bên phải",
    preview: "2 cột",
    rows: [
      {
        id: "r1",
        columns: 2,
        cells: [
          { id: "c1", sectionId: null, span: 1 },
          { id: "c2", sectionId: null, span: 1 },
        ],
      },
    ],
  },
  {
    id: "asymmetric",
    name: "Bất đối xứng",
    description: "Cột trái rộng, cột phải hẹp",
    preview: "2/3-1/3",
    rows: [
      {
        id: "r1",
        columns: 3,
        cells: [
          { id: "c1", sectionId: null, span: 2 },
          { id: "c2", sectionId: null, span: 1 },
        ],
      },
    ],
  },
  {
    id: "complex-3col",
    name: "3 Cột phức tạp",
    description: "Nhiều cột cho CV chi tiết",
    preview: "3 cột",
    rows: [
      {
        id: "r1",
        columns: 3,
        cells: [
          { id: "c1", sectionId: null, span: 1 },
          { id: "c2", sectionId: null, span: 1 },
          { id: "c3", sectionId: null, span: 1 },
        ],
      },
    ],
  },
  {
    id: "mixed",
    name: "Hỗn hợp",
    description: "Kết hợp 1 cột và 2 cột",
    preview: "Hỗn hợp",
    rows: [
      {
        id: "r1",
        columns: 1,
        cells: [{ id: "c1", sectionId: null, span: 1 }],
      },
      {
        id: "r2",
        columns: 2,
        cells: [
          { id: "c2", sectionId: null, span: 1 },
          { id: "c3", sectionId: null, span: 1 },
        ],
      },
    ],
  },
];

const availableSections: { type: SectionType; label: string; icon: any }[] = [
  { type: "header", label: "Thông tin cá nhân", icon: User },
  { type: "summary", label: "Tóm tắt", icon: Type },
  { type: "experience", label: "Kinh nghiệm", icon: Briefcase },
  { type: "education", label: "Học vấn", icon: GraduationCap },
  { type: "skills", label: "Kỹ năng", icon: Award },
  { type: "languages", label: "Ngôn ngữ", icon: Languages },
  { type: "certifications", label: "Chứng chỉ", icon: Award },
  { type: "projects", label: "Dự án", icon: Briefcase },
  { type: "references", label: "Người tham chiếu", icon: User },
];

// Draggable Section Component
function DraggableSection({
  section,
  onDelete,
  onToggleVisibility,
}: {
  section: CVSection;
  onDelete: () => void;
  onToggleVisibility: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `section-${section.id}`,
    data: { section },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  };

  const Icon = availableSections.find((s) => s.type === section.type)?.icon || User;

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      <Card className="border border-gray-200 bg-white hover:shadow-md transition-all rounded-lg">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"
            >
              <GripVertical className="h-5 w-5" />
            </div>
            <div className="flex-1 flex items-center gap-3">
              <Icon className="h-5 w-5 text-gray-600" />
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{section.title}</h3>
                <p className="text-xs text-gray-500">{section.type}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={onToggleVisibility}
              >
                {section.visible ? (
                  <Eye className="h-4 w-4 text-gray-600" />
                ) : (
                  <EyeOff className="h-4 w-4 text-gray-400" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={onDelete}
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Droppable Grid Cell
function GridCellComponent({
  cell,
  rowId,
  section,
  onRemove,
  onAddSection,
  primaryColor,
  editingField,
  onEditField,
  onUpdateField,
  onCancelEdit,
  addItemToSection,
  availableSectionsForCell,
  onSelectSection,
  onDuplicateSection,
  onUpdateCellStyle,
  onUpdateCellSpan,
}: {
  cell: GridCell;
  rowId: string;
  section: CVSection | null;
  onRemove: () => void;
  onAddSection: (sectionId: string) => void;
  primaryColor: string;
  editingField: { sectionId: string; field: string; index?: number } | null;
  onEditField: (sectionId: string, field: string, index?: number) => void;
  onUpdateField: (sectionId: string, field: string, value: any, index?: number) => void;
  onCancelEdit: () => void;
  addItemToSection: (sectionId: string, defaultItem: any) => void;
  availableSectionsForCell: CVSection[];
  onSelectSection?: (sectionId: string) => void;
  onDuplicateSection?: (sectionId: string) => void;
  onUpdateCellStyle?: (cellId: string, style: Partial<GridCell["style"]>) => void;
  onUpdateCellSpan?: (cellId: string, span: number) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `cell-${cell.id}`,
    data: { cell, rowId },
  });

  const sectionData = section ? availableSections.find((s) => s.type === section.type) : null;
  const Icon = sectionData?.icon || Plus;

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[300px] border-2 border-dashed rounded-lg p-4 transition-all relative ${
        isOver
          ? "border-blue-500 bg-blue-50 scale-[1.02]"
          : section
          ? "border-gray-300"
          : "border-gray-200 bg-gray-50 hover:border-gray-300 hover:bg-gray-100"
      }`}
      style={{
        gridColumn: `span ${cell.span}`,
        // Cell Background
        ...(cell.style?.backgroundGradient 
          ? { background: cell.style.backgroundGradient }
          : cell.style?.backgroundColor && { backgroundColor: cell.style.backgroundColor }),
        // Cell Border
        ...(cell.style?.borderColor && cell.style.borderStyle !== "none" && {
          borderColor: cell.style.borderColor,
          borderWidth: `${cell.style.borderWidth || 2}px`,
          borderStyle: cell.style.borderStyle,
        }),
        ...(cell.style?.borderRadius && { borderRadius: `${cell.style.borderRadius}px` }),
        // Cell Padding
        ...(cell.style?.padding && { padding: `${cell.style.padding}px` }),
        ...(cell.style?.paddingTop && { paddingTop: `${cell.style.paddingTop}px` }),
        ...(cell.style?.paddingBottom && { paddingBottom: `${cell.style.paddingBottom}px` }),
        ...(cell.style?.paddingLeft && { paddingLeft: `${cell.style.paddingLeft}px` }),
        ...(cell.style?.paddingRight && { paddingRight: `${cell.style.paddingRight}px` }),
        // Cell Effects
        ...(cell.style?.boxShadow && { boxShadow: cell.style.boxShadow }),
        ...(cell.style?.opacity !== undefined && { opacity: cell.style.opacity }),
      }}
    >
      {section ? (
        <div className="h-full flex flex-col group/cell">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <Icon className="h-4 w-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-900">{section.title}</span>
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover/cell:opacity-100 transition-opacity">
              {onSelectSection && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 hover:bg-blue-50"
                  onClick={() => onSelectSection(section.id)}
                  title="Tùy biến section"
                >
                  <Sliders className="h-3 w-3 text-blue-600" />
                </Button>
              )}
              {onUpdateCellStyle && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 hover:bg-purple-50"
                  onClick={() => {
                    // Open cell style editor
                    const cellStyle = cell.style || {};
                    const newBg = prompt("Màu nền cell (hex):", cellStyle.backgroundColor || "");
                    if (newBg) {
                      onUpdateCellStyle(cell.id, { backgroundColor: newBg });
                    }
                  }}
                  title="Tùy biến cell"
                >
                  <Palette className="h-3 w-3 text-purple-600" />
                </Button>
              )}
              {onDuplicateSection && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 hover:bg-green-50"
                  onClick={() => onDuplicateSection(section.id)}
                  title="Nhân đôi"
                >
                  <Copy className="h-3 w-3 text-green-600" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 hover:bg-red-50 hover:text-red-500"
                onClick={onRemove}
                title="Xóa section"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>
          <div className="flex-1 overflow-auto text-sm">
            <SectionPreviewCompact
              section={section}
              editingField={editingField}
              onEditField={onEditField}
              onUpdateField={onUpdateField}
              onCancelEdit={onCancelEdit}
              addItemToSection={addItemToSection}
              primaryColor={primaryColor}
            />
          </div>
        </div>
      ) : (
        <div className="h-full flex flex-col items-center justify-center text-gray-400 min-h-[200px]">
          {isOver ? (
            <>
              <div className="p-4 rounded-lg bg-blue-100 mb-3 animate-pulse">
                <Plus className="h-8 w-8 text-blue-600" />
              </div>
              <p className="text-sm text-center font-medium mb-1 text-blue-600">Thả section vào đây</p>
            </>
          ) : (
            <>
              <div className="p-4 rounded-lg bg-gray-100 mb-3">
                <Plus className="h-8 w-8" />
              </div>
              <p className="text-sm text-center font-medium mb-2">Kéo section vào đây</p>
              <p className="text-xs text-center text-gray-400 mb-3">hoặc</p>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Chọn section
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="center" className="w-48">
                  {availableSectionsForCell.length > 0 ? (
                    availableSectionsForCell.map((s) => {
                      const SectionIcon = availableSections.find((as) => as.type === s.type)?.icon || User;
                      return (
                        <DropdownMenuItem
                          key={s.id}
                          onClick={() => onAddSection(s.id)}
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <SectionIcon className="h-4 w-4" />
                          <span>{s.title}</span>
                        </DropdownMenuItem>
                      );
                    })
                  ) : (
                    <DropdownMenuItem disabled className="text-gray-400">
                      Không còn section nào
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// Compact Section Preview for Grid Cells
function SectionPreviewCompact({
  section,
  editingField,
  onEditField,
  onUpdateField,
  onCancelEdit,
  addItemToSection,
  primaryColor,
}: any) {
  const isEditing = (field: string, index?: number) => {
    return editingField?.sectionId === section.id && 
           editingField?.field === field && 
           editingField?.index === index;
  };

  const EditableText = ({ 
    field, 
    value, 
    placeholder, 
    className = "",
    index,
    multiline = false 
  }: { 
    field: string; 
    value: string; 
    placeholder: string;
    className?: string;
    index?: number;
    multiline?: boolean;
  }) => {
    const [localValue, setLocalValue] = useState(value || "");
    const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

    useEffect(() => {
      if (isEditing(field, index) && inputRef.current) {
        inputRef.current.focus();
        if (inputRef.current instanceof HTMLInputElement) {
          inputRef.current.select();
        }
      }
    }, [editingField]);

    useEffect(() => {
      setLocalValue(value || "");
    }, [value]);

    if (isEditing(field, index)) {
      const handleBlur = () => {
        onUpdateField(section.id, field, localValue, index);
        onCancelEdit();
      };

      const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !multiline) {
          e.preventDefault();
          handleBlur();
        } else if (e.key === "Escape") {
          setLocalValue(value || "");
          onCancelEdit();
        }
      };

      if (multiline) {
        return (
          <Textarea
            ref={inputRef as any}
            value={localValue}
            onChange={(e) => setLocalValue(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className={`min-h-[40px] text-xs ${className}`}
            placeholder={placeholder}
          />
        );
      }

      return (
        <Input
          ref={inputRef as any}
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className={`text-xs h-7 ${className}`}
          placeholder={placeholder}
        />
      );
    }

    return (
      <span
        onClick={() => onEditField(section.id, field, index)}
        className={`cursor-text hover:bg-blue-50 px-1 py-0.5 rounded transition-colors text-xs ${className} ${
          !value ? "text-gray-400 italic" : ""
        }`}
      >
        {value || placeholder}
      </span>
    );
  };

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : { r: 37, g: 99, b: 235 };
  };

  const rgb = hexToRgb(primaryColor);
  const primaryColorStyle = { color: primaryColor };
  const primaryLightBgStyle = { backgroundColor: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1)` };
  const primaryBgStyle = { backgroundColor: primaryColor };

  if (section.type === "header") {
    return (
      <div className="space-y-2 text-center">
        <div className="font-bold text-gray-900">
          <EditableText field="fullName" value={section.data?.fullName || ""} placeholder="Họ và tên" />
        </div>
        <div className="text-gray-600 text-xs">
          <EditableText field="title" value={section.data?.title || ""} placeholder="Chức danh" />
        </div>
      </div>
    );
  }

  if (section.type === "summary") {
    return (
      <div className="text-xs text-gray-600">
        <EditableText field="content" value={section.data?.content || ""} placeholder="Tóm tắt..." multiline />
      </div>
    );
  }

  if (section.type === "experience" && section.data?.length > 0) {
    return (
      <div className="space-y-2">
        {section.data.slice(0, 2).map((exp: any, index: number) => (
          <div key={index} className="text-xs border-l-2 pl-2" style={{ borderLeftColor: primaryColor }}>
            <div className="font-semibold text-gray-900 mb-0.5">
              <EditableText field="position" value={exp.position || ""} placeholder="Vị trí" index={index} />
            </div>
            <div className="text-gray-600">
              <EditableText field="company" value={exp.company || ""} placeholder="Công ty" index={index} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (section.type === "education" && section.data?.length > 0) {
    return (
      <div className="space-y-2">
        {section.data.slice(0, 2).map((edu: any, index: number) => (
          <div key={index} className="text-xs">
            <div className="font-semibold text-gray-900">
              <EditableText field="degree" value={edu.degree || ""} placeholder="Bằng cấp" index={index} />
            </div>
            <div className="text-gray-600">
              <EditableText field="school" value={edu.school || ""} placeholder="Trường" index={index} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (section.type === "skills" && section.data?.items?.length > 0) {
    return (
      <div className="flex flex-wrap gap-1">
        {section.data.items.slice(0, 6).map((skill: string, index: number) => (
          <span 
            key={index} 
            className="text-xs px-2 py-0.5 rounded border"
            style={{ 
              backgroundColor: primaryLightBgStyle.backgroundColor,
              borderColor: `${primaryColor}30`,
              color: primaryColor 
            }}
          >
            {skill || "Kỹ năng"}
          </span>
        ))}
      </div>
    );
  }

  if (section.type === "languages" && section.data?.length > 0) {
    return (
      <div className="space-y-1">
        {section.data.slice(0, 3).map((lang: any, index: number) => (
          <div key={index} className="text-xs flex justify-between">
            <span className="text-gray-900">{lang.language || "Ngôn ngữ"}</span>
            <span className="text-gray-500">{lang.level || "Trình độ"}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="text-xs text-gray-500 italic text-center py-4">
      Click để chỉnh sửa nội dung
    </div>
  );
}

// Grid Row Component
function GridRowComponent({
  row,
  sections,
  onRemoveRow,
  onAddColumn,
  onRemoveColumn,
  onCellChange,
  onSectionDrop,
  primaryColor,
  editingField,
  onEditField,
  onUpdateField,
  onCancelEdit,
  addItemToSection,
  onSelectSection,
  onDuplicateSection,
  onUpdateCellStyle,
  onUpdateCellSpan,
  gridGap,
}: {
  row: GridRow;
  sections: CVSection[];
  onRemoveRow: () => void;
  onAddColumn: () => void;
  onRemoveColumn: () => void;
  onCellChange: (cellId: string, changes: Partial<GridCell>) => void;
  onSectionDrop: (sectionId: string, cellId: string) => void;
  primaryColor: string;
  editingField: { sectionId: string; field: string; index?: number } | null;
  onEditField: (sectionId: string, field: string, index?: number) => void;
  onUpdateField: (sectionId: string, field: string, value: any, index?: number) => void;
  onCancelEdit: () => void;
  addItemToSection: (sectionId: string, defaultItem: any) => void;
  onSelectSection?: (sectionId: string) => void;
  onDuplicateSection?: (sectionId: string) => void;
  onUpdateCellStyle?: (cellId: string, style: Partial<GridCell["style"]>) => void;
  onUpdateCellSpan?: (cellId: string, span: number) => void;
  gridGap?: number;
}) {
  return (
    <div className="relative group border border-gray-200 rounded-lg p-4 bg-white hover:shadow-md transition-shadow">
      <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 bg-white shadow-sm hover:bg-gray-50"
          onClick={onAddColumn}
          title="Thêm cột"
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
        {row.columns > 1 && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 bg-white shadow-sm hover:bg-gray-50"
            onClick={onRemoveColumn}
            title="Xóa cột"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 bg-white shadow-sm hover:bg-red-50 text-red-500"
          onClick={onRemoveRow}
          title="Xóa hàng"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${row.columns}, minmax(0, 1fr))`,
          gap: `${gridGap || 16}px`,
        }}
      >
        {row.cells.map((cell) => {
          const section = cell.sectionId
            ? sections.find((s) => s.id === cell.sectionId)
            : null;

          // Get sections available for this cell (exclude already placed ones)
          const availableForCell = sections.filter(
            (s) => s.visible && s.id !== cell.sectionId
          );

          return (
            <GridCellComponent
              key={cell.id}
              cell={cell}
              rowId={row.id}
              section={section || null}
              onRemove={() => onCellChange(cell.id, { sectionId: null })}
              onAddSection={(sectionId) => onSectionDrop(sectionId, cell.id)}
              primaryColor={primaryColor}
              editingField={editingField}
              onEditField={onEditField}
              onUpdateField={onUpdateField}
              onCancelEdit={onCancelEdit}
              addItemToSection={addItemToSection}
              availableSectionsForCell={availableForCell}
              onSelectSection={onSelectSection}
              onDuplicateSection={onDuplicateSection}
              onUpdateCellStyle={onUpdateCellStyle}
              onUpdateCellSpan={onUpdateCellSpan}
            />
          );
        })}
      </div>
    </div>
  );
}

function SortableSection({
  section,
  onEdit,
  onDelete,
  onToggleVisibility,
}: {
  section: CVSection;
  onEdit: () => void;
  onDelete: () => void;
  onToggleVisibility: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const Icon = availableSections.find((s) => s.type === section.type)?.icon || User;

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      <Card className="border border-gray-200 bg-white hover:shadow-md transition-all rounded-lg">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"
            >
              <GripVertical className="h-5 w-5" />
            </div>
            <div className="flex-1 flex items-center gap-3">
              <Icon className="h-5 w-5 text-gray-600" />
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{section.title}</h3>
                <p className="text-xs text-gray-500">{section.type}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={onToggleVisibility}
              >
                {section.visible ? (
                  <Eye className="h-4 w-4 text-gray-600" />
                ) : (
                  <EyeOff className="h-4 w-4 text-gray-400" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={onDelete}
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Resizable Divider Component
function ResizableDivider({ onResize }: { onResize: (width: number) => void }) {
  const [isResizing, setIsResizing] = useState(false);
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const diff = e.clientX - startXRef.current;
      const newWidth = startWidthRef.current + diff;
      onResize(newWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing, onResize]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsResizing(true);
    startXRef.current = e.clientX;
    const sidebar = e.currentTarget.parentElement?.previousElementSibling as HTMLElement;
    startWidthRef.current = sidebar?.offsetWidth || 320;
    e.preventDefault();
  };

  return (
    <></>
  );
}

export default function CVBuilder() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();
  const [currentCVId, setCurrentCVId] = useState<number | null>(null);

  // Dark mode state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("cv-builder-dark-mode");
      return saved ? JSON.parse(saved) : false;
    }
    return false;
  });

  // Save state
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const [selectedTemplate, setSelectedTemplate] = useState<string>("modern");
  const [layout, setLayout] = useState<LayoutType>("grid");
  const [primaryColor, setPrimaryColor] = useState<string>("#2563eb");
  const [fontSize, setFontSize] = useState<string>("medium");
  const [spacing, setSpacing] = useState<string>("normal");
  const [sidebarWidth, setSidebarWidth] = useState<number>(320);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [gridRows, setGridRows] = useState<GridRow[]>([
    {
      id: "row-1",
      columns: 1,
      cells: [{ id: "cell-1", sectionId: null, span: 1 }],
    },
  ]);
  const [sections, setSections] = useState<CVSection[]>([
    {
      id: "1",
      type: "header",
      title: "Thông tin cá nhân",
      visible: true,
      data: {
        fullName: "",
        title: "",
        email: "",
        phone: "",
        address: "",
        linkedin: "",
        website: "",
      },
    },
    {
      id: "2",
      type: "summary",
      title: "Tóm tắt",
      visible: true,
      data: { content: "" },
    },
  ]);
  const [editingField, setEditingField] = useState<{ sectionId: string; field: string; index?: number } | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showLayoutSuggestions, setShowLayoutSuggestions] = useState(false);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [showSectionEditor, setShowSectionEditor] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [showGridLines, setShowGridLines] = useState(true);
  const [gridGap, setGridGap] = useState(16);

  // Dark mode effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("cv-builder-dark-mode", JSON.stringify(isDarkMode));
  }, [isDarkMode]);


  // Load saved CV from database on mount
  useEffect(() => {
    const loadCVFromDB = async () => {
      if (!isAuthenticated) {
        // If not authenticated, try to load from localStorage as fallback
        const savedData = localStorage.getItem("cv-builder-data");
        if (savedData) {
          try {
            const data = JSON.parse(savedData);
            if (data.sections) setSections(data.sections);
            if (data.gridRows) setGridRows(data.gridRows);
            if (data.selectedTemplate) setSelectedTemplate(data.selectedTemplate);
            if (data.layout) setLayout(data.layout);
            if (data.primaryColor) setPrimaryColor(data.primaryColor);
            if (data.lastSaved) setLastSaved(new Date(data.lastSaved));
            setSaveStatus("saved");
          } catch (error) {
            console.error("Error loading saved data:", error);
          }
        }
        return;
      }

      try {
        // Try to load default CV first
        const defaultResponse = await cvApi.getDefaultCV();
        if (defaultResponse.success && defaultResponse.data) {
          const cv = defaultResponse.data;
          setCurrentCVId(cv.id);
          loadCVData(cv);
          return;
        }

        // If no default CV, try to load the most recent CV
        const cvsResponse = await cvApi.getCVs();
        if (cvsResponse.success && cvsResponse.data?.cvs && cvsResponse.data.cvs.length > 0) {
          // Filter CVs created from CVBuilder (not uploaded files)
          const builderCVs = cvsResponse.data.cvs.filter(cv => 
            cv.template !== 'uploaded' && cv.cv_data && !cv.cv_data.file_url
          );
          
          if (builderCVs.length > 0) {
            // Get the most recent CV
            const mostRecentCV = builderCVs.sort((a, b) => 
              new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
            )[0];
            setCurrentCVId(mostRecentCV.id);
            loadCVData(mostRecentCV);
            return;
          }
        }

        // If no CV found, keep default state
        console.log("No CV found in database, starting with blank CV");
      } catch (error) {
        console.error("Error loading CV from database:", error);
        // Fallback to localStorage if DB load fails
        const savedData = localStorage.getItem("cv-builder-data");
        if (savedData) {
          try {
            const data = JSON.parse(savedData);
            if (data.sections) setSections(data.sections);
            if (data.gridRows) setGridRows(data.gridRows);
            if (data.selectedTemplate) setSelectedTemplate(data.selectedTemplate);
            if (data.layout) setLayout(data.layout);
            if (data.primaryColor) setPrimaryColor(data.primaryColor);
            if (data.lastSaved) setLastSaved(new Date(data.lastSaved));
            setSaveStatus("saved");
          } catch (parseError) {
            console.error("Error parsing localStorage data:", parseError);
          }
        }
      }
    };

    loadCVFromDB();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  // Helper function to load CV data
  const loadCVData = (cv: any) => {
    try {
      const cvData = cv.cv_data || {};
      if (cvData.sections) setSections(cvData.sections);
      if (cvData.gridRows) setGridRows(cvData.gridRows);
      if (cvData.selectedTemplate || cv.template) setSelectedTemplate(cvData.selectedTemplate || cv.template);
      if (cvData.layout) setLayout(cvData.layout);
      if (cvData.primaryColor) setPrimaryColor(cvData.primaryColor);
      if (cvData.fontSize) setFontSize(cvData.fontSize);
      if (cvData.spacing) setSpacing(cvData.spacing);
      if (cv.updated_at) setLastSaved(new Date(cv.updated_at));
      setSaveStatus("saved");
    } catch (error) {
      console.error("Error loading CV data:", error);
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragId(null);

    if (!over) return;

    const activeId = active.id.toString();
    const overId = over.id.toString();

    // Handle section drop into grid cell
    if (activeId.startsWith("section-") && overId.startsWith("cell-")) {
      const sectionId = activeId.replace("section-", "");
      const cellId = overId.replace("cell-", "");
      
      // Check if section exists
      const section = sections.find((s) => s.id === sectionId);
      if (section) {
        handleSectionDrop(sectionId, cellId);
      }
      return;
    }

    // Handle moving section from grid cell back to sidebar (remove from cell)
    if (activeId.startsWith("section-") && !overId.startsWith("cell-") && !overId.startsWith("section-")) {
      // Section was dragged outside grid, do nothing or handle removal
      return;
    }

    // Handle section reordering in sidebar (only for non-grid mode)
    if (layout !== "grid" && over && active.id !== over.id && !overId.startsWith("cell-")) {
      setSections((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        if (oldIndex !== -1 && newIndex !== -1) {
          return arrayMove(items, oldIndex, newIndex);
        }
        return items;
      });
    }
  };

  const handleSectionDrop = (sectionId: string, cellId: string) => {
    // Remove section from previous cell if it exists
    setGridRows((rows) =>
      rows.map((row) => ({
        ...row,
        cells: row.cells.map((cell) => {
          // Clear previous cell if section was there
          if (cell.sectionId === sectionId) {
            return { ...cell, sectionId: null };
          }
          // Add to new cell
          if (cell.id === cellId) {
            return { ...cell, sectionId };
          }
          return cell;
        }),
      }))
    );
  };

  const addRow = (columns: number = 2) => {
    const newRow: GridRow = {
      id: `row-${Date.now()}`,
      columns,
      cells: Array.from({ length: columns }, (_, i) => ({
        id: `cell-${Date.now()}-${i}`,
        sectionId: null,
        span: 1,
      })),
    };
    setGridRows([...gridRows, newRow]);
  };

  const removeRow = (rowId: string) => {
    setGridRows(gridRows.filter((row) => row.id !== rowId));
  };

  const addColumn = (rowId: string) => {
    setGridRows((rows) =>
      rows.map((row) => {
        if (row.id === rowId) {
          return {
            ...row,
            columns: row.columns + 1,
            cells: [
              ...row.cells,
              {
                id: `cell-${Date.now()}`,
                sectionId: null,
                span: 1,
              },
            ],
          };
        }
        return row;
      })
    );
  };

  const removeColumn = (rowId: string) => {
    setGridRows((rows) =>
      rows.map((row) => {
        if (row.id === rowId && row.columns > 1) {
          return {
            ...row,
            columns: row.columns - 1,
            cells: row.cells.slice(0, -1),
          };
        }
        return row;
      })
    );
  };

  const updateCell = (cellId: string, changes: Partial<GridCell>) => {
    setGridRows((rows) =>
      rows.map((row) => ({
        ...row,
        cells: row.cells.map((cell) =>
          cell.id === cellId ? { ...cell, ...changes } : cell
        ),
      }))
    );
  };

  const applyLayoutSuggestion = (suggestion: LayoutSuggestion) => {
    setGridRows(JSON.parse(JSON.stringify(suggestion.rows)));
    setShowLayoutSuggestions(false);
  };

  const addSection = (type: SectionType) => {
    const sectionConfig = availableSections.find((s) => s.type === type);
    const newSection: CVSection = {
      id: Date.now().toString(),
      type,
      title: sectionConfig?.label || type,
      visible: true,
      data: getDefaultDataForSection(type),
    };
    setSections([...sections, newSection]);
  };

  const getDefaultDataForSection = (type: SectionType): any => {
    switch (type) {
      case "experience":
        return [{ company: "", position: "", period: "", description: "" }];
      case "education":
        return [{ school: "", degree: "", period: "", description: "" }];
      case "skills":
        return { items: [] };
      case "languages":
        return [{ language: "", level: "" }];
      case "certifications":
        return [{ name: "", issuer: "", date: "" }];
      case "projects":
        return [{ name: "", description: "", technologies: "" }];
      case "references":
        return [{ name: "", position: "", company: "", contact: "" }];
      default:
        return {};
    }
  };

  const updateField = (sectionId: string, field: string, value: any, index?: number) => {
    setSections((sections) =>
      sections.map((section) => {
        if (section.id !== sectionId) return section;
        
        if (index !== undefined && Array.isArray(section.data)) {
          const newData = [...section.data];
          if (newData[index]) {
            newData[index] = { ...newData[index], [field]: value };
          }
          return { ...section, data: newData };
        }
        else if (section.type === "skills" && index !== undefined) {
          const newItems = [...(section.data?.items || [])];
          newItems[index] = value;
          return { ...section, data: { ...section.data, items: newItems } };
        }
        else {
          return { ...section, data: { ...section.data, [field]: value } };
        }
      })
    );
  };

  const addItemToSection = (sectionId: string, defaultItem: any) => {
    saveToHistory();
    setSections((sections) =>
      sections.map((section) => {
        if (section.id !== sectionId) return section;
        if (Array.isArray(section.data)) {
          return { ...section, data: [...section.data, defaultItem] };
        }
        // Handle skills section which has data.items array
        if (section.type === "skills") {
          const currentItems = section.data?.items || [];
          return { 
            ...section, 
            data: { ...section.data, items: [...currentItems, defaultItem] } 
          };
        }
        return section;
      })
    );
  };

  const deleteSection = (id: string) => {
    setSections((sections) => sections.filter((section) => section.id !== id));
    // Remove from grid
    setGridRows((rows) =>
      rows.map((row) => ({
        ...row,
        cells: row.cells.map((cell) =>
          cell.sectionId === id ? { ...cell, sectionId: null } : cell
        ),
      }))
    );
  };

  const toggleSectionVisibility = (id: string) => {
    saveToHistory();
    setSections((sections) =>
      sections.map((section) =>
        section.id === id ? { ...section, visible: !section.visible } : section
      )
    );
  };

  const duplicateSection = (id: string) => {
    saveToHistory();
    const section = sections.find((s) => s.id === id);
    if (section) {
      const newSection: CVSection = {
        ...section,
        id: Date.now().toString(),
        title: `${section.title} (Copy)`,
      };
      setSections([...sections, newSection]);
    }
  };

  const updateSectionStyle = (sectionId: string, style: Partial<SectionStyle>) => {
    saveToHistory();
    setSections((sections) =>
      sections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              style: { ...section.style, ...style },
            }
          : section
      )
    );
  };

  const updateCellStyle = (cellId: string, style: Partial<GridCell["style"]>) => {
    saveToHistory();
    setGridRows((rows) =>
      rows.map((row) => ({
        ...row,
        cells: row.cells.map((cell) =>
          cell.id === cellId
            ? { ...cell, style: { ...cell.style, ...style } }
            : cell
        ),
      }))
    );
  };

  const updateCellSpan = (cellId: string, span: number) => {
    saveToHistory();
    setGridRows((rows) =>
      rows.map((row) => ({
        ...row,
        cells: row.cells.map((cell) =>
          cell.id === cellId ? { ...cell, span } : cell
        ),
      }))
    );
  };

  const saveToHistory = () => {
    const currentState = {
      sections: JSON.parse(JSON.stringify(sections)),
      gridRows: JSON.parse(JSON.stringify(gridRows)),
    };
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(currentState);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const undo = () => {
    if (historyIndex > 0) {
      const prevState = history[historyIndex - 1];
      setSections(prevState.sections);
      setGridRows(prevState.gridRows);
      setHistoryIndex(historyIndex - 1);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1];
      setSections(nextState.sections);
      setGridRows(nextState.gridRows);
      setHistoryIndex(historyIndex + 1);
    }
  };

  const exportCV = () => {
    const cvData = {
      template: selectedTemplate,
      layout,
      primaryColor,
      fontSize,
      spacing,
      gridRows,
      sections,
      version: "1.0",
      exportDate: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(cvData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cv-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importCV = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const cvData = JSON.parse(e.target?.result as string);
          if (cvData.sections && cvData.gridRows) {
            setSections(cvData.sections);
            setGridRows(cvData.gridRows);
            if (cvData.primaryColor) setPrimaryColor(cvData.primaryColor);
            if (cvData.layout) setLayout(cvData.layout);
            alert("CV đã được import thành công!");
          }
        } catch (error) {
          alert("Lỗi khi import CV. Vui lòng kiểm tra file.");
        }
      };
      reader.readAsText(file);
    }
  };


  const handleSave = async () => {
    if (!isAuthenticated) {
      showToast.error("Vui lòng đăng nhập để lưu CV");
      router.push("/dang-nhap");
      return;
    }

    setIsSaving(true);
    setSaveStatus("saving");
    
    try {
      const cvData = {
        sections,
        gridRows,
        selectedTemplate,
        layout,
        primaryColor,
        fontSize,
        spacing,
      };

      if (currentCVId) {
        // Update existing CV
        const response = await cvApi.updateCV(currentCVId, {
          title: `CV ${new Date().toLocaleDateString('vi-VN')}`,
          cv_data: cvData,
          template: selectedTemplate,
        });
        
        if (response.success) {
          showToast.success("Đã cập nhật CV thành công");
          setSaveStatus("saved");
          setLastSaved(new Date());
          // Only save to localStorage as backup (not primary storage)
          if (typeof window !== 'undefined') {
            localStorage.setItem("cv-builder-data", JSON.stringify({ ...cvData, lastSaved: new Date().toISOString() }));
          }
        } else {
          throw new Error(response.message || "Lỗi cập nhật CV");
        }
      } else {
        // Create new CV
        const response = await cvApi.createCV({
          title: `CV ${new Date().toLocaleDateString('vi-VN')}`,
          template: selectedTemplate,
          cv_data: cvData,
          is_default: false,
        });
        
        if (response.success && response.data) {
          setCurrentCVId(response.data.id);
          showToast.success("Đã lưu CV thành công");
          setSaveStatus("saved");
          setLastSaved(new Date());
          // Only save to localStorage as backup (not primary storage)
          if (typeof window !== 'undefined') {
            localStorage.setItem("cv-builder-data", JSON.stringify({ ...cvData, lastSaved: new Date().toISOString() }));
          }
        } else {
          throw new Error(response.message || "Lỗi lưu CV");
        }
      }
    } catch (error: any) {
      console.error("Error saving CV:", error);
      showToast.error(error.message || "Lỗi khi lưu CV");
      setSaveStatus("error");
    } finally {
      setIsSaving(false);
      setTimeout(() => {
        setSaveStatus("idle");
      }, 2000);
    }
  };

  const handleDownload = async () => {
    try {
      setIsSaving(true);
      setSaveStatus("saving");
      
      // Check if libraries are available
      let html2canvas: any;
      let jsPDF: any;
      
      try {
        const html2canvasModule = await import("html2canvas");
        const jsPDFModule = await import("jspdf");
        html2canvas = html2canvasModule.default;
        jsPDF = jsPDFModule.default;
      } catch (importError) {
        console.error("Error importing PDF libraries:", importError);
        showToast.error("Lỗi: Thư viện tạo PDF chưa được cài đặt. Vui lòng cài đặt html2canvas và jspdf.");
        setSaveStatus("error");
        setIsSaving(false);
        return;
      }

      const previewElement = document.querySelector('[data-cv-preview]') as HTMLElement;
      if (!previewElement) {
        throw new Error("Không tìm thấy phần preview CV");
      }

      // Create a completely new document without any stylesheets
      const newDoc = document.implementation.createHTMLDocument('');
      newDoc.body.style.margin = '0';
      newDoc.body.style.padding = '0';
      newDoc.body.style.backgroundColor = '#ffffff';
      
      // Clone the preview element
      const cleanElement = previewElement.cloneNode(true) as HTMLElement;
      
      // Function to convert color value to RGB (handles lab(), oklch(), var(), etc.)
      const convertColorToRGB = (value: string, prop: string): string => {
        if (!value || value === 'transparent' || value === 'none' || value === 'initial' || value === 'inherit') {
          if (prop === 'backgroundColor' || prop === 'background') return '#ffffff';
          if (prop === 'color') return '#000000';
          return value;
        }
        
        // If already RGB/RGBA/HEX, return as is
        if (value.match(/^(rgb|rgba|#)/i)) {
          return value;
        }
        
        // If contains unsupported functions, try to get computed RGB
        if (value.includes('lab(') || value.includes('oklch(') || value.includes('var(')) {
          // Create a temporary element to get computed RGB value
          const tempEl = document.createElement('div');
          tempEl.style.setProperty(prop, value);
          tempEl.style.position = 'absolute';
          tempEl.style.visibility = 'hidden';
          document.body.appendChild(tempEl);
          const computed = window.getComputedStyle(tempEl).getPropertyValue(prop);
          document.body.removeChild(tempEl);
          
          // If computed value is RGB, use it
          if (computed && computed.match(/^(rgb|rgba|#)/i)) {
            return computed;
          }
          
          // Fallback
          if (prop === 'backgroundColor' || prop === 'background') return '#ffffff';
          if (prop === 'color') return '#000000';
          return '#000000';
        }
        
        return value;
      };
      
      // Function to recursively apply ALL styles (converting only colors to RGB)
      const applyAllStyles = (element: HTMLElement, original: HTMLElement) => {
        const computed = window.getComputedStyle(original);
        
        // Get ALL computed properties (not just a subset)
        const allProps = Array.from(computed);
        const styleObj: Record<string, string> = {};
        
        allProps.forEach((prop) => {
          try {
            const value = computed.getPropertyValue(prop);
            if (value && value !== 'initial' && value !== 'inherit' && value !== 'unset' && value !== 'auto' && value !== '') {
              // For color-related properties, convert to RGB
              if (prop.includes('color') || prop.includes('background') || prop.includes('border') || prop.includes('shadow')) {
                const rgbValue = convertColorToRGB(value, prop);
                if (rgbValue) {
                  styleObj[prop] = rgbValue;
                }
              } else {
                // For all other properties, apply as is
                styleObj[prop] = value;
              }
            }
          } catch (e) {
            // Ignore errors
          }
        });
        
        // Apply all styles as inline styles
        Object.keys(styleObj).forEach((prop) => {
          try {
            element.style.setProperty(prop, styleObj[prop]);
          } catch (e) {
            // Ignore if property can't be set
          }
        });
        
        // Also copy class names (might be needed for some styling)
        if (original.className) {
          element.className = original.className;
        }
        
        // Process children recursively
        const originalChildren = Array.from(original.children);
        const clonedChildren = Array.from(element.children);
        
        originalChildren.forEach((originalChild, index) => {
          const clonedChild = clonedChildren[index];
          if (originalChild instanceof HTMLElement && clonedChild instanceof HTMLElement) {
            applyAllStyles(clonedChild, originalChild);
          }
        });
      };
      
      // Apply ALL styles to cloned element (only converting colors to RGB)
      applyAllStyles(cleanElement, previewElement);
      
      // Hide all edit buttons in the cloned element (they're only for UI editing)
      const editButtons = cleanElement.querySelectorAll('.cv-edit-button');
      editButtons.forEach((btn) => {
        (btn as HTMLElement).style.display = 'none';
      });
      
      // Move element to new document (no stylesheets)
      newDoc.body.appendChild(cleanElement);
      
      // Create an iframe to render the new document
      const iframe = document.createElement('iframe');
      iframe.style.position = 'absolute';
      iframe.style.left = '-9999px';
      iframe.style.top = '0';
      iframe.style.width = `${previewElement.scrollWidth}px`;
      iframe.style.height = `${previewElement.scrollHeight}px`;
      iframe.style.border = 'none';
      document.body.appendChild(iframe);
      
      // Wait for iframe to be ready
      await new Promise((resolve) => {
        iframe.onload = resolve;
        iframe.src = 'about:blank';
      });
      
      // Write the new document to iframe (without any stylesheets)
      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!iframeDoc) {
        document.body.removeChild(iframe);
        throw new Error("Không thể tạo iframe document");
      }
      
      // Write HTML with minimal styles but preserve all inline styles
      iframeDoc.open();
      iframeDoc.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <style>
              * {
                box-sizing: border-box;
              }
              body {
                margin: 0;
                padding: 0;
                background: #ffffff;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              }
            </style>
          </head>
          <body>
            ${cleanElement.outerHTML}
          </body>
        </html>
      `);
      iframeDoc.close();
      
      // Wait for rendering and ensure all styles are applied
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const iframeBody = iframeDoc.body;
      if (!iframeBody) {
        document.body.removeChild(iframe);
        throw new Error("Không thể tạo iframe body");
      }
      
      // Get the actual element from iframe (first child of body)
      const iframeElement = iframeBody.firstElementChild as HTMLElement;
      if (!iframeElement) {
        document.body.removeChild(iframe);
        throw new Error("Không tìm thấy element trong iframe");
      }
      
      // Create canvas from iframe element with high quality
      const canvas = await html2canvas(iframeElement, {
        scale: 3, // Higher scale for better quality
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        width: previewElement.scrollWidth,
        height: previewElement.scrollHeight,
        windowWidth: previewElement.scrollWidth,
        windowHeight: previewElement.scrollHeight,
        allowTaint: false,
        foreignObjectRendering: false,
        removeContainer: false,
      });
      
      // Remove iframe
      document.body.removeChild(iframe);

      if (!canvas) {
        throw new Error("Không thể tạo canvas từ CV");
      }

      const imgData = canvas.toDataURL("image/png", 1.0);
      
      if (!imgData || imgData === "data:,") {
        throw new Error("Không thể chuyển đổi canvas sang hình ảnh");
      }

      // Calculate PDF dimensions based on CV dimensions (no padding, fit exactly)
      const mmPerPixel = 0.264583; // 1 pixel = 0.264583 mm at 96 DPI
      const cvWidthMM = previewElement.scrollWidth * mmPerPixel;
      const cvHeightMM = previewElement.scrollHeight * mmPerPixel;
      
      // Use A4 if CV is smaller, otherwise use CV dimensions
      const pdfWidth = Math.max(210, cvWidthMM); // A4 width = 210mm
      const pdfHeight = Math.max(297, cvHeightMM); // A4 height = 297mm
      
      const pdf = new jsPDF({
        orientation: cvHeightMM > pdfWidth ? "portrait" : "landscape",
        unit: "mm",
        format: [pdfWidth, pdfHeight],
        compress: true,
      });

      // No padding - fit CV exactly to PDF
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0; // Start from top, no padding

      // Add first page with image (full width, no padding)
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;

      // Add additional pages if content is longer than one page
      while (heightLeft > 0) {
        position = -imgHeight + heightLeft;
        pdf.addPage([pdfWidth, pdfHeight]);
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }

      // Save PDF
      pdf.save(`CV-${new Date().getTime()}.pdf`);
      showToast.success("Đã tải CV dưới dạng PDF thành công!");
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (error: any) {
      console.error("Error generating PDF:", error);
      showToast.error(error.message || "Lỗi khi tạo PDF. Vui lòng thử lại.");
      setSaveStatus("error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleResize = (newWidth: number) => {
    const minWidth = 250;
    const maxWidth = 600;
    setSidebarWidth(Math.max(minWidth, Math.min(maxWidth, newWidth)));
  };

  // Get sections not in grid
  const unusedSections = sections.filter(
    (section) => !gridRows.some((row) => row.cells.some((cell) => cell.sectionId === section.id))
  );

  // Get all available sections for dropdown (including unused ones)
  const getAllAvailableSections = () => {
    return sections.filter((s) => s.visible);
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? "bg-gray-900" : "bg-gray-50"} ${isFullscreen ? "fixed inset-0 z-50" : ""}`}>
      {/* Header */}
      {/* Header - Professional Design with Dark Mode */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className={`transition-colors duration-300 sticky top-0 z-50 shadow-sm backdrop-blur-sm ${
          isDarkMode 
            ? "bg-gray-800/95 border-gray-700" 
            : "bg-gradient-to-r from-gray-50 to-white border-gray-200 bg-white/95"
        } border-b`}
      >
        <div className="container mx-auto px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Sidebar Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarVisible(!sidebarVisible)}
                className={`h-9 w-9 transition-colors ${isDarkMode ? "hover:bg-gray-700 text-gray-300" : "hover:bg-gray-100 text-gray-600"}`}
                title={sidebarVisible ? "Ẩn sidebar" : "Hiện sidebar"}
              >
                {sidebarVisible ? (
                  <PanelLeft className="h-5 w-5" />
                ) : (
                  <PanelRight className="h-5 w-5" />
                )}
              </Button>
              
              <div className={`h-6 w-px mx-1 ${isDarkMode ? "bg-gray-700" : "bg-gray-300"}`} />
              
              {/* Dark Mode Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={`h-9 w-9 transition-all ${isDarkMode ? "hover:bg-gray-700 text-yellow-400" : "hover:bg-gray-100 text-gray-600"}`}
                title={isDarkMode ? "Bật sáng" : "Bật tối"}
              >
                {isDarkMode ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}
              </Button>
              
              
              <motion.h1 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`text-xl sm:text-2xl font-bold transition-colors ${
                  isDarkMode 
                    ? "bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent" 
                    : "bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent"
                }`}
              >
                CV Builder
              </motion.h1>
              
              <div className="hidden md:flex items-center gap-2 ml-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowTemplates(!showTemplates)}
                  className={`transition-colors ${isDarkMode ? "text-gray-300 hover:text-white hover:bg-gray-700" : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"}`}
                >
                  <Layout className="h-4 w-4 mr-2" />
                  Mẫu
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowLayoutSuggestions(!showLayoutSuggestions)}
                  className={`transition-colors ${isDarkMode ? "text-gray-300 hover:text-white hover:bg-gray-700" : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"}`}
                >
                  <Lightbulb className="h-4 w-4 mr-2" />
                  Gợi ý
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSettings(!showSettings)}
                  className={`transition-colors ${isDarkMode ? "text-gray-300 hover:text-white hover:bg-gray-700" : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"}`}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Cài đặt
                </Button>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Undo/Redo */}
              <div className={`hidden sm:flex items-center gap-1 pr-2 mr-2 ${isDarkMode ? "border-gray-700" : "border-gray-200"} border-r`}>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={undo}
                  disabled={historyIndex <= 0}
                  className={`h-8 w-8 transition-colors ${isDarkMode ? "hover:bg-gray-700 text-gray-300" : "hover:bg-gray-100 text-gray-600"}`}
                  title="Hoàn tác (Ctrl+Z)"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={redo}
                  disabled={historyIndex >= history.length - 1}
                  className={`h-8 w-8 transition-colors ${isDarkMode ? "hover:bg-gray-700 text-gray-300" : "hover:bg-gray-100 text-gray-600"}`}
                  title="Làm lại (Ctrl+Y)"
                >
                  <RotateCw className="h-4 w-4" />
                </Button>
              </div>
              
              {/* Actions */}
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setIsFullscreen(!isFullscreen)}
                className={`hidden sm:flex transition-colors ${isDarkMode ? "text-gray-300 hover:text-white hover:bg-gray-700" : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"}`}
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleSave}
                disabled={isSaving}
                className={`hidden sm:flex transition-colors ${isDarkMode ? "border-gray-700 hover:bg-gray-700 text-gray-300" : ""}`}
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Lưu
              </Button>
              <Button 
                size="sm" 
                onClick={handleDownload}
                disabled={isSaving}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-md hover:shadow-lg transition-all disabled:opacity-50"
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Download className="h-4 w-4 mr-2" />
                )}
                <span className="hidden sm:inline">Tải PDF</span>
              </Button>
            </div>
          </div>
        </div>
        </motion.div>

      <div className={`flex h-[calc(100vh-65px)] overflow-hidden transition-colors ${isDarkMode ? "bg-gray-900" : "bg-gray-50"}`}>
        {/* Left Sidebar - Resizable with Toggle */}
        {sidebarVisible && (
          <>
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className={`border-r overflow-y-auto flex-shrink-0 transition-all duration-300 ease-in-out shadow-lg ${
                isDarkMode 
                  ? "bg-gray-800 border-gray-700" 
                  : "bg-white border-gray-200"
              }`}
              style={{ width: `${sidebarWidth}px` }}
            >
          <div className={`p-2 sm:p-3 space-y-4 transition-colors ${
            isDarkMode 
              ? "bg-gradient-to-b from-gray-800 to-gray-900" 
              : "bg-gradient-to-b from-gray-50 to-white"
          }`}>
            {/* Sidebar Header */}
            <div className={`sticky top-0 z-10 border-b px-4 py-3 backdrop-blur-sm transition-colors ${
              isDarkMode 
                ? "bg-gray-800/95 border-gray-700" 
                : "bg-white/95 border-gray-200"
            }`}>
              <div className="flex items-center justify-between">
                <h2 className={`text-sm font-semibold uppercase tracking-wider transition-colors ${
                  isDarkMode ? "text-gray-200" : "text-gray-900"
                }`}>Bảng điều khiển</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 sm:hidden"
                  onClick={() => setSidebarVisible(false)}
                  title="Ẩn sidebar"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Layout Suggestions */}
            {showLayoutSuggestions && (
              <Card className="border border-gray-200 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow m-4">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-blue-600" />
                      Gợi ý layout
                    </h3>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => setShowLayoutSuggestions(false)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {layoutSuggestions.map((suggestion) => (
                      <button
                        key={suggestion.id}
                        onClick={() => applyLayoutSuggestion(suggestion)}
                        className="w-full text-left p-3 rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all"
                      >
                        <div className="font-medium text-gray-900 mb-1">{suggestion.name}</div>
                        <div className="text-xs text-gray-500 mb-2">{suggestion.description}</div>
                        <Badge variant="secondary" className="text-xs">
                          {suggestion.preview}
                        </Badge>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Templates */}
            {showTemplates && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Card className={`border rounded-lg transition-colors ${
                  isDarkMode 
                    ? "border-gray-700 bg-gray-800" 
                    : "border-gray-200 bg-white"
                }`}>
                  <CardContent className="p-4">
                    <h3 className={`font-semibold mb-4 flex items-center gap-2 transition-colors ${
                      isDarkMode ? "text-gray-200" : "text-gray-900"
                    }`}>
                      <Layout className="h-4 w-4" />
                      Chọn mẫu CV
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {templates.map((template) => (
                        <motion.button
                          key={template.id}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setSelectedTemplate(template.id)}
                          className={`p-4 rounded-lg border-2 transition-all ${
                            selectedTemplate === template.id
                              ? isDarkMode
                                ? "border-blue-500 bg-blue-900/30"
                                : "border-blue-600 bg-blue-50"
                              : isDarkMode
                                ? "border-gray-700 hover:border-gray-600 bg-gray-800"
                                : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <div className={`${template.color} h-16 rounded mb-2 flex items-center justify-center text-white font-bold text-sm shadow-lg`}>
                            {template.preview}
                          </div>
                          <p className={`text-xs font-medium transition-colors ${
                            isDarkMode ? "text-gray-300" : "text-gray-900"
                          }`}>{template.name}</p>
                        </motion.button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Settings */}
            {showSettings && (
              <Card className="border border-gray-200 bg-white rounded-lg">
                <CardContent className="p-4 space-y-6">
                  {/* Layout Type */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Layout className="h-4 w-4" />
                      Kiểu layout
                    </h3>
                    <div className="space-y-2">
                      <button
                        onClick={() => setLayout("grid")}
                        className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${
                          layout === "grid"
                            ? "border-blue-600 bg-blue-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <Grid3x3 className="h-5 w-5 text-gray-600" />
                        <span className="text-sm font-medium text-gray-900">Grid Builder</span>
                      </button>
                      <button
                        onClick={() => setLayout("one-column")}
                        className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${
                          layout === "one-column"
                            ? "border-blue-600 bg-blue-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <Columns className="h-5 w-5 text-gray-600" />
                        <span className="text-sm font-medium text-gray-900">1 Cột</span>
                      </button>
                      <button
                        onClick={() => setLayout("two-column")}
                        className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${
                          layout === "two-column"
                            ? "border-blue-600 bg-blue-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <Columns2 className="h-5 w-5 text-gray-600" />
                        <span className="text-sm font-medium text-gray-900">2 Cột</span>
                      </button>
                    </div>
                  </div>

                  {/* Color */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Palette className="h-4 w-4" />
                      Màu sắc
                    </h3>
                    <ColorPicker value={primaryColor} onChange={setPrimaryColor} />
                  </div>

                  {/* Font Size */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Type className="h-4 w-4" />
                      Cỡ chữ
                    </h3>
                    <div className="space-y-2">
                      {[
                        { value: "small", label: "Nhỏ" },
                        { value: "medium", label: "Vừa" },
                        { value: "large", label: "Lớn" },
                      ].map((size) => (
                        <button
                          key={size.value}
                          onClick={() => setFontSize(size.value)}
                          className={`w-full text-left px-3 py-2 rounded-lg border transition-all ${
                            fontSize === size.value
                              ? "border-blue-600 bg-blue-50 text-blue-700 font-medium"
                              : "border-gray-200 hover:border-gray-300 text-gray-700"
                          }`}
                        >
                          {size.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Spacing */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4">Khoảng cách</h3>
                    <div className="space-y-2">
                      {[
                        { value: "compact", label: "Chặt" },
                        { value: "normal", label: "Bình thường" },
                        { value: "loose", label: "Rộng" },
                      ].map((space) => (
                        <button
                          key={space.value}
                          onClick={() => setSpacing(space.value)}
                          className={`w-full text-left px-3 py-2 rounded-lg border transition-all ${
                            spacing === space.value
                              ? "border-blue-600 bg-blue-50 text-blue-700 font-medium"
                              : "border-gray-200 hover:border-gray-300 text-gray-700"
                          }`}
                        >
                          {space.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Grid Controls */}
            {layout === "grid" && (
              <Card className="border border-gray-200 bg-white rounded-lg">
                <CardContent className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Grid3x3 className="h-4 w-4" />
                    Grid Builder
                  </h3>
                  
                  {/* Grid Gap Control */}
                  <div className="mb-4">
                    <label className="text-xs font-medium text-gray-700 mb-2 block">
                      Khoảng cách: {gridGap}px
                    </label>
                    <input
                      type="range"
                      min="8"
                      max="32"
                      value={gridGap}
                      onChange={(e) => setGridGap(parseInt(e.target.value))}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => addRow(1)}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Thêm hàng 1 cột
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => addRow(2)}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Thêm hàng 2 cột
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => addRow(3)}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Thêm hàng 3 cột
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => addRow(4)}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Thêm hàng 4 cột
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Add Sections */}
            <Card className="border border-gray-200 bg-white rounded-lg">
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Thêm phần
                </h3>
                <div className="space-y-2">
                  {availableSections.map((section) => {
                    const Icon = section.icon;
                    const exists = sections.some((s) => s.type === section.type);
                    return (
                      <button
                        key={section.type}
                        onClick={() => !exists && addSection(section.type)}
                        disabled={exists}
                        className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-all ${
                          exists
                            ? "border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed"
                            : "border-gray-200 hover:border-blue-500 hover:bg-blue-50"
                        }`}
                      >
                        <Icon className="h-4 w-4 text-gray-600" />
                        <span className="text-sm font-medium text-gray-900">{section.label}</span>
                        {exists && (
                          <Badge variant="secondary" className="ml-auto text-xs">
                            Đã thêm
                          </Badge>
                        )}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Section Editor Panel */}
            {showSectionEditor && selectedSectionId && (
              <Card className="border border-gray-200 bg-white rounded-lg">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                      <Sliders className="h-4 w-4" />
                      Tùy biến Section
                    </h3>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => {
                        setShowSectionEditor(false);
                        setSelectedSectionId(null);
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  {(() => {
                    const section = sections.find((s) => s.id === selectedSectionId);
                    if (!section) return null;
                    return (
                      <div className="max-h-[600px] overflow-y-auto">
                        <SectionStyleEditor
                          section={section}
                          onUpdateStyle={(style) => updateSectionStyle(selectedSectionId, style)}
                          primaryColor={primaryColor}
                        />
                      </div>
                    );
                  })()}
                </CardContent>
              </Card>
            )}

            {/* Cell Style Quick Editor */}
            {layout === "grid" && (
              <Card className="border border-gray-200 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow m-4">
                <CardContent className="p-4">
                  <h3 className="text-xs font-medium text-gray-700 mb-3 flex items-center gap-2">
                    <Palette className="h-3.5 w-3.5" />
                    Màu sắc Cell
                  </h3>
                  <p className="text-xs text-gray-500 mb-3">
                    Click vào icon <Palette className="h-3 w-3 inline" /> trên cell để tùy biến
                  </p>
                  <div className="space-y-2">
                    <div>
                      <label className="text-xs text-gray-600 mb-1 block">Màu nền mặc định cho cell mới</label>
                      <div className="flex items-center gap-2">
                        <ColorPicker
                          value={primaryColor}
                          onChange={setPrimaryColor}
                        />
                        <Input
                          type="text"
                          value={primaryColor}
                          onChange={(e) => setPrimaryColor(e.target.value)}
                          className="flex-1 text-xs"
                          placeholder="#ffffff"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Sections List - Draggable */}
            <Card className="border border-gray-200 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    <Layers className="h-4 w-4 text-gray-600" />
                    Các phần
                  </h3>
                  {layout === "grid" && unusedSections.length > 0 && (
                    <Badge variant="secondary" className="text-xs">
                      {unusedSections.length} section
                    </Badge>
                  )}
                </div>
                {layout === "grid" ? (
                  unusedSections.length > 0 ? (
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragStart={handleDragStart}
                      onDragEnd={handleDragEnd}
                    >
                      <div className="space-y-3">
                        {                      unusedSections.map((section) => (
                        <div key={section.id} className="relative group">
                          <DraggableSection
                            section={section}
                            onDelete={() => deleteSection(section.id)}
                            onToggleVisibility={() => toggleSectionVisibility(section.id)}
                          />
                          <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 bg-white shadow-sm hover:bg-blue-50"
                              onClick={() => {
                                setSelectedSectionId(section.id);
                                setShowSectionEditor(true);
                              }}
                              title="Tùy biến"
                            >
                              <Sliders className="h-3.5 w-3.5 text-blue-600" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 bg-white shadow-sm hover:bg-green-50"
                              onClick={() => duplicateSection(section.id)}
                              title="Nhân đôi"
                            >
                              <Copy className="h-3.5 w-3.5 text-green-600" />
                            </Button>
                          </div>
                        </div>
                      ))}
                      </div>
                    </DndContext>
                  ) : (
                    <div className="text-center py-8 text-gray-400">
                      <p className="text-sm mb-2">Tất cả sections đã được sử dụng</p>
                      <p className="text-xs">Kéo sections từ grid để thêm lại vào đây</p>
                    </div>
                  )
                ) : (
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext
                      items={sections.map((s) => s.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="space-y-3">
                        {sections.map((section) => (
                          <SortableSection
                            key={section.id}
                            section={section}
                            onEdit={() => {}}
                            onDelete={() => deleteSection(section.id)}
                            onToggleVisibility={() => toggleSectionVisibility(section.id)}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                )}
              </CardContent>
            </Card>
          </div>
        </motion.div>
          </>
        )}

        {/* Resizable Divider */}
        {sidebarVisible && (
          <ResizableDivider onResize={handleResize} />
        )}

        {/* Main Content Area - Enhanced */}
        <div className={`flex-1 overflow-auto transition-all duration-300 ${sidebarVisible ? '' : 'ml-0'} ${
          isDarkMode 
            ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900" 
            : "bg-gradient-to-br from-gray-50 via-white to-gray-50"
        }`}>
          {/* Floating Sidebar Toggle (when sidebar is hidden) */}
          {!sidebarVisible && (
            <div className="fixed left-4 top-20 z-40">
              <Button
                variant="default"
                size="icon"
                onClick={() => setSidebarVisible(true)}
                className="h-10 w-10 rounded-full shadow-lg hover:shadow-xl transition-all bg-white hover:bg-gray-50 border border-gray-200"
                title="Hiện sidebar"
              >
                <PanelRight className="h-5 w-5 text-gray-700" />
              </Button>
            </div>
          )}
          
          <div className="container mx-auto p-4 sm:p-6 lg:p-8">
            {/* Preview Container */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              data-cv-preview
              className={`mx-auto shadow-2xl rounded-xl overflow-hidden transition-all duration-500 hover:shadow-3xl ${
                isDarkMode 
                  ? "bg-gray-800 border-gray-700" 
                  : "bg-white border-gray-200"
              } border`}
              style={{
                maxWidth: "210mm",
                width: "100%",
                minHeight: "297mm", // A4 height
                boxShadow: isDarkMode 
                  ? "0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.3)"
                  : "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
              }}
            >
              {/* CV Content with A4 padding */}
              <div 
                className="bg-white"
                style={{
                  padding: "15mm", // 15mm padding chuẩn A4
                  minHeight: "calc(297mm - 30mm)", // A4 height minus padding
                }}
              >
                  {layout === "grid" ? (
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragStart={handleDragStart}
                      onDragEnd={handleDragEnd}
                    >
                      <div 
                        className="space-y-6"
                        style={{ 
                          gap: `${gridGap}px`,
                          ...(showGridLines && {
                            backgroundImage: `linear-gradient(to right, #e5e7eb 1px, transparent 1px),
                                            linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)`,
                            backgroundSize: `${gridGap}px ${gridGap}px`,
                          })
                        }}
                      >
                        {gridRows.map((row) => (
                          <GridRowComponent
                            key={row.id}
                            row={row}
                            sections={sections}
                            onRemoveRow={() => removeRow(row.id)}
                            onAddColumn={() => addColumn(row.id)}
                            onRemoveColumn={() => removeColumn(row.id)}
                            onCellChange={updateCell}
                            onSectionDrop={handleSectionDrop}
                            primaryColor={primaryColor}
                            editingField={editingField}
                            onEditField={(sectionId, field, index) => setEditingField({ sectionId, field, index })}
                            onUpdateField={updateField}
                            onCancelEdit={() => setEditingField(null)}
                            addItemToSection={addItemToSection}
                            onSelectSection={(sectionId) => {
                              setSelectedSectionId(sectionId);
                              setShowSectionEditor(true);
                            }}
                            onDuplicateSection={duplicateSection}
                            onUpdateCellStyle={updateCellStyle}
                            onUpdateCellSpan={updateCellSpan}
                            gridGap={gridGap}
                          />
                        ))}
                        <Button
                          variant="outline"
                          className="w-full border-dashed"
                          onClick={() => addRow(2)}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Thêm hàng mới
                        </Button>
                      </div>
                    </DndContext>
                  ) : (
                    <CVPreview
                      template={selectedTemplate}
                      layout={layout}
                      primaryColor={primaryColor}
                      fontSize={fontSize}
                      spacing={spacing}
                      sections={sections.filter((s) => s.visible)}
                      editingField={editingField}
                      onEditField={(sectionId, field, index) => setEditingField({ sectionId, field, index })}
                      onUpdateField={updateField}
                      onCancelEdit={() => setEditingField(null)}
                      addItemToSection={addItemToSection}
                    />
                  )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CVPreview({
  template,
  layout,
  primaryColor,
  fontSize,
  spacing,
  sections,
  editingField,
  onEditField,
  onUpdateField,
  onCancelEdit,
  addItemToSection,
}: {
  template: string;
  layout: LayoutType;
  primaryColor: string;
  fontSize: string;
  spacing: string;
  sections: CVSection[];
  editingField: { sectionId: string; field: string; index?: number } | null;
  onEditField: (sectionId: string, field: string, index?: number) => void;
  onUpdateField: (sectionId: string, field: string, value: any, index?: number) => void;
  onCancelEdit: () => void;
  addItemToSection: (sectionId: string, defaultItem: any) => void;
}) {
  const spacingClasses = {
    compact: "space-y-4",
    normal: "space-y-6",
    loose: "space-y-8",
  };

  const sectionSpacing = spacingClasses[spacing as keyof typeof spacingClasses] || "space-y-6";
  const headerSection = sections.find((s) => s.type === "header");
  const summarySection = sections.find((s) => s.type === "summary");
  const leftColumnSections = ["experience", "education", "projects"];
  const rightColumnSections = ["skills", "languages", "certifications", "references"];

  const leftSections = sections.filter((s) => leftColumnSections.includes(s.type));
  const rightSections = sections.filter((s) => rightColumnSections.includes(s.type));

  const isEditing = (sectionId: string, field: string, index?: number) => {
    return editingField?.sectionId === sectionId && 
           editingField?.field === field && 
           editingField?.index === index;
  };

  const EditableText = ({ 
    sectionId, 
    field, 
    value, 
    placeholder, 
    className = "",
    index,
    multiline = false 
  }: { 
    sectionId: string; 
    field: string; 
    value: string; 
    placeholder: string;
    className?: string;
    index?: number;
    multiline?: boolean;
  }) => {
    const [localValue, setLocalValue] = useState(value || "");
    const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

    useEffect(() => {
      if (isEditing(sectionId, field, index) && inputRef.current) {
        inputRef.current.focus();
        if (inputRef.current instanceof HTMLInputElement) {
          inputRef.current.select();
        }
      }
    }, [editingField]);

    useEffect(() => {
      setLocalValue(value || "");
    }, [value]);

    if (isEditing(sectionId, field, index)) {
      const handleBlur = () => {
        onUpdateField(sectionId, field, localValue, index);
        onCancelEdit();
      };

      const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !multiline) {
          e.preventDefault();
          handleBlur();
        } else if (e.key === "Escape") {
          setLocalValue(value || "");
          onCancelEdit();
        }
      };

      if (multiline) {
        return (
          <Textarea
            ref={inputRef as any}
            value={localValue}
            onChange={(e) => setLocalValue(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className={`min-h-[60px] ${className}`}
            placeholder={placeholder}
          />
        );
      }

      return (
        <Input
          ref={inputRef as any}
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className={className}
          placeholder={placeholder}
        />
      );
    }

    return (
      <span
        onClick={() => onEditField(sectionId, field, index)}
        className={`cursor-text hover:bg-blue-50 px-1 py-0.5 rounded transition-colors ${className} ${
          !value ? "text-gray-400 italic" : ""
        }`}
      >
        {value || placeholder}
      </span>
    );
  };

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : { r: 37, g: 99, b: 235 };
  };

  const rgb = hexToRgb(primaryColor);
  const primaryColorStyle = { color: primaryColor };
  const primaryLightBgStyle = { backgroundColor: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1)` };
  const primaryBgStyle = { backgroundColor: primaryColor };

  return (
    <div className={sectionSpacing} style={{ color: "#1f2937" }}>
      {/* Header */}
      {headerSection && (
        <div className="text-center border-b-2 pb-6 mb-6" style={{ borderColor: primaryColor }}>
          <div
            style={{
              color: headerSection.style?.titleColor || primaryColor,
            }}
            className={`${fontSize === "small" ? "text-2xl" : fontSize === "large" ? "text-4xl" : "text-3xl"} font-bold mb-2 block tracking-tight`}
          >
            <EditableText
              sectionId={headerSection.id}
              field="fullName"
              value={headerSection.data.fullName || ""}
              placeholder="Họ và tên"
            />
          </div>
          <div
            style={{
              color: headerSection.style?.subtitleColor || "#6b7280",
            }}
            className={`${fontSize === "small" ? "text-base" : fontSize === "large" ? "text-xl" : "text-lg"} mb-4 block font-medium`}
          >
            <EditableText
              sectionId={headerSection.id}
              field="title"
              value={headerSection.data.title || ""}
              placeholder="Chức danh"
            />
          </div>
          <div 
            className="flex flex-wrap items-center justify-center gap-4 text-sm"
            style={{
              color: headerSection.style?.textColor || "#6b7280",
            }}
          >
            {[
              { icon: Mail, field: "email", placeholder: "email@example.com" },
              { icon: Phone, field: "phone", placeholder: "0123 456 789" },
              { icon: MapPin, field: "address", placeholder: "Địa chỉ" },
              { icon: Linkedin, field: "linkedin", placeholder: "LinkedIn" },
              { icon: Globe, field: "website", placeholder: "Website" },
            ].map(({ icon: Icon, field, placeholder }) => {
              const accentRgb = headerSection.style?.accentColor 
                ? hexToRgb(headerSection.style.accentColor)
                : hexToRgb(primaryColor);
              const accentColor = headerSection.style?.accentColor || primaryColor;
              return (
                <div key={field} className="flex items-center gap-1.5">
                  <div 
                    className="p-1.5 rounded-full" 
                    style={{
                      backgroundColor: `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.1)`,
                    }}
                  >
                    <Icon 
                      className="h-3.5 w-3.5" 
                      style={{ color: accentColor }} 
                    />
                  </div>
                  <EditableText
                    sectionId={headerSection.id}
                    field={field}
                    value={headerSection.data[field] || ""}
                    placeholder={placeholder}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Summary */}
      {summarySection && (() => {
        const summaryRgb = summarySection.style?.accentColor 
          ? hexToRgb(summarySection.style.accentColor)
          : hexToRgb(primaryColor);
        const summaryAccent = summarySection.style?.accentColor || primaryColor;
        return (
          <div 
            className="p-4 rounded-lg" 
            style={{
              backgroundColor: summarySection.style?.backgroundColor 
                || `rgba(${summaryRgb.r}, ${summaryRgb.g}, ${summaryRgb.b}, 0.1)`,
              ...(summarySection.style?.borderRadius && { borderRadius: `${summarySection.style.borderRadius}px` }),
            }}
          >
            <h2 
              className="text-lg font-bold mb-3 uppercase tracking-wider"
              style={{
                color: summarySection.style?.titleColor || summaryAccent,
              }}
            >
              Tóm tắt
            </h2>
            <div
              style={{
                color: summarySection.style?.textColor || "#374151",
              }}
              className="leading-relaxed block min-h-[80px] text-sm"
            >
              <EditableText
                sectionId={summarySection.id}
                field="content"
                value={summarySection.data.content || ""}
                placeholder="Viết một đoạn tóm tắt về bản thân..."
                multiline
              />
            </div>
          </div>
        );
      })()}

      {/* Content Layout */}
      {layout === "two-column" ? (
        <div className="grid grid-cols-2 gap-8">
          <div className={sectionSpacing}>
            {leftSections.map((section) => (
              <SectionPreview
                key={section.id}
                section={section}
                editingField={editingField}
                onEditField={onEditField}
                onUpdateField={onUpdateField}
                onCancelEdit={onCancelEdit}
                EditableText={EditableText}
                addItemToSection={addItemToSection}
                primaryColor={primaryColor}
                primaryColorStyle={primaryColorStyle}
                primaryLightBgStyle={primaryLightBgStyle}
                primaryBgStyle={primaryBgStyle}
              />
            ))}
          </div>
          <div className={sectionSpacing}>
            {rightSections.map((section) => (
              <SectionPreview
                key={section.id}
                section={section}
                editingField={editingField}
                onEditField={onEditField}
                onUpdateField={onUpdateField}
                onCancelEdit={onCancelEdit}
                EditableText={EditableText}
                addItemToSection={addItemToSection}
                primaryColor={primaryColor}
                primaryColorStyle={primaryColorStyle}
                primaryLightBgStyle={primaryLightBgStyle}
                primaryBgStyle={primaryBgStyle}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className={sectionSpacing}>
          {sections
            .filter((s) => s.type !== "header" && s.type !== "summary")
            .map((section) => (
              <SectionPreview
                key={section.id}
                section={section}
                editingField={editingField}
                onEditField={onEditField}
                onUpdateField={onUpdateField}
                onCancelEdit={onCancelEdit}
                EditableText={EditableText}
                addItemToSection={addItemToSection}
                primaryColor={primaryColor}
                primaryColorStyle={primaryColorStyle}
                primaryLightBgStyle={primaryLightBgStyle}
                primaryBgStyle={primaryBgStyle}
              />
            ))}
        </div>
      )}
    </div>
  );
}

function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 37, g: 99, b: 235 };
}

// Preset Colors
const presetColors = [
  { name: "Trắng", value: "#ffffff" },
  { name: "Xám nhạt", value: "#f3f4f6" },
  { name: "Xám", value: "#6b7280" },
  { name: "Đen", value: "#1f2937" },
  { name: "Xanh dương", value: "#2563eb" },
  { name: "Xanh lá", value: "#10b981" },
  { name: "Đỏ", value: "#ef4444" },
  { name: "Vàng", value: "#f59e0b" },
  { name: "Tím", value: "#8b5cf6" },
  { name: "Hồng", value: "#ec4899" },
  { name: "Cam", value: "#f97316" },
  { name: "Xanh cyan", value: "#06b6d4" },
];

// Color Picker with Presets Component
function AdvancedColorPicker({
  label,
  value,
  onChange,
  showPresets = true,
}: {
  label: string;
  value: string;
  onChange: (color: string) => void;
  showPresets?: boolean;
}) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-700 mb-2 block">{label}</label>
      <div className="flex items-center gap-2 mb-2">
        <div className="relative">
          <ColorPicker
            value={value || "#ffffff"}
            onChange={onChange}
          />
          <div
            className="w-8 h-8 rounded border-2 border-gray-300 cursor-pointer"
            style={{ backgroundColor: value || "#ffffff" }}
            onClick={() => {
              const input = document.createElement("input");
              input.type = "color";
              input.value = value || "#ffffff";
              input.onchange = (e) => onChange((e.target as HTMLInputElement).value);
              input.click();
            }}
          />
        </div>
        <Input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 text-xs"
          placeholder="#ffffff"
        />
      </div>
      {showPresets && (
        <div className="flex flex-wrap gap-1.5">
          {presetColors.map((preset) => (
            <button
              key={preset.value}
              onClick={() => onChange(preset.value)}
              className={`w-6 h-6 rounded border-2 transition-all ${
                value === preset.value ? "border-blue-600 scale-110" : "border-gray-300 hover:border-gray-400"
              }`}
              style={{ backgroundColor: preset.value }}
              title={preset.name}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Section Style Editor Component
function SectionStyleEditor({
  section,
  onUpdateStyle,
  primaryColor,
}: {
  section: CVSection;
  onUpdateStyle: (style: Partial<SectionStyle>) => void;
  primaryColor: string;
}) {
  const style = section.style || {};
  const [activeTab, setActiveTab] = useState<"colors" | "typography" | "spacing" | "border" | "effects">("colors");

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-gray-200">
        {[
          { id: "colors", label: "Màu sắc", icon: Palette },
          { id: "typography", label: "Chữ", icon: Type },
          { id: "spacing", label: "Khoảng cách", icon: Layers },
          { id: "border", label: "Viền", icon: Grid3x3 },
          { id: "effects", label: "Hiệu ứng", icon: Sparkles },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1 px-3 py-2 text-xs font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-600 hover:text-gray-900"
              }`}
            >
              <Icon className="h-3 w-3" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Colors Tab */}
      {activeTab === "colors" && (
        <div className="space-y-4">
          <AdvancedColorPicker
            label="Màu nền"
            value={style.backgroundColor || ""}
            onChange={(color) => onUpdateStyle({ backgroundColor: color })}
          />

          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">Gradient (tùy chọn)</label>
            <Input
              type="text"
              value={style.backgroundGradient || ""}
              onChange={(e) => onUpdateStyle({ backgroundGradient: e.target.value })}
              className="text-xs"
              placeholder="linear-gradient(90deg, #fff 0%, #f0f0f0 100%)"
            />
            <p className="text-xs text-gray-500 mt-1">Để trống nếu không dùng gradient</p>
          </div>

          <AdvancedColorPicker
            label="Màu chữ chính"
            value={style.textColor || ""}
            onChange={(color) => onUpdateStyle({ textColor: color })}
          />

          <AdvancedColorPicker
            label="Màu tiêu đề"
            value={style.titleColor || ""}
            onChange={(color) => onUpdateStyle({ titleColor: color })}
          />

          <AdvancedColorPicker
            label="Màu phụ đề"
            value={style.subtitleColor || ""}
            onChange={(color) => onUpdateStyle({ subtitleColor: color })}
          />

          <AdvancedColorPicker
            label="Màu liên kết"
            value={style.linkColor || ""}
            onChange={(color) => onUpdateStyle({ linkColor: color })}
          />

          <AdvancedColorPicker
            label="Màu nhấn (Accent)"
            value={style.accentColor || ""}
            onChange={(color) => onUpdateStyle({ accentColor: color })}
          />
        </div>
      )}

      {/* Typography Tab */}
      {activeTab === "typography" && (
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">Font Family</label>
            <select
              value={style.fontFamily || "inherit"}
              onChange={(e) => onUpdateStyle({ fontFamily: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg"
            >
              <option value="inherit">Mặc định</option>
              <option value="Arial, sans-serif">Arial</option>
              <option value="'Times New Roman', serif">Times New Roman</option>
              <option value="'Courier New', monospace">Courier New</option>
              <option value="Georgia, serif">Georgia</option>
              <option value="Verdana, sans-serif">Verdana</option>
              <option value="'Helvetica Neue', sans-serif">Helvetica Neue</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">Font Size</label>
            <select
              value={style.fontSize || "medium"}
              onChange={(e) => onUpdateStyle({ fontSize: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg"
            >
              <option value="small">Nhỏ (12px)</option>
              <option value="medium">Vừa (14px)</option>
              <option value="large">Lớn (16px)</option>
              <option value="xlarge">Rất lớn (18px)</option>
              <option value="xxlarge">Cực lớn (20px)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">Title Font Size</label>
            <select
              value={style.titleFontSize || "large"}
              onChange={(e) => onUpdateStyle({ titleFontSize: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg"
            >
              <option value="small">Nhỏ (14px)</option>
              <option value="medium">Vừa (16px)</option>
              <option value="large">Lớn (18px)</option>
              <option value="xlarge">Rất lớn (20px)</option>
              <option value="xxlarge">Cực lớn (24px)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">Font Weight</label>
            <select
              value={style.fontWeight || "normal"}
              onChange={(e) => onUpdateStyle({ fontWeight: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg"
            >
              <option value="normal">Normal (400)</option>
              <option value="medium">Medium (500)</option>
              <option value="semibold">Semibold (600)</option>
              <option value="bold">Bold (700)</option>
              <option value="extrabold">Extra Bold (800)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">Title Font Weight</label>
            <select
              value={style.titleFontWeight || "bold"}
              onChange={(e) => onUpdateStyle({ titleFontWeight: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg"
            >
              <option value="normal">Normal (400)</option>
              <option value="medium">Medium (500)</option>
              <option value="semibold">Semibold (600)</option>
              <option value="bold">Bold (700)</option>
              <option value="extrabold">Extra Bold (800)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">Line Height: {style.lineHeight || 1.5}</label>
            <input
              type="range"
              min="1"
              max="3"
              step="0.1"
              value={style.lineHeight || 1.5}
              onChange={(e) => onUpdateStyle({ lineHeight: parseFloat(e.target.value) })}
              className="w-full"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">Letter Spacing: {style.letterSpacing || 0}px</label>
            <input
              type="range"
              min="0"
              max="5"
              step="0.1"
              value={style.letterSpacing || 0}
              onChange={(e) => onUpdateStyle({ letterSpacing: parseFloat(e.target.value) })}
              className="w-full"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">Căn chỉnh</label>
            <div className="flex items-center gap-2">
              <Button
                variant={style.textAlign === "left" ? "default" : "outline"}
                size="sm"
                onClick={() => onUpdateStyle({ textAlign: "left" })}
                className="flex-1"
              >
                <AlignLeft className="h-4 w-4" />
              </Button>
              <Button
                variant={style.textAlign === "center" ? "default" : "outline"}
                size="sm"
                onClick={() => onUpdateStyle({ textAlign: "center" })}
                className="flex-1"
              >
                <AlignCenter className="h-4 w-4" />
              </Button>
              <Button
                variant={style.textAlign === "right" ? "default" : "outline"}
                size="sm"
                onClick={() => onUpdateStyle({ textAlign: "right" })}
                className="flex-1"
              >
                <AlignRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Spacing Tab */}
      {activeTab === "spacing" && (
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">
              Padding: {style.padding || 0}px
            </label>
            <input
              type="range"
              min="0"
              max="60"
              value={style.padding || 0}
              onChange={(e) => onUpdateStyle({ padding: parseInt(e.target.value) })}
              className="w-full"
            />
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div>
                <label className="text-xs text-gray-600 mb-1 block">Top: {style.paddingTop || 0}px</label>
                <input
                  type="range"
                  min="0"
                  max="60"
                  value={style.paddingTop || 0}
                  onChange={(e) => onUpdateStyle({ paddingTop: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 mb-1 block">Bottom: {style.paddingBottom || 0}px</label>
                <input
                  type="range"
                  min="0"
                  max="60"
                  value={style.paddingBottom || 0}
                  onChange={(e) => onUpdateStyle({ paddingBottom: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 mb-1 block">Left: {style.paddingLeft || 0}px</label>
                <input
                  type="range"
                  min="0"
                  max="60"
                  value={style.paddingLeft || 0}
                  onChange={(e) => onUpdateStyle({ paddingLeft: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 mb-1 block">Right: {style.paddingRight || 0}px</label>
                <input
                  type="range"
                  min="0"
                  max="60"
                  value={style.paddingRight || 0}
                  onChange={(e) => onUpdateStyle({ paddingRight: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">
              Margin: {style.margin || 0}px
            </label>
            <input
              type="range"
              min="0"
              max="60"
              value={style.margin || 0}
              onChange={(e) => onUpdateStyle({ margin: parseInt(e.target.value) })}
              className="w-full"
            />
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div>
                <label className="text-xs text-gray-600 mb-1 block">Top: {style.marginTop || 0}px</label>
                <input
                  type="range"
                  min="0"
                  max="60"
                  value={style.marginTop || 0}
                  onChange={(e) => onUpdateStyle({ marginTop: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 mb-1 block">Bottom: {style.marginBottom || 0}px</label>
                <input
                  type="range"
                  min="0"
                  max="60"
                  value={style.marginBottom || 0}
                  onChange={(e) => onUpdateStyle({ marginBottom: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 mb-1 block">Left: {style.marginLeft || 0}px</label>
                <input
                  type="range"
                  min="0"
                  max="60"
                  value={style.marginLeft || 0}
                  onChange={(e) => onUpdateStyle({ marginLeft: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 mb-1 block">Right: {style.marginRight || 0}px</label>
                <input
                  type="range"
                  min="0"
                  max="60"
                  value={style.marginRight || 0}
                  onChange={(e) => onUpdateStyle({ marginRight: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Border Tab */}
      {activeTab === "border" && (
        <div className="space-y-4">
          <AdvancedColorPicker
            label="Màu viền"
            value={style.borderColor || ""}
            onChange={(color) => onUpdateStyle({ borderColor: color })}
          />

          <div className="grid grid-cols-2 gap-2">
            <AdvancedColorPicker
              label="Viền trên"
              value={style.borderTopColor || ""}
              onChange={(color) => onUpdateStyle({ borderTopColor: color })}
              showPresets={false}
            />
            <AdvancedColorPicker
              label="Viền dưới"
              value={style.borderBottomColor || ""}
              onChange={(color) => onUpdateStyle({ borderBottomColor: color })}
              showPresets={false}
            />
            <AdvancedColorPicker
              label="Viền trái"
              value={style.borderLeftColor || ""}
              onChange={(color) => onUpdateStyle({ borderLeftColor: color })}
              showPresets={false}
            />
            <AdvancedColorPicker
              label="Viền phải"
              value={style.borderRightColor || ""}
              onChange={(color) => onUpdateStyle({ borderRightColor: color })}
              showPresets={false}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">Border Style</label>
            <select
              value={style.borderStyle || "none"}
              onChange={(e) => onUpdateStyle({ borderStyle: e.target.value as any })}
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg"
            >
              <option value="none">Không có</option>
              <option value="solid">Solid</option>
              <option value="dashed">Dashed</option>
              <option value="dotted">Dotted</option>
              <option value="double">Double</option>
            </select>
          </div>

          {style.borderStyle !== "none" && (
            <>
              <div>
                <label className="text-xs font-medium text-gray-700 mb-2 block">
                  Border Width: {style.borderWidth || 1}px
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={style.borderWidth || 1}
                  onChange={(e) => onUpdateStyle({ borderWidth: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 mb-2 block">
                  Border Radius: {style.borderRadius || 0}px
                </label>
                <input
                  type="range"
                  min="0"
                  max="30"
                  value={style.borderRadius || 0}
                  onChange={(e) => onUpdateStyle({ borderRadius: parseInt(e.target.value) })}
                  className="w-full"
                />
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">Top Left: {style.borderTopLeftRadius || 0}px</label>
                    <input
                      type="range"
                      min="0"
                      max="30"
                      value={style.borderTopLeftRadius || 0}
                      onChange={(e) => onUpdateStyle({ borderTopLeftRadius: parseInt(e.target.value) })}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">Top Right: {style.borderTopRightRadius || 0}px</label>
                    <input
                      type="range"
                      min="0"
                      max="30"
                      value={style.borderTopRightRadius || 0}
                      onChange={(e) => onUpdateStyle({ borderTopRightRadius: parseInt(e.target.value) })}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">Bottom Left: {style.borderBottomLeftRadius || 0}px</label>
                    <input
                      type="range"
                      min="0"
                      max="30"
                      value={style.borderBottomLeftRadius || 0}
                      onChange={(e) => onUpdateStyle({ borderBottomLeftRadius: parseInt(e.target.value) })}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">Bottom Right: {style.borderBottomRightRadius || 0}px</label>
                    <input
                      type="range"
                      min="0"
                      max="30"
                      value={style.borderBottomRightRadius || 0}
                      onChange={(e) => onUpdateStyle({ borderBottomRightRadius: parseInt(e.target.value) })}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Effects Tab */}
      {activeTab === "effects" && (
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">Box Shadow</label>
            <Input
              type="text"
              value={style.boxShadow || ""}
              onChange={(e) => onUpdateStyle({ boxShadow: e.target.value })}
              className="text-xs"
              placeholder="0 2px 4px rgba(0,0,0,0.1)"
            />
            <p className="text-xs text-gray-500 mt-1">VD: 0 2px 4px rgba(0,0,0,0.1)</p>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">
              Opacity: {style.opacity !== undefined ? style.opacity : 1}
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={style.opacity !== undefined ? style.opacity : 1}
              onChange={(e) => onUpdateStyle({ opacity: parseFloat(e.target.value) })}
              className="w-full"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">Transform</label>
            <Input
              type="text"
              value={style.transform || ""}
              onChange={(e) => onUpdateStyle({ transform: e.target.value })}
              className="text-xs"
              placeholder="scale(1.05) rotate(2deg)"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">Custom CSS</label>
            <Textarea
              value={style.customCSS || ""}
              onChange={(e) => onUpdateStyle({ customCSS: e.target.value })}
              className="text-xs font-mono min-h-[100px]"
              placeholder=".custom-class { ... }"
            />
            <p className="text-xs text-gray-500 mt-1">CSS tùy chỉnh cho section này</p>
          </div>
        </div>
      )}
    </div>
  );
}

function SectionPreview({
  section,
  editingField,
  onEditField,
  onUpdateField,
  onCancelEdit,
  EditableText,
  addItemToSection,
  primaryColor,
  primaryColorStyle,
  primaryLightBgStyle,
  primaryBgStyle,
}: any) {
  const isEditing = (field: string, index?: number) => {
    return editingField?.sectionId === section.id && 
           editingField?.field === field && 
           editingField?.index === index;
  };

  // Use section's custom colors if available
  const sectionAccentColor = section.style?.accentColor || primaryColor;
  const sectionTextColor = section.style?.textColor;
  const sectionTitleColor = section.style?.titleColor || sectionAccentColor;
  const sectionSubtitleColor = section.style?.subtitleColor;
  const sectionLinkColor = section.style?.linkColor || sectionAccentColor;
  
  const sectionRgb = hexToRgb(sectionAccentColor);
  
  const sectionPrimaryColorStyle = {
    color: sectionAccentColor,
    borderColor: sectionAccentColor,
  };
  const sectionPrimaryBgStyle = {
    backgroundColor: sectionAccentColor,
  };
  const sectionPrimaryLightBgStyle = {
    backgroundColor: `rgba(${sectionRgb.r}, ${sectionRgb.g}, ${sectionRgb.b}, 0.1)`,
  };

  return (
    <div>
      <h2 
        className="text-lg font-bold mb-4 uppercase tracking-wider border-b-2 pb-2"
        style={{ 
          color: sectionTitleColor,
          borderColor: section.style?.accentColor || section.style?.borderBottomColor || sectionAccentColor,
          ...(section.style?.titleFontSize && {
            fontSize: section.style.titleFontSize === "small" ? "14px" :
                     section.style.titleFontSize === "medium" ? "16px" :
                     section.style.titleFontSize === "large" ? "18px" :
                     section.style.titleFontSize === "xlarge" ? "20px" : "24px",
          }),
          ...(section.style?.titleFontWeight && { fontWeight: section.style.titleFontWeight }),
        }}
      >
        {section.title}
      </h2>
      
      {section.type === "experience" && (
        <div className="space-y-5">
          {section.data?.map((exp: any, index: number) => (
            <div key={index} className="relative group">
              <div className="flex gap-4">
                <div 
                  className="w-1 rounded-full flex-shrink-0"
                  style={primaryBgStyle}
                />
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 mb-1">
                    <EditableText
                      sectionId={section.id}
                      field="position"
                      value={exp.position || ""}
                      placeholder="Vị trí"
                      index={index}
                      className="font-bold"
                    />
                  </h3>
                  <div className="flex items-center gap-2 mb-2">
                    <p className="text-gray-700 font-medium text-sm">
                      <EditableText
                        sectionId={section.id}
                        field="company"
                        value={exp.company || ""}
                        placeholder="Công ty"
                        index={index}
                      />
                    </p>
                    <span className="text-gray-400">•</span>
                    <p className="text-gray-500 text-xs">
                      <EditableText
                        sectionId={section.id}
                        field="period"
                        value={exp.period || ""}
                        placeholder="Thời gian"
                        index={index}
                      />
                    </p>
                  </div>
                  <EditableText
                    sectionId={section.id}
                    field="description"
                    value={exp.description || ""}
                    placeholder="Mô tả công việc..."
                    index={index}
                    multiline
                    className="text-gray-700 text-sm leading-relaxed block min-h-[60px]"
                  />
                </div>
              </div>
            </div>
          ))}
          <button
            onClick={() => addItemToSection(section.id, { company: "", position: "", period: "", description: "" })}
            className="cv-edit-button text-sm font-medium flex items-center gap-1.5 mt-3 px-3 py-1.5 rounded-lg transition-colors hover:opacity-80"
            style={primaryLightBgStyle}
          >
            <Plus className="h-4 w-4" style={primaryColorStyle} />
            <span style={primaryColorStyle}>Thêm kinh nghiệm</span>
          </button>
        </div>
      )}

      {section.type === "education" && (
        <div className="space-y-5">
          {section.data?.map((edu: any, index: number) => (
            <div key={index} className="relative">
              <div className="flex gap-4">
                <div 
                  className="w-1 rounded-full flex-shrink-0"
                  style={primaryBgStyle}
                />
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 mb-1">
                    <EditableText
                      sectionId={section.id}
                      field="degree"
                      value={edu.degree || ""}
                      placeholder="Bằng cấp"
                      index={index}
                      className="font-bold"
                    />
                  </h3>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-gray-700 font-medium text-sm">
                      <EditableText
                        sectionId={section.id}
                        field="school"
                        value={edu.school || ""}
                        placeholder="Trường học"
                        index={index}
                      />
                    </p>
                    <span className="text-gray-400">•</span>
                    <p className="text-gray-500 text-xs">
                      <EditableText
                        sectionId={section.id}
                        field="period"
                        value={edu.period || ""}
                        placeholder="Thời gian"
                        index={index}
                      />
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
          <button
            onClick={() => addItemToSection(section.id, { school: "", degree: "", period: "", description: "" })}
            className="cv-edit-button text-sm font-medium flex items-center gap-1.5 mt-3 px-3 py-1.5 rounded-lg transition-colors hover:opacity-80"
            style={sectionPrimaryLightBgStyle}
          >
            <Plus className="h-4 w-4" style={{ color: sectionAccentColor }} />
            <span style={{ color: sectionAccentColor }}>Thêm học vấn</span>
          </button>
        </div>
      )}

      {section.type === "skills" && (() => {
        const rgb = hexToRgb(primaryColor);
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {section.data?.items?.map((skill: string, index: number) => (
                <span
                  key={index}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium border-2 transition-all"
                  style={{
                    ...sectionPrimaryColorStyle,
                    borderColor: sectionAccentColor,
                    backgroundColor: sectionPrimaryLightBgStyle.backgroundColor,
                  }}
                >
                  <EditableText
                    sectionId={section.id}
                    field="items"
                    value={skill}
                    placeholder="Kỹ năng"
                    index={index}
                  />
                </span>
              ))}
            </div>
            <button
              onClick={() => {
                addItemToSection(section.id, "");
              }}
              className="cv-edit-button text-sm font-medium flex items-center gap-1.5 mt-2 px-3 py-1.5 rounded-lg transition-colors"
              style={primaryLightBgStyle}
            >
              <Plus className="h-4 w-4" style={primaryColorStyle} />
              <span style={primaryColorStyle}>Thêm kỹ năng</span>
            </button>
          </div>
        );
      })()}

      {section.type === "languages" && (
        <div className="space-y-2.5">
          {section.data?.map((lang: any, index: number) => (
            <div 
              key={index} 
              className="flex items-center justify-between p-3 rounded-lg border" 
              style={{ 
                backgroundColor: sectionPrimaryLightBgStyle.backgroundColor, 
                borderColor: `${sectionAccentColor}30`,
                ...(sectionTextColor && { color: sectionTextColor }),
              }}
            >
              <EditableText
                sectionId={section.id}
                field="language"
                value={lang.language || ""}
                placeholder="Ngôn ngữ"
                index={index}
                className="font-semibold"
                style={sectionTextColor ? { color: sectionTextColor } : {}}
              />
              <EditableText
                sectionId={section.id}
                field="level"
                value={lang.level || ""}
                placeholder="Trình độ"
                index={index}
                className="text-sm font-semibold px-2 py-1 rounded"
                style={{ 
                  color: sectionAccentColor, 
                  backgroundColor: `${sectionAccentColor}15` 
                }}
              />
            </div>
          ))}
          <button
            onClick={() => addItemToSection(section.id, { language: "", level: "" })}
            className="cv-edit-button text-sm font-medium flex items-center gap-1.5 mt-2 px-3 py-1.5 rounded-lg transition-colors hover:opacity-80"
            style={primaryLightBgStyle}
          >
            <Plus className="h-4 w-4" style={primaryColorStyle} />
            <span style={primaryColorStyle}>Thêm ngôn ngữ</span>
          </button>
        </div>
      )}

      {section.type === "certifications" && (
        <div className="space-y-3">
          {section.data?.map((cert: any, index: number) => (
            <div 
              key={index} 
              className="p-4 rounded-lg border-l-4" 
              style={{ 
                borderLeftColor: sectionAccentColor, 
                backgroundColor: `${sectionAccentColor}08`,
                ...(sectionTextColor && { color: sectionTextColor }),
              }}
            >
              <h3 
                className="font-bold mb-1"
                style={sectionTitleColor ? { color: sectionTitleColor } : {}}
              >
                <EditableText
                  sectionId={section.id}
                  field="name"
                  value={cert.name || ""}
                  placeholder="Tên chứng chỉ"
                  index={index}
                />
              </h3>
              <p 
                className="text-sm mb-1"
                style={sectionSubtitleColor ? { color: sectionSubtitleColor } : { color: "#6b7280" }}
              >
                <EditableText
                  sectionId={section.id}
                  field="issuer"
                  value={cert.issuer || ""}
                  placeholder="Tổ chức cấp"
                  index={index}
                />
              </p>
              <p className="text-xs font-semibold mt-1" style={{ color: sectionAccentColor }}>
                <EditableText
                  sectionId={section.id}
                  field="date"
                  value={cert.date || ""}
                  placeholder="Ngày cấp"
                  index={index}
                />
              </p>
            </div>
          ))}
          <button
            onClick={() => addItemToSection(section.id, { name: "", issuer: "", date: "" })}
            className="cv-edit-button text-sm font-medium flex items-center gap-1.5 mt-2 px-3 py-1.5 rounded-lg transition-colors hover:opacity-80"
            style={primaryLightBgStyle}
          >
            <Plus className="h-4 w-4" style={primaryColorStyle} />
            <span style={primaryColorStyle}>Thêm chứng chỉ</span>
          </button>
        </div>
      )}

      {section.type === "projects" && (
        <div className="space-y-3">
          {section.data?.map((project: any, index: number) => (
            <div 
              key={index} 
              className="p-4 rounded-lg border-l-4" 
              style={{ 
                borderLeftColor: sectionAccentColor, 
                backgroundColor: `${sectionAccentColor}08`,
                ...(sectionTextColor && { color: sectionTextColor }),
              }}
            >
              <h3 
                className="font-bold mb-2"
                style={sectionTitleColor ? { color: sectionTitleColor } : {}}
              >
                <EditableText
                  sectionId={section.id}
                  field="name"
                  value={project.name || ""}
                  placeholder="Tên dự án"
                  index={index}
                />
              </h3>
              <EditableText
                sectionId={section.id}
                field="description"
                value={project.description || ""}
                placeholder="Mô tả dự án..."
                index={index}
                multiline
                className="text-sm mb-2 block min-h-[60px] leading-relaxed"
                style={sectionTextColor ? { color: sectionTextColor } : { color: "#374151" }}
              />
              <p className="text-xs font-semibold mt-1" style={{ color: sectionAccentColor }}>
                <EditableText
                  sectionId={section.id}
                  field="technologies"
                  value={project.technologies || ""}
                  placeholder="Công nghệ sử dụng"
                  index={index}
                />
              </p>
            </div>
          ))}
          <button
            onClick={() => addItemToSection(section.id, { name: "", description: "", technologies: "" })}
            className="cv-edit-button text-sm font-medium flex items-center gap-1.5 mt-2 px-3 py-1.5 rounded-lg transition-colors hover:opacity-80"
            style={primaryLightBgStyle}
          >
            <Plus className="h-4 w-4" style={primaryColorStyle} />
            <span style={primaryColorStyle}>Thêm dự án</span>
          </button>
        </div>
      )}

      {section.type === "references" && (
        <div className="space-y-3">
          {section.data?.map((ref: any, index: number) => (
            <div 
              key={index} 
              className="p-4 rounded-lg border-l-4" 
              style={{ 
                borderLeftColor: sectionAccentColor, 
                backgroundColor: `${sectionAccentColor}08`,
                ...(sectionTextColor && { color: sectionTextColor }),
              }}
            >
              <h3 
                className="font-bold mb-1"
                style={sectionTitleColor ? { color: sectionTitleColor } : {}}
              >
                <EditableText
                  sectionId={section.id}
                  field="name"
                  value={ref.name || ""}
                  placeholder="Họ và tên"
                  index={index}
                />
              </h3>
              <p 
                className="text-sm mb-1"
                style={sectionSubtitleColor ? { color: sectionSubtitleColor } : { color: "#6b7280" }}
              >
                <EditableText
                  sectionId={section.id}
                  field="position"
                  value={ref.position || ""}
                  placeholder="Vị trí"
                  index={index}
                /> tại{" "}
                <EditableText
                  sectionId={section.id}
                  field="company"
                  value={ref.company || ""}
                  placeholder="Công ty"
                  index={index}
                />
              </p>
              <p className="text-xs font-semibold mt-1" style={{ color: sectionLinkColor }}>
                <EditableText
                  sectionId={section.id}
                  field="contact"
                  value={ref.contact || ""}
                  placeholder="Liên hệ"
                  index={index}
                />
              </p>
            </div>
          ))}
          <button
            onClick={() => addItemToSection(section.id, { name: "", position: "", company: "", contact: "" })}
            className="cv-edit-button text-sm font-medium flex items-center gap-1.5 mt-2 px-3 py-1.5 rounded-lg transition-colors hover:opacity-80"
            style={primaryLightBgStyle}
          >
            <Plus className="h-4 w-4" style={primaryColorStyle} />
            <span style={primaryColorStyle}>Thêm người tham chiếu</span>
          </button>
        </div>
      )}
    </div>
  );
}