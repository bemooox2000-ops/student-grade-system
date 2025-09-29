import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import GradeUpload from "./GradeUpload";
type Grade = {
  id: string;
  student_id: string;
  grade: number;
  students?: {
    name: string | null;
    code: string;
    gender: 'male' | 'female';
  };
};

function GradesManagement() {
  const { toast } = useToast();
  const [selectedWeek, setSelectedWeek] = useState("1");
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [groups, setGroups] = useState<Array<{ id: string; name: string }>>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [hasCheckedPermissions, setHasCheckedPermissions] = useState(false);
  const [isGradeDialogOpen, setIsGradeDialogOpen] = useState(false);
  const [currentGrade, setCurrentGrade] = useState("");
  const [editingStudent, setEditingStudent] = useState<Grade | null>(null);

  const checkAdminPermissions = async () => {
    try {
      const { data: authData } = await supabase.auth.getSession();
      if (!authData?.session) {
        toast({
          title: "غير مصرح",
          description: "يجب تسجيل الدخول أولاً",
          variant: "destructive"
        });
        setIsAdmin(false);
        return false;
      }

      const { data: roleData, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', authData.session.user.id)
        .single();

      if (roleError) {
        console.error('Error checking role:', roleError);
        setIsAdmin(false);
        return false;
      }

      const isAdminUser = roleData?.role === 'admin';
      setIsAdmin(isAdminUser);

      if (!isAdminUser) {
        toast({
          title: "غير مصرح",
          description: "ليس لديك صلاحية للوصول إلى هذه الصفحة",
          variant: "destructive"
        });
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error in checkAdminPermissions:', error);
      setIsAdmin(false);
      return false;
    } finally {
      setHasCheckedPermissions(true);
    }
  };

  const fetchGroups = async () => {
    try {
      const hasPermission = await checkAdminPermissions();
      if (!hasPermission) return;

      const { data: groupsData, error } = await supabase
        .from('groups')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      
      if (groupsData && groupsData.length > 0) {
        setGroups(groupsData);
        if (!selectedGroup) {
          setSelectedGroup(groupsData[0].name);
        }
      }
    } catch (error) {
      console.error('Error fetching groups:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء جلب المجموعات",
        variant: "destructive"
      });
    }
  };

  const loadGrades = async (weekNumber: number) => {
    if (!selectedGroup) return;
    
    setIsLoading(true);
    try {
      // جلب معلومات المجموعة
      const { data: group, error: groupError } = await supabase
        .from('groups')
        .select('id')
        .eq('name', selectedGroup)
        .single();

      if (groupError || !group) {
        toast({
          title: 'خطأ',
          description: 'خطأ في جلب بيانات المجموعة',
          variant: 'destructive'
        });
        return;
      }

      // جلب الطلاب
      const { data: students, error: studentsError } = await supabase
        .from('students')
        .select('*')
        .eq('group_id', group.id)
        .order('code', { ascending: true });

      if (studentsError || !students) {
        toast({
          title: 'خطأ',
          description: 'خطأ في جلب بيانات الطلاب',
          variant: 'destructive'
        });
        return;
      }

      // جلب الدرجات بترتيب الإدخال
      const { data: existingGrades, error: gradesError } = await supabase
        .from('grades')
        .select('*')
        .eq('week_number', weekNumber)
        .in('student_id', students.map(s => s.id))
        .order('id', { ascending: true });

      if (gradesError) {
        toast({
          title: 'خطأ',
          description: 'خطأ في جلب الدرجات',
          variant: 'destructive'
        });
        return;
      }

      // تجميع البيانات مع الحفاظ على التكرار والترتيب حسب created_at
      const formattedGrades: Grade[] = [];
      for (const student of students) {
        // جميع درجات الطالب
        const studentGrades = existingGrades?.filter(g => g.student_id === student.id) || [];
        
        if (studentGrades.length === 0) {
          // إذا لم يكن للطالب درجات، أضف درجة افتراضية
          formattedGrades.push({
            id: student.id,
            student_id: student.id,
            grade: 0,
            students: {
              name: student.name,
              code: student.code,
              gender: student.gender
            }
          });
        } else {
          // إضافة كل درجات الطالب مع الحفاظ على الترتيب الزمني
          for (const grade of studentGrades) {
            formattedGrades.push({
              id: grade.id,
              student_id: student.id,
              grade: grade.grade,
              students: {
                name: student.name,
                code: student.code,
                gender: student.gender
              }
            });
          }
        }
      }

      setGrades(formattedGrades);
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: 'خطأ',
        description: 'حدث خطأ أثناء جلب البيانات',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGradeUpdate = async () => {
    if (!editingStudent || !currentGrade) return;

    const gradeValue = Number(currentGrade);
    if (isNaN(gradeValue) || gradeValue < 0 || gradeValue > 100) {
      toast({
        title: "خطأ",
        description: "الدرجة يجب أن تكون رقماً بين 0 و 100",
        variant: "destructive"
      });
      return;
    }

    try {
      const { error: insertError } = await supabase
        .from('grades')
        .upsert({
          student_id: editingStudent.student_id,
          week_number: Number(selectedWeek),
          grade: gradeValue
        });

      if (insertError) throw insertError;

      setGrades(prev => prev.map(grade => 
        grade.student_id === editingStudent.student_id 
          ? { ...grade, grade: gradeValue } 
          : grade
      ));

      toast({
        title: "تم بنجاح",
        description: "تم تحديث الدرجة بنجاح",
      });

      setIsGradeDialogOpen(false);
      setEditingStudent(null);
      setCurrentGrade("");

    } catch (error) {
      console.error('Error updating grade:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء تحديث الدرجة",
        variant: "destructive"
      });
    }
  };

  const deleteGrade = async (id: string) => {
    try {
      const { error } = await supabase
        .from('grades')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setGrades(prev => prev.map(grade => 
        grade.id === id ? { ...grade, grade: 0 } : grade
      ));

      toast({
        title: "تم بنجاح",
        description: "تم حذف الدرجة بنجاح",
      });
    } catch (error) {
      console.error('Error deleting grade:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء حذف الدرجة",
        variant: "destructive"
      });
    }
  };

  const deleteAllStudents = async () => {
    if (!selectedGroup) return;

    try {
      if (!confirm(`هل أنت متأكد من حذف جميع الطلاب من المجموعة ${selectedGroup}?

تحذير: سيتم حذف جميع الطلاب وجميع درجاتهم بشكل نهائي!`)) {
        return;
      }

      setIsLoading(true);

      // جلب معرف المجموعة
      const { data: group, error: groupError } = await supabase
        .from('groups')
        .select('id')
        .eq('name', selectedGroup)
        .single();

      if (groupError || !group) {
        throw new Error('خطأ في العثور على المجموعة');
      }

      // حذف درجات الطلاب أولاً
      const { error: gradesError } = await supabase
        .from('grades')
        .delete()
        .in('student_id', grades.map(s => s.student_id));

      if (gradesError) throw gradesError;

      // ثم حذف الطلاب
      const { error: studentsError } = await supabase
        .from('students')
        .delete()
        .eq('group_id', group.id);

      if (studentsError) throw studentsError;

      // تحديث واجهة المستخدم
      setGrades([]);

      toast({
        title: 'تم بنجاح',
        description: `تم حذف جميع الطلاب من المجموعة ${selectedGroup}`,
      });
    } catch (error) {
      console.error('Error deleting students:', error);
      toast({
        title: 'خطأ',
        description: 'حدث خطأ أثناء حذف الطلاب',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const deleteAllGrades = async (gender: 'male' | 'female') => {
    try {
      const studentsToDelete = grades.filter(g => g.students?.gender === gender);
      
      const { error } = await supabase
        .from('grades')
        .delete()
        .eq('week_number', Number(selectedWeek))
        .in('student_id', studentsToDelete.map(s => s.student_id));

      if (error) throw error;

      setGrades(prev => prev.map(grade => {
        if (grade.students?.gender === gender) {
          return { ...grade, grade: 0 };
        }
        return grade;
      }));

      toast({
        title: "تم بنجاح",
        description: `تم حذف جميع درجات ${gender === 'male' ? 'الطلاب' : 'الطالبات'} للأسبوع ${selectedWeek}`,
      });
    } catch (error) {
      console.error('Error deleting grades:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء حذف الدرجات",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    const init = async () => {
      const hasPermission = await checkAdminPermissions();
      if (hasPermission) {
        await fetchGroups();
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (selectedGroup && selectedWeek) {
      loadGrades(Number(selectedWeek));
    }
  }, [selectedGroup, selectedWeek]);

  if (!hasCheckedPermissions) {
    return null;
  }

  if (!isAdmin) {
    return <div>غير مصرح بالوصول</div>;
  }

  // تقسيم الدرجات حسب الجنس مع الحفاظ على الترتيب
  const maleStudents = grades.filter(grade => grade.students?.gender === 'male');
  const femaleStudents = grades.filter(grade => grade.students?.gender === 'female');

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>إدارة الدرجات</CardTitle>
          <CardDescription>رفع وإدارة درجات الطلاب الأسبوعية</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>المجموعة</Label>
              <Select value={selectedGroup || ""} onValueChange={setSelectedGroup}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر المجموعة" />
                </SelectTrigger>
                <SelectContent>
                  {groups.map(group => (
                    <SelectItem key={group.id} value={group.name}>
                      {group.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>الأسبوع</Label>
              <Select value={selectedWeek} onValueChange={setSelectedWeek}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 35 }, (_, i) => (
                    <SelectItem key={i + 1} value={(i + 1).toString()}>
                      الأسبوع {i + 1}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <GradeUpload
        weekNumber={selectedWeek}
        groupName={selectedGroup}
        onSuccess={() => loadGrades(Number(selectedWeek))}
      />

      <Card className="mt-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>درجات الأسبوع {selectedWeek}</CardTitle>
              <CardDescription>عرض وتعديل درجات {selectedGroup}</CardDescription>
            </div>
            <div>
              <Button
                variant="destructive"
                size="sm"
                onClick={deleteAllStudents}
                disabled={!selectedGroup || grades.length === 0}
              >
                حذف جميع الطلاب
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* جدول درجات الطلاب */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium">درجات الطلاب</h3>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    if (maleStudents.length === 0) {
                      toast({
                        title: "تنبيه",
                        description: "لا توجد درجات للحذف",
                        variant: "default"
                      });
                      return;
                    }
                    if (confirm("هل أنت متأكد من حذف جميع درجات الطلاب لهذا الأسبوع؟")) {
                      deleteAllGrades('male');
                    }
                  }}
                >
                  حذف درجات الطلاب
                </Button>
              </div>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>كود الطالب</TableHead>
                      <TableHead>اسم الطالب</TableHead>
                      <TableHead>الدرجة</TableHead>
                      <TableHead>التقدير</TableHead>
                      <TableHead>الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {maleStudents.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">
                          لا توجد درجات للطلاب في هذا الأسبوع
                        </TableCell>
                      </TableRow>
                    ) : (
                      Object.values(
                        maleStudents.reduce((acc, grade) => {
                          if (!acc[grade.students?.code || '']) {
                            acc[grade.students?.code || ''] = {
                              code: grade.students?.code,
                              records: []
                            };
                          }
                          acc[grade.students?.code || ''].records.push(grade);
                          return acc;
                        }, {} as Record<string, { code: string | undefined; records: Grade[]; }>)
                      )
                      .sort((a, b) => {
                        const numA = parseInt(a.code?.match(/\d+/)?.[0] || '0');
                        const numB = parseInt(b.code?.match(/\d+/)?.[0] || '0');
                        return numA - numB;
                      })
                      .map(({ code, records }) => [
                        // عرض السجل مع الاسم
                        <TableRow key={`${code}-1`}>
                          <TableCell>
                            <Badge variant="outline" className="font-mono">
                              {code}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">
                            {records[0].students?.name || ''}
                          </TableCell>
                          <TableCell>
                            <span className="font-bold">{records[0].grade}</span>
                          </TableCell>
                          <TableCell>
                            <Badge variant={records[0].grade >= 90 ? "default" : records[0].grade >= 70 ? "secondary" : "destructive"}>
                              {records[0].grade >= 90 ? "ممتاز" : records[0].grade >= 70 ? "جيد" : "يحتاج تحسين"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => {
                                  setEditingStudent(records[0]);
                                  setCurrentGrade(records[0].grade.toString());
                                  setIsGradeDialogOpen(true);
                                }}
                              >
                                تعديل
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-destructive hover:text-destructive"
                                onClick={() => {
                                  if (confirm("هل أنت متأكد من حذف هذه الدرجة؟")) {
                                    deleteGrade(records[0].id);
                                  }
                                }}
                              >
                                حذف
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>,
                        // عرض السجل بدون اسم
                        <TableRow key={`${code}-2`}>
                          <TableCell>
                            <Badge variant="outline" className="font-mono">
                              {code}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium"></TableCell>
                          <TableCell>
                            <span className="font-bold">{records[0].grade}</span>
                          </TableCell>
                          <TableCell>
                            <Badge variant={records[0].grade >= 90 ? "default" : records[0].grade >= 70 ? "secondary" : "destructive"}>
                              {records[0].grade >= 90 ? "ممتاز" : records[0].grade >= 70 ? "جيد" : "يحتاج تحسين"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => {
                                  setEditingStudent(records[0]);
                                  setCurrentGrade(records[0].grade.toString());
                                  setIsGradeDialogOpen(true);
                                }}
                              >
                                تعديل
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-destructive hover:text-destructive"
                                onClick={() => {
                                  if (confirm("هل أنت متأكد من حذف هذه الدرجة؟")) {
                                    deleteGrade(records[0].id);
                                  }
                                }}
                              >
                                حذف
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ]).flat()
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* جدول درجات الطالبات */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium">درجات الطالبات</h3>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    if (femaleStudents.length === 0) {
                      toast({
                        title: "تنبيه",
                        description: "لا توجد درجات للحذف",
                        variant: "default"
                      });
                      return;
                    }
                    if (confirm("هل أنت متأكد من حذف جميع درجات الطالبات لهذا الأسبوع؟")) {
                      deleteAllGrades('female');
                    }
                  }}
                >
                  حذف درجات الطالبات
                </Button>
              </div>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>كود الطالبة</TableHead>
                      <TableHead>اسم الطالبة</TableHead>
                      <TableHead>الدرجة</TableHead>
                      <TableHead>التقدير</TableHead>
                      <TableHead>الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {femaleStudents.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">
                          لا توجد درجات للطالبات في هذا الأسبوع
                        </TableCell>
                      </TableRow>
                    ) : (
                      Object.values(
                        femaleStudents.reduce((acc, grade) => {
                          if (!acc[grade.students?.code || '']) {
                            acc[grade.students?.code || ''] = {
                              code: grade.students?.code,
                              records: []
                            };
                          }
                          acc[grade.students?.code || ''].records.push(grade);
                          return acc;
                        }, {} as Record<string, { code: string | undefined; records: Grade[]; }>)
                      )
                      .sort((a, b) => {
                        const numA = parseInt(a.code?.match(/\d+/)?.[0] || '0');
                        const numB = parseInt(b.code?.match(/\d+/)?.[0] || '0');
                        return numA - numB;
                      })
                      .map(({ code, records }) => [
                        // عرض السجل مع الاسم
                        <TableRow key={`${code}-1`}>
                          <TableCell>
                            <Badge variant="outline" className="font-mono">
                              {code}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">
                            {records[0].students?.name || ''}
                          </TableCell>
                          <TableCell>
                            <span className="font-bold">{records[0].grade}</span>
                          </TableCell>
                          <TableCell>
                            <Badge variant={records[0].grade >= 90 ? "default" : records[0].grade >= 70 ? "secondary" : "destructive"}>
                              {records[0].grade >= 90 ? "ممتاز" : records[0].grade >= 70 ? "جيد" : "يحتاج تحسين"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => {
                                  setEditingStudent(records[0]);
                                  setCurrentGrade(records[0].grade.toString());
                                  setIsGradeDialogOpen(true);
                                }}
                              >
                                تعديل
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-destructive hover:text-destructive"
                                onClick={() => {
                                  if (confirm("هل أنت متأكد من حذف هذه الدرجة؟")) {
                                    deleteGrade(records[0].id);
                                  }
                                }}
                              >
                                حذف
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>,
                        // عرض السجل بدون اسم
                        <TableRow key={`${code}-2`}>
                          <TableCell>
                            <Badge variant="outline" className="font-mono">
                              {code}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium"></TableCell>
                          <TableCell>
                            <span className="font-bold">{records[0].grade}</span>
                          </TableCell>
                          <TableCell>
                            <Badge variant={records[0].grade >= 90 ? "default" : records[0].grade >= 70 ? "secondary" : "destructive"}>
                              {records[0].grade >= 90 ? "ممتاز" : records[0].grade >= 70 ? "جيد" : "يحتاج تحسين"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => {
                                  setEditingStudent(records[0]);
                                  setCurrentGrade(records[0].grade.toString());
                                  setIsGradeDialogOpen(true);
                                }}
                              >
                                تعديل
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-destructive hover:text-destructive"
                                onClick={() => {
                                  if (confirm("هل أنت متأكد من حذف هذه الدرجة؟")) {
                                    deleteGrade(records[0].id);
                                  }
                                }}
                              >
                                حذف
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ]).flat()
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              جاري التحميل...
            </div>
          ) : grades.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>لا توجد درجات للأسبوع المحدد</p>
              <p className="text-sm">قم باختيار مجموعة وأسبوع لعرض الدرجات</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isGradeDialogOpen} onOpenChange={(open) => {
        if (!open) {
          setEditingStudent(null);
          setCurrentGrade("");
        }
        setIsGradeDialogOpen(open);
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تعديل الدرجة</DialogTitle>
            <DialogDescription>
              {editingStudent?.students?.gender === 'male' ? 'الطالب' : 'الطالبة'}: {editingStudent?.students?.name || ''} ({editingStudent?.students?.code})
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>الدرجة</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={currentGrade}
                onChange={(e) => setCurrentGrade(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleGradeUpdate();
                  }
                }}
                autoFocus
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsGradeDialogOpen(false)}>إلغاء</Button>
            <Button onClick={handleGradeUpdate}>حفظ</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default GradesManagement;