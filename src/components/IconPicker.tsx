"use client";

import { useState } from "react";
import * as Icons from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Search } from "lucide-react";

// Popular icons for categories
const POPULAR_ICONS = [
  "Code", "Briefcase", "GraduationCap", "Stethoscope", "Building2",
  "Palette", "Calculator", "Car", "UtensilsCrossed", "Plane",
  "TrendingUp", "FileText", "Users", "HelpCircle", "Zap",
  "Shield", "Award", "Clock", "CheckCircle", "Laptop",
  "Smartphone", "Database", "Cloud", "Server", "Network",
  "ShoppingBag", "DollarSign", "CreditCard", "PiggyBank", "TrendingDown",
  "Heart", "Activity", "Target", "BarChart", "PieChart",
  "Book", "BookOpen", "School", "User", "UserCheck",
  "Mail", "Phone", "MapPin", "Globe", "Link",
  "Image", "Video", "Music", "Film", "Camera",
  "Wrench", "Settings", "Tool", "Hammer", "Cog",
  "Home", "Hotel", "Store", "Factory", "Warehouse",
];

interface IconPickerProps {
  value?: string;
  onChange: (iconName: string) => void;
}

export default function IconPicker({ value, onChange }: IconPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  // Get icon component by name
  const getIconComponent = (iconName: string) => {
    const IconComponent = (Icons as any)[iconName];
    return IconComponent || Icons.Tag;
  };

  // Filter icons
  const allIcons = Object.keys(Icons).filter(
    (name) =>
      name[0] === name[0].toUpperCase() &&
      !name.startsWith("Icon") &&
      typeof (Icons as any)[name] !== "string"
  );

  const filteredIcons = allIcons.filter((icon) =>
    icon.toLowerCase().includes(search.toLowerCase())
  );

  const selectedIcon = value ? getIconComponent(value) : Icons.Tag;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="w-full justify-start gap-2"
        >
          {value ? (
            <>
              {(() => {
                const Icon = selectedIcon;
                return <Icon className="h-4 w-4" />;
              })()}
              <span>{value}</span>
            </>
          ) : (
            <>
              <Icons.Tag className="h-4 w-4 text-gray-400" />
              <span className="text-gray-500">Chọn icon</span>
            </>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Chọn Icon</DialogTitle>
          <DialogDescription>
            Chọn một icon từ thư viện lucide-react để hiển thị cho ngành nghề
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Tìm kiếm icon..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8"
            />
          </div>
          <div className="max-h-[500px] overflow-y-auto">
            <div className="p-2">
              {/* Popular Icons */}
              {!search && (
                <>
                  <div className="text-xs font-semibold text-gray-500 mb-2 px-2">
                    Phổ biến
                  </div>
                  <div className="grid grid-cols-8 gap-2 mb-4">
                    {POPULAR_ICONS.map((iconName) => {
                      const Icon = getIconComponent(iconName);
                      return (
                        <button
                          key={iconName}
                          onClick={() => {
                            onChange(iconName);
                            setOpen(false);
                          }}
                          className={`p-3 rounded-lg border transition-all hover:bg-gray-100 flex flex-col items-center gap-1 ${
                            value === iconName
                              ? "border-blue-500 bg-blue-50"
                              : "border-gray-200"
                          }`}
                          title={iconName}
                        >
                          <Icon className="h-5 w-5" />
                          <span className="text-xs text-gray-600 truncate w-full text-center">{iconName}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="border-t my-2" />
                </>
              )}

              {/* All Icons */}
              <div className="text-xs font-semibold text-gray-500 mb-2 px-2">
                {search ? "Kết quả tìm kiếm" : "Tất cả icons"}
              </div>
              <div className="grid grid-cols-8 gap-2">
                {filteredIcons.map((iconName) => {
                  const Icon = getIconComponent(iconName);
                  return (
                    <button
                      key={iconName}
                      onClick={() => {
                        onChange(iconName);
                        setOpen(false);
                      }}
                      className={`p-3 rounded-lg border transition-all hover:bg-gray-100 flex flex-col items-center gap-1 ${
                        value === iconName
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200"
                      }`}
                      title={iconName}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="text-xs text-gray-600 truncate w-full text-center">{iconName}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

