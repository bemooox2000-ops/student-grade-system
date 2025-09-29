import { useState, useEffect } from "react";
import { SupabaseClient } from "@supabase/supabase-js";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client"; // التحقق من البيانات قبل الإرسال

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { BookOpen, Edit, Trash2, Users, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// type DbGroup = Database['public']['Tables']['groups']['Row'];

interface Group {
  id: string;
  name: string;
  day: string;
  time: string;
  created_at: string;
  updated_at: string;
  studentsCount?: number;
}

const GroupsManagement = () => {
  const { toast } = useToast();
  const [groups, setGroups] = useState<Group[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const { user, userRole, session } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  
  // وظيفة للتحقق من دور المستخدم
  const fetchUserRole = async (userId: string) => {
    try {
      console.log('Checking role for user:', userId);
      
      // التحقق من المستخدم
      const { data: { user } } = await supabase.auth.getUser();
      console.log('Current auth user:', user);

      // التحقق من البريد الإلكتروني
      if (user?.email === 'admin@grades.com') {
        console.log('Admin email detected');
        return true;
      }

      // التحقق من جدول الأدوار
      const { data: roleData, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .single();

      console.log('Role check result:', { roleData, roleError });

      if (roleError) {
        console.error('Error checking role:', roleError);
        return false;
      }

      const isAdmin = roleData?.role === 'admin';
      console.log('Is admin from roles table:', isAdmin);
      return isAdmin;
    } catch (error) {
      console.error('Error in fetchUserRole:', error);
      return false;
    }
  };

  // التحقق من الصلاحيات عند تحميل المكون
  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!user) {
        console.log('No user found');
        setIsAdmin(false);
        return;
      }

      console.log('Checking admin status for user:', user);
      const isAdminUser = await fetchUserRole(user.id);
      console.log('Admin check result:', isAdminUser);
      setIsAdmin(isAdminUser);

      if (!isAdminUser) {
        toast({
          title: "غير مصرح",
          description: "ليس لديك الصلاحيات المطلوبة",
          variant: "destructive"
        });
      }
    };

    checkAdminStatus();
  }, [user]);

  const checkUserPermissions = async () => {
    try {
      console.log('Checking permissions for current session...');
      const { data: { user: currentUser }, error: authError } = await supabase.auth.getUser();
      
      if (authError || !currentUser) {
        console.log('No authenticated user found:', authError);
        toast({
          title: "غير مصرح",
          description: "يجب تسجيل الدخول للوصول إلى هذه الصفحة",
          variant: "destructive"
        });
        return false;
      }

      console.log('Checking admin status...', {
        userEmail: currentUser.email,
        userId: currentUser.id,
        isAdmin
      });

      // التحقق من البريد الإلكتروني أولاً
      if (currentUser.email === 'admin@grades.com') {
        console.log('Admin email confirmed');
        return true;
      }

      if (!isAdmin) {
        console.log('User is not an admin');
        toast({
          title: "غير مصرح",
          description: "ليس لديك الصلاحيات المطلوبة",
          variant: "destructive"
        });
        return false;
      }

      return true;
    } catch (error) {
      console.error('Permission check error:', error);
      return false;
    }
  };

  const checkConnection = async () => {
    try {
      const startTime = Date.now();
      const { data, error } = await supabase
        .from('groups')
        .select('count')
        .limit(1);

      const endTime = Date.now();
      console.log(`Database response time: ${endTime - startTime}ms`);

      if (error) {
        console.error('Database error:', error);
        toast({
          title: "خطأ في الاتصال",
          description: "حدث خطأ في الاتصال بقاعدة البيانات. الرجاء المحاولة مرة أخرى.",
          variant: "destructive"
        });
        throw error;
      }

      console.log('Database connection verified');
      toast({
        title: "تم الاتصال",
        description: "تم الاتصال بقاعدة البيانات بنجاح"
      });
      return true;
    } catch (error: any) {
      console.error('Database connection error:', error);
      return false;
    }
  };

  const fetchGroups = async (showToast = false) => {
    try {
      // جلب المجموعات
      const { data: groupsData, error: groupsError } = await supabase
        .from('groups')
        .select('*')
        .order('name');

      if (groupsError) throw groupsError;

      // جلب عدد الطلاب في كل مجموعة
      const studentsCount = await Promise.all(
        (groupsData || []).map(async (group) => {
          const { count } = await supabase
            .from('students')
            .select('*', { count: 'exact', head: true })
            .eq('group_id', group.id);
          return { group_id: group.id, count: count || 0 };
        })
      );

      // دمج البيانات
      const groupsWithCount = groupsData.map(group => ({
        ...group,
        studentsCount: studentsCount.find(count => count.group_id === group.id)?.count || 0
      }));

      setGroups(groupsWithCount);
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching groups:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء جلب بيانات المجموعات",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    const init = async () => {
      // تأكد من وجود المستخدم وأنه مسؤول
      if (!user?.id) {
        console.log('No user found');
        return;
      }

      const isConnected = await checkConnection();
      if (isConnected) {
        fetchGroups();
      } else {
        toast({
          title: "خطأ",
          description: "حدث خطأ في الاتصال بقاعدة البيانات",
          variant: "destructive"
        });
      }
    };
    init();
  }, [user]); // الاعتماد على المستخدم فقط

  const [newGroup, setNewGroup] = useState({
    name: "",
    day: "",
    time: "4:00 مساء"
  });
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const handleAddGroup = async () => {
    setIsLoading(true);
    try {
      console.log('Starting to add new group:', newGroup);

      // التحقق من الجلسة الحالية
      const { data: authData } = await supabase.auth.getSession();
      if (!authData?.session?.user) {
        toast({
          title: "غير مصرح",
          description: "يجب تسجيل الدخول أولاً",
          variant: "destructive"
        });
        return;
      }

      // التحقق من الصلاحيات
      const hasPermission = await checkUserPermissions();
      if (!hasPermission) {
        return;
      }

      // التحقق من الاتصال
      const isConnected = await checkConnection();
      if (!isConnected) {
        toast({
          title: "خطأ في الاتصال",
          description: "لا يمكن الاتصال بقاعدة البيانات",
          variant: "destructive"
        });
        return;
      }

      if (!newGroup.name || !newGroup.day || !newGroup.time) {
        throw new Error('missing_fields');
      }

      const trimmedName = newGroup.name.trim();
      const trimmedDay = newGroup.day.trim();

      if (trimmedName.length < 2) {
        throw new Error('invalid_name');
      }

      console.log('Preparing to insert group with data:', {
        name: trimmedName,
        day: trimmedDay,
        time: newGroup.time
      });

      const { data: newGroupData, error: insertError } = await supabase
        .from('groups')
        .insert([
          {
            name: trimmedName,
            day: trimmedDay,
            time: newGroup.time
          }
        ])
        .select()
        .single();

      console.log('Insert response:', { data: newGroupData, error: insertError });

      if (insertError) {
        console.error('Database error:', insertError);
        throw insertError;
      }

      if (!newGroupData) {
        throw new Error('no_data_returned');
      }

      // تحديث واجهة المستخدم وإعادة تحميل البيانات
      await fetchGroups();
      setNewGroup({
        name: "",
        day: "",
        time: "4:00 مساء"
      });
      setIsAddDialogOpen(false);
      
      toast({
        title: "تم بنجاح",
        description: "تم إضافة المجموعة بنجاح"
      });
    } catch (error: any) {
      console.error('Error adding group:', error);
      let errorMessage = "حدث خطأ أثناء إضافة المجموعة";
      
      if (error?.message === 'missing_fields') {
        errorMessage = "يرجى ملء جميع الحقول المطلوبة";
      } else if (error?.message === 'invalid_name') {
        errorMessage = "يجب أن يكون اسم المجموعة أكثر من حرفين";
      } else if (error?.message === 'not_authenticated') {
        errorMessage = "يجب تسجيل الدخول أولاً";
      } else if (error?.code === '42501') {
        errorMessage = "ليس لديك صلاحية لإضافة مجموعة";
      } else if (error?.code === '23505') {
        errorMessage = "يوجد مجموعة بنفس الاسم بالفعل";
      } else if (error?.message === 'no_data_returned') {
        errorMessage = "حدث خطأ في إضافة المجموعة - لم يتم إرجاع أي بيانات";
      }

      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteGroup = async (id: string) => {
    const group = groups.find(g => g.id === id);
    if (group && group.studentsCount && group.studentsCount > 0) {
      toast({
        title: "لا يمكن الحذف",
        description: "لا يمكن حذف مجموعة تحتوي على طلاب",
        variant: "destructive"
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('groups')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setGroups(groups.filter(group => group.id !== id));
      toast({
        title: "تم الحذف",
        description: "تم حذف المجموعة بنجاح"
      });
    } catch (error) {
      console.error('Error deleting group:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء حذف المجموعة",
        variant: "destructive"
      });
    }
  };



  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>إدارة المجموعات</CardTitle>
              <CardDescription>إنشاء وتنظيم المجموعات الدراسية</CardDescription>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <BookOpen className="h-4 w-4 mr-2" />
                  إضافة مجموعة جديدة
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>إضافة مجموعة جديدة</DialogTitle>
                  <DialogDescription>
                    أنشئ مجموعة دراسية جديدة مع تحديد الجدول والسعة
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="groupName">اسم المجموعة *</Label>
                    <Input
                      id="groupName"
                      value={newGroup.name}
                      onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
                      placeholder="مثال: المجموعة الرابعة"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="day">أيام المجموعة *</Label>
                    <Input
                      id="day"
                      value={newGroup.day}
                      onChange={(e) => setNewGroup({ ...newGroup, day: e.target.value })}
                      placeholder="مثال: السبت والثلاثاء"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="time">وقت المجموعة</Label>
                    <Input
                      id="time"
                      value={newGroup.time}
                      onChange={(e) => setNewGroup({ ...newGroup, time: e.target.value })}
                      placeholder="مثال: 4:00 مساء"
                    />
                  </div>

                  <Button onClick={handleAddGroup} className="w-full">
                    إضافة المجموعة
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {groups.map((group) => (
              <Card key={group.id} className="bg-muted/30">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary rounded-lg">
                        <BookOpen className="h-5 w-5 text-primary-foreground" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{group.name}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          {`${group.day} - ${group.time}`}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={(group.studentsCount || 0) > 0 ? "default" : "secondary"}
                      >
                        {(group.studentsCount || 0) > 0 ? "نشطة" : "معطلة"}
                      </Badge>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => {
                          setNewGroup({
                            name: group.name,
                            day: group.day,
                            time: group.time
                          });
                          setIsAddDialogOpen(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDeleteGroup(group.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>



                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        {group.studentsCount || 0} طالب
                      </span>
                    </div>
                    <div className="w-32 bg-muted/50 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-300 ${(group.studentsCount || 0) > 0 ? 'bg-primary' : 'bg-muted'}`}
                        style={{ 
                          width: `${Math.min(((group.studentsCount || 0) / 30) * 100, 100)}%` 
                        }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {groups.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              لا توجد مجموعات حالياً. ابدأ بإضافة مجموعة جديدة.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default GroupsManagement;