"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
import { useToast } from "@/components/providers/ToastProvider";
import { Users, Search, Filter, MoreVertical, UserCheck, UserX, Shield, Ban, CheckCircle2, Loader2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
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

interface User {
  id: number;
  full_name: string;
  email: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
}

export default function AdminUsersPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [perPage, setPerPage] = useState(20);
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  
  // Alert Dialog states
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newRole, setNewRole] = useState<string>("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadUsers();
  }, [page, perPage, search, roleFilter, statusFilter]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const filters: any = {
        page,
        per_page: perPage,
      };
      if (search) filters.search = search;
      if (roleFilter) filters.role = roleFilter;
      if (statusFilter === 'active') filters.is_active = true;
      if (statusFilter === 'blocked') filters.is_active = false;
      if (statusFilter === 'verified') filters.is_verified = true;

      const response = await adminApi.getUsers(filters);
      if (response.success && response.data) {
        // Handle both response.data.data and response.data
        const data = response.data.data || response.data;
        setUsers(data.users || []);
        setTotalPages(data.pagination?.pages || 1);
        setTotalUsers(data.pagination?.total || 0);
      } else {
        showToast.error(response.message || 'Không thể tải danh sách users');
      }
    } catch (error: any) {
      console.error('Error loading users:', error);
      showToast.error('Lỗi khi tải danh sách users: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleBlock = async () => {
    if (!selectedUser) return;
    setActionLoading(true);
    try {
      const response = await adminApi.blockUser(selectedUser.id);
      if (response.success) {
        showToast.success('Đã khóa user thành công');
        setBlockDialogOpen(false);
        setSelectedUser(null);
        await loadUsers();
      } else {
        showToast.error(response.message || 'Lỗi khi khóa user');
      }
    } catch (error: any) {
      console.error('Error blocking user:', error);
      showToast.error('Lỗi khi khóa user: ' + (error.message || 'Unknown error'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnblock = async (userId: number) => {
    setActionLoading(true);
    try {
      const response = await adminApi.unblockUser(userId);
      if (response.success) {
        showToast.success('Đã mở khóa user thành công');
        await loadUsers();
      } else {
        showToast.error(response.message || 'Lỗi khi mở khóa user');
      }
    } catch (error: any) {
      console.error('Error unblocking user:', error);
      showToast.error('Lỗi khi mở khóa user: ' + (error.message || 'Unknown error'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleChangeRole = async () => {
    if (!selectedUser || !newRole) return;
    setActionLoading(true);
    try {
      const response = await adminApi.changeUserRole(selectedUser.id, newRole);
      if (response.success) {
        showToast.success(`Đã đổi role thành ${newRole} thành công`);
        setRoleDialogOpen(false);
        setSelectedUser(null);
        setNewRole("");
        await loadUsers();
      } else {
        showToast.error(response.message || 'Lỗi khi đổi role');
      }
    } catch (error: any) {
      console.error('Error changing role:', error);
      showToast.error('Lỗi khi đổi role: ' + (error.message || 'Unknown error'));
    } finally {
      setActionLoading(false);
    }
  };

  const openBlockDialog = (user: User) => {
    setSelectedUser(user);
    setBlockDialogOpen(true);
  };

  const openRoleDialog = (user: User, role: string) => {
    setSelectedUser(user);
    setNewRole(role);
    setRoleDialogOpen(true);
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Quản lý Users</h1>
        <p className="text-gray-600">Quản lý tất cả người dùng trong hệ thống</p>
      </div>

      {/* Filters & Actions */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Tìm kiếm theo tên hoặc email..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button
                  variant={roleFilter === "" ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setRoleFilter("");
                    setPage(1);
                  }}
                >
                  Tất cả Role
                </Button>
                <Button
                  variant={roleFilter === "user" ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setRoleFilter("user");
                    setPage(1);
                  }}
                >
                  User
                </Button>
                <Button
                  variant={roleFilter === "recruiter" ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setRoleFilter("recruiter");
                    setPage(1);
                  }}
                >
                  Recruiter
                </Button>
                <Button
                  variant={roleFilter === "admin" ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setRoleFilter("admin");
                    setPage(1);
                  }}
                >
                  Admin
                </Button>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={statusFilter === "" ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setStatusFilter("");
                  setPage(1);
                }}
              >
                Tất cả Status
              </Button>
              <Button
                variant={statusFilter === "active" ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setStatusFilter("active");
                  setPage(1);
                }}
              >
                <UserCheck className="h-4 w-4 mr-1" />
                Active
              </Button>
              <Button
                variant={statusFilter === "blocked" ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setStatusFilter("blocked");
                  setPage(1);
                }}
              >
                <UserX className="h-4 w-4 mr-1" />
                Blocked
              </Button>
              <Button
                variant={statusFilter === "verified" ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setStatusFilter("verified");
                  setPage(1);
                }}
              >
                <CheckCircle2 className="h-4 w-4 mr-1" />
                Verified
              </Button>
            </div>
            {selectedUsers.length > 0 && (
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <span className="text-sm font-medium text-blue-900">
                  Đã chọn {selectedUsers.length} user(s)
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      // Bulk block
                      for (const userId of selectedUsers) {
                        try {
                          await adminApi.blockUser(userId);
                        } catch (error) {
                          console.error(`Error blocking user ${userId}:`, error);
                        }
                      }
                      showToast.success(`Đã khóa ${selectedUsers.length} user(s)`);
                      setSelectedUsers([]);
                      await loadUsers();
                    }}
                  >
                    <Ban className="h-4 w-4 mr-1" />
                    Khóa tất cả
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedUsers([])}
                  >
                    Bỏ chọn
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              Tổng số: {totalUsers.toLocaleString('vi-VN')} users
              {totalUsers > 0 && (
                <span className="text-sm font-normal text-gray-600 ml-2">
                  (Hiển thị {((page - 1) * perPage + 1).toLocaleString('vi-VN')} - {Math.min(page * perPage, totalUsers).toLocaleString('vi-VN')})
                </span>
              )}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  // Export to CSV
                  const csv = [
                    ['Tên', 'Email', 'Role', 'Status', 'Verified', 'Ngày tạo'].join(','),
                    ...users.map(u => [
                      u.full_name,
                      u.email,
                      u.role,
                      u.is_active ? 'Active' : 'Blocked',
                      u.is_verified ? 'Yes' : 'No',
                      new Date(u.created_at).toLocaleDateString('vi-VN')
                    ].join(','))
                  ].join('\n');
                  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                  const link = document.createElement('a');
                  link.href = URL.createObjectURL(blob);
                  link.download = `users_${new Date().toISOString().split('T')[0]}.csv`;
                  link.click();
                  showToast.success('Đã xuất file CSV');
                }}
              >
                <Download className="h-4 w-4 mr-1" />
                Export CSV
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto" />
              <p className="mt-2 text-gray-600">Đang tải...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              Không có user nào
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left p-4 font-semibold text-gray-700 w-12">
                      <input
                        type="checkbox"
                        checked={selectedUsers.length === users.length && users.length > 0}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedUsers(users.map(u => u.id));
                          } else {
                            setSelectedUsers([]);
                          }
                        }}
                        className="rounded border-gray-300"
                      />
                    </th>
                    <th className="text-left p-4 font-semibold text-gray-700">User</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Email</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Role</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Ngày tạo</th>
                    <th className="text-right p-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="p-4">
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedUsers([...selectedUsers, user.id]);
                            } else {
                              setSelectedUsers(selectedUsers.filter(id => id !== user.id));
                            }
                          }}
                          className="rounded border-gray-300"
                        />
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <Users className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{user.full_name}</div>
                            {user.is_verified && (
                              <Badge className="mt-1 text-xs bg-green-100 text-green-700">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Verified
                              </Badge>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-gray-600">{user.email}</td>
                      <td className="p-4">
                        <Badge
                          variant={
                            user.role === 'admin' ? 'default' :
                            user.role === 'recruiter' ? 'secondary' : 'outline'
                          }
                        >
                          {user.role}
                        </Badge>
                      </td>
                      <td className="p-4">
                        {user.is_active ? (
                          <Badge className="bg-green-100 text-green-700">
                            <UserCheck className="h-3 w-3 mr-1" />
                            Active
                          </Badge>
                        ) : (
                          <Badge className="bg-red-100 text-red-700">
                            <UserX className="h-3 w-3 mr-1" />
                            Blocked
                          </Badge>
                        )}
                      </td>
                      <td className="p-4 text-gray-600 text-sm">
                        {new Date(user.created_at).toLocaleDateString('vi-VN')}
                      </td>
                      <td className="p-4">
                        <div className="flex justify-end">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {user.is_active ? (
                                <DropdownMenuItem onClick={() => openBlockDialog(user)}>
                                  <Ban className="h-4 w-4 mr-2" />
                                  Khóa
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onClick={() => handleUnblock(user.id)} disabled={actionLoading}>
                                  <UserCheck className="h-4 w-4 mr-2" />
                                  Mở khóa
                                </DropdownMenuItem>
                              )}
                              {user.role !== 'admin' && (
                                <DropdownMenuItem onClick={() => openRoleDialog(user, 'admin')}>
                                  <Shield className="h-4 w-4 mr-2" />
                                  Đặt làm Admin
                                </DropdownMenuItem>
                              )}
                              {user.role !== 'recruiter' && (
                                <DropdownMenuItem onClick={() => openRoleDialog(user, 'recruiter')}>
                                  <Users className="h-4 w-4 mr-2" />
                                  Đặt làm Recruiter
                                </DropdownMenuItem>
                              )}
                              {user.role !== 'user' && (
                                <DropdownMenuItem onClick={() => openRoleDialog(user, 'user')}>
                                  <Users className="h-4 w-4 mr-2" />
                                  Đặt làm User
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Hiển thị:</span>
                <select
                  value={perPage}
                  onChange={(e) => {
                    setPerPage(Number(e.target.value));
                    setPage(1);
                  }}
                  className="border border-gray-300 rounded px-2 py-1 text-sm"
                >
                  <option value="10">10</option>
                  <option value="20">20</option>
                  <option value="50">50</option>
                  <option value="100">100</option>
                </select>
                <span className="text-sm text-gray-600">mỗi trang</span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage(1)}
                >
                  <ChevronsLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="flex items-center px-4 text-sm text-gray-700">
                  Trang {page} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === totalPages}
                  onClick={() => setPage(totalPages)}
                >
                  <ChevronsRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Block User Dialog */}
      <AlertDialog open={blockDialogOpen} onOpenChange={setBlockDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận khóa user</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc muốn khóa user <strong>{selectedUser?.full_name}</strong> ({selectedUser?.email})?
              User này sẽ không thể đăng nhập vào hệ thống.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBlock}
              disabled={actionLoading}
              className="bg-red-600 hover:bg-red-700"
            >
              {actionLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Đang xử lý...
                </>
              ) : (
                'Khóa user'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Change Role Dialog */}
      <AlertDialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận đổi role</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc muốn đổi role của user <strong>{selectedUser?.full_name}</strong> ({selectedUser?.email})
              thành <strong>{newRole}</strong>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleChangeRole}
              disabled={actionLoading}
            >
              {actionLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Đang xử lý...
                </>
              ) : (
                'Xác nhận'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}






