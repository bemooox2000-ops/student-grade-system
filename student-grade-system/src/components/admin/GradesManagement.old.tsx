import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Upload, Download, BarChart3, TrendingUp, FileText, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import GradeUpload from "./GradeUpload";
import type { DatabaseStudent, DatabaseGrade, Grade } from './types';

// دالة مساعدة لاستخراج الرقم من الكود
const extractNumber = (code: string) => {
  const match = code.match(/(\d+)/);
  return match ? parseInt(match[1]) : 0;
};

// دالة مساعدة لاستخراج الجزء النصي من الكود
const extractPrefix = (code: string) => {
  return code.replace(/[0-9]/g, '');
};

// دالة مساعدة لترتيب حسب الكود
const sortByCode = (a: Grade, b: Grade) => {
  const prefixA = extractPrefix(a.students?.code || '');
  const prefixB = extractPrefix(b.students?.code || '');
  if (prefixA !== prefixB) {
    return prefixA.localeCompare(prefixB);
  }
  return extractNumber(a.students?.code || '') - extractNumber(b.students?.code || '');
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

      console.log('Groups Data:', groupsData);
      
      if (groupsData && groupsData.length > 0) {
        setGroups(groupsData);
        // تحديث المجموعة المحددة فقط إذا لم يتم اختيار مجموعة من قبل
        if (!selectedGroup) {
          console.log('Setting initial group:', groupsData[0].name);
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

  const fetchGrades = async (weekNumber: number) => {
    if (!selectedGroup) return;
    
    setIsLoading(true);
    try {
      // جلب معلومات المجموعة
      const { data: groupData, error: groupError } = await supabase
        .from('groups')
        .select('id')
        .eq('name', selectedGroup)
        .single();

      if (groupError || !groupData) {
        toast({
          title: 'خطأ',
          description: 'خطأ في جلب بيانات المجموعة',
          variant: 'destructive'
        });
        setGrades([]);
        return;
      }

      // جلب الطلاب
      const { data: studentsData, error: studentsError } = await supabase
        .from('students')
        .select('*')
        .eq('group_id', groupData.id)
        .order('code', { ascending: true });

      if (studentsError || !studentsData) {
        toast({
          title: 'خطأ',
          description: 'خطأ في جلب بيانات الطلاب',
          variant: 'destructive'
        });
        setGrades([]);
        return;
      }

      // جلب الدرجات
      const { data: gradesData, error: gradesError } = await supabase
        .from('grades')
        .select('*')
        .eq('week_number', weekNumber)
        .in('student_id', studentsData.map(s => s.id));

      if (gradesError) {
        toast({
          title: 'خطأ',
          description: 'خطأ في جلب الدرجات',
          variant: 'destructive'
        });
        setGrades([]);
        return;
      }

      // تجميع البيانات
      const formattedGrades = studentsData.map(student => ({
        id: student.id,
        student_id: student.id,
        grade: gradesData?.find(g => g.student_id === student.id)?.grade || 0,
        students: {
          name: student.name,
          code: student.code,
          gender: student.gender,
          sequence_number: student.sequence_number || 1
        }
      }));

      setGrades(formattedGrades);
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: 'خطأ',
        description: 'حدث خطأ أثناء جلب البيانات',
        variant: 'destructive'
      });
      setGrades([]);
    } finally {
      setIsLoading(false);
    }
    if (!weekNumber || !selectedGroup) {
      setGrades([]);
      return;
    }

    setIsLoading(true);
    try {
      const hasPermission = await checkAdminPermissions();
      if (!hasPermission) {
        setGrades([]);
        return;
      }

      // جلب معلومات المجموعة
      const { data: groupInfo, error: groupErr } = await supabase
        .from('groups')
        .select('id')
        .eq('name', selectedGroup)
        .single();

      if (groupErr || !groupInfo) {
        console.error('Error fetching group:', groupErr);
        toast({
          title: 'خطأ',
          description: 'خطأ في جلب بيانات المجموعة',
          variant: 'destructive'
        });
        setGrades([]);
        return;
      }

      // جلب الطلاب
      const { data: studentsData, error: studentsErr } = await supabase
        .from('students')
        .select('*')
        .eq('group_id', groupInfo.id)
        .order('code')
        .order('sequence_number');

      if (studentsErr) {
        console.error('Error fetching students:', studentsErr);
        toast({
          title: 'خطأ',
          description: 'خطأ في جلب بيانات الطلاب',
          variant: 'destructive'
        });
        setGrades([]);
        return;
      }

      const students = studentsData || [];

      // جلب الدرجات
      const { data: gradesData, error: gradesErr } = await supabase
        .from('grades')
        .select('id, student_id, grade')
        .eq('week_number', weekNumber)
        .in('student_id', students.map(s => s.id));

      if (gradesErr) {
        console.error('Error fetching grades:', gradesErr);
        toast({
          title: 'خطأ',
          description: 'خطأ في جلب الدرجات',
          variant: 'destructive'
        });
        setGrades([]);
        return;
      }



      console.log('Found group:', groupData);

      // جلب الطلاب من خلال اسم المجموعة مباشرة
      console.log('Fetching students for group:', groupData.id);
      const { data: studentsData, error: studentsError } = await supabase
        .from('students')
        .select('*')
        .eq('group_id', groupData.id)
        .order('code')
        .order('sequence_number');

      const students = (studentsData || []) as DatabaseStudent[];

      if (studentsError) {
        console.error('Error fetching students:', studentsError);
        toast({
          title: 'خطأ',
          description: 'حدث خطأ في جلب بيانات الطلاب',
          variant: 'destructive'
        });
        setGrades([]);
        return;
      }

      if (!students || students.length === 0) {
        console.log('No students found in group');
        toast({
          title: 'تنبيه',
          description: 'لا يوجد طلاب في هذه المجموعة',
          variant: 'default'
        });
        setGrades([]);
        return;
      }

      // ترتيب الطلاب حسب الكود ورقم التسلسل
      const sortedStudents = (students as DatabaseStudent[]).sort((a, b) => {
        const prefixA = extractPrefix(a.code);
        const prefixB = extractPrefix(b.code);
        if (prefixA !== prefixB) {
          return prefixA.localeCompare(prefixB);
        }
        const codeCompare = extractNumber(a.code) - extractNumber(b.code);
        if (codeCompare !== 0) {
          return codeCompare;
        }
        return a.sequence_number - b.sequence_number;
      });

      console.log('Fetching grades for students:', sortedStudents.map(s => s.id));

      const { data: existingGrades, error: gradesError } = await supabase
        .from('grades')
        .select('id, student_id, grade, week_number')
        .eq('week_number', weekNumber)
        .in('student_id', sortedStudents.map(s => s.id));

      if (gradesError) {
        console.error('Error fetching grades:', gradesError);
        throw gradesError;
      }

      // تجميع البيانات لجميع الطلاب
      let combinedData: Grade[] = [];
      
      // إضافة جميع الطلاب أولاً
      combinedData = sortedStudents.map(student => ({
        id: student.id,
        student_id: student.id,
        grade: 0, // قيمة افتراضية
        students: {
          name: student.name || '',
          code: student.code,
          gender: student.gender,
          sequence_number: student.sequence_number
        }
      } as Grade));
      
      // تحديث الدرجات للطلاب الذين لديهم درجات
      const gradesData = existingGrades || [];
      gradesData.forEach((grade: any) => {
        const index = combinedData.findIndex(item => item.student_id === grade.student_id);
        if (index !== -1) {
          combinedData[index] = {
            ...combinedData[index],
            id: grade.id,
            grade: grade.grade
          };
        }
      });
      
      // ترتيب النتائج حسب الكود ثم رقم الصف
      combinedData.sort((a, b) => {
        const prefixA = extractPrefix(a.students?.code || '');
        const prefixB = extractPrefix(b.students?.code || '');
        if (prefixA !== prefixB) {
          return prefixA.localeCompare(prefixB);
        }
        const codeCompare = extractNumber(a.students?.code || '') - extractNumber(b.students?.code || '');
        return codeCompare;
      });

      setGrades(combinedData);
      setIsLoading(false);
    } catch (error) {
      console.error('Error in fetchGrades:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء جلب الدرجات",
        variant: "destructive"
      });
      setGrades([]);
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
      // أولاً نجلب الصفوف الحالية للطالب في هذا الأسبوع
      const { data: existingRows } = await supabase
        .from('grades')
        .select('row_number')
        .eq('student_id', editingStudent.student_id)
        .eq('week_number', Number(selectedWeek))
        .order('row_number', { ascending: true });

      const nextRowNumber = existingRows?.length 
        ? Math.max(...existingRows.map(r => ((r as any).row_number || 1))) + 1 
        : 1;

      // ثم نضيف الدرجة الجديدة
      const { error: insertError } = await supabase
        .from('grades')
        .insert({
          student_id: editingStudent.student_id,
          week_number: Number(selectedWeek),
          grade: gradeValue,
          row_number: nextRowNumber
        });

      if (insertError) throw insertError;

      // تحديث الدرجات في الواجهة
      setGrades(prev => prev.map(grade => 
        grade.student_id === editingStudent.student_id 
          ? { ...grade, grade: gradeValue } 
          : grade
      ));

      toast({
        title: "تم بنجاح",
        description: "تم تحديث الدرجة بنجاح",
      });

      // الانتقال للطالب التالي
      const currentGender = editingStudent.students?.gender;
      const filteredGrades = grades
        .filter(g => g.students?.gender === currentGender)
        .sort(sortByCode);
      
      const currentIndex = filteredGrades.findIndex(g => g.student_id === editingStudent.student_id);
      const nextStudent = filteredGrades[currentIndex + 1];

      if (nextStudent) {
        setEditingStudent(nextStudent);
        setCurrentGrade(nextStudent.grade.toString());
      } else {
        setIsGradeDialogOpen(false);
        setEditingStudent(null);
        setCurrentGrade("");
      }

    } catch (error) {
      console.error('Error updating grade:', error);
      toast({
        title: "خطأ", 
        description: "حدث خطأ أثناء تحديث الدرجة",
        variant: "destructive"
      });
    }
  };

  const deleteGroupStudents = async () => {
    try {
      if (!selectedGroup) return;

      // الحصول على معرف المجموعة
      const { data: groupData, error: groupError } = await supabase
        .from('groups')
        .select('id')
        .eq('name', selectedGroup)
        .single();

      if (groupError || !groupData) {
        throw new Error('خطأ في العثور على المجموعة');
      }

      // حذف درجات الطلاب أولاً (لتجنب مشاكل foreign key)
      const { error: gradesError } = await supabase
        .from('grades')
        .delete()
        .in('student_id', grades.map(s => s.student_id));

      if (gradesError) throw gradesError;

      // ثم حذف الطلاب
      const { error: studentsError } = await supabase
        .from('students')
        .delete()
        .eq('group_id', groupData.id);

      if (studentsError) throw studentsError;

      // تحديث واجهة المستخدم
      setGrades([]);

      toast({
        title: "تم بنجاح",
        description: `تم حذف جميع الطلاب من المجموعة ${selectedGroup}`,
      });
    } catch (error) {
      console.error('Error deleting group students:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء حذف الطلاب من المجموعة",
        variant: "destructive"
      });
    }
  };

  const deleteGroupGrades = async () => {
    try {
      if (!selectedGroup) return;

      const { error } = await supabase
        .from('grades')
        .delete()
        .eq('week_number', Number(selectedWeek))
        .in('student_id', grades.map(s => s.student_id));

      if (error) throw error;

      // تحديث واجهة المستخدم
      setGrades(prev => prev.map(grade => ({ ...grade, grade: 0 })));

      toast({
        title: "تم بنجاح",
        description: `تم حذف جميع درجات المجموعة ${selectedGroup} للأسبوع ${selectedWeek}`,
      });
    } catch (error) {
      console.error('Error deleting group grades:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء حذف درجات المجموعة",
        variant: "destructive"
      });
    }
  };

  const deleteAllGrades = async (gender: 'male' | 'female') => {
    try {
      const studentsToDelete = gender === 'male' ? maleStudents : femaleStudents;
      const studentIds = studentsToDelete.map(grade => grade.id);

      const { error } = await supabase
        .from('grades')
        .delete()
        .eq('week_number', Number(selectedWeek))
        .in('student_id', studentsToDelete.map(s => s.student_id));

      if (error) throw error;

      // تحديث واجهة المستخدم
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
      console.error('Error deleting all grades:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء حذف الدرجات",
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

      // حذف الدرجة من واجهة المستخدم
      setGrades(prev => prev.filter(grade => grade.id !== id));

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
    const fetchData = async () => {
      if (!selectedGroup) {
        setGrades([]);
        return;
      }

      console.log('Fetching data for group:', selectedGroup, 'week:', selectedWeek);
      setIsLoading(true);
      try {
        // جلب معلومات المجموعة
        // جلب المجموعة
        const { data: group, error: groupError } = await supabase
          .from('groups')
          .select('*')
          .eq('name', selectedGroup)
          .single();
          
        console.log('Group data:', group);

        if (groupError || !group) {
          toast({
            title: 'خطأ',
            description: 'خطأ في جلب بيانات المجموعة',
            variant: 'destructive'
          });
          setGrades([]);
          return;
        }

        // جلب الطلاب
        // جلب الطلاب
        const { data: students, error: studentsError } = await supabase
          .from('students')
          .select('*')
          .eq('group_id', group.id)
          .order('code', { ascending: true })
          .order('sequence_number', { ascending: true });
          
        console.log('Students:', students);

        if (studentsError || !students) {
          toast({
            title: 'خطأ',
            description: 'خطأ في جلب بيانات الطلاب',
            variant: 'destructive'
          });
          setGrades([]);
          return;
        }

        // جلب الدرجات
        const { data: grades, error: gradesError } = await supabase
          .from('grades')
          .select('*')
          .eq('week_number', Number(selectedWeek))
          .in('student_id', students.map(s => s.id));

        console.log('Grades:', grades);

        if (gradesError) {
          toast({
            title: 'خطأ',
            description: 'خطأ في جلب الدرجات',
            variant: 'destructive'
          });
          setGrades([]);
          return;
        }

        // تجميع البيانات
        const formattedGrades: Grade[] = students.map((student: DatabaseStudent) => {
          const studentGrade = grades?.find(g => g.student_id === student.id);
          const formattedGrade = {
            id: studentGrade?.id || student.id,
            student_id: student.id,
            grade: studentGrade?.grade || 0,
            students: {
              name: student.name,
              code: student.code,
              gender: student.gender,
              sequence_number: student.sequence_number
            }
          };
          console.log('Formatted grade for student:', student.code, formattedGrade);
          return formattedGrade;
        });

        console.log('Final formatted grades:', formattedGrades);

        setGrades(formattedGrades);
      } catch (error) {
        console.error('Error:', error);
        toast({
          title: 'خطأ',
          description: 'حدث خطأ أثناء جلب البيانات',
          variant: 'destructive'
        });
        setGrades([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [selectedWeek, selectedGroup]);

  if (!hasCheckedPermissions) {
    return null;
  }

  if (!isAdmin) {
    return <div>غير مصرح بالوصول</div>;
  }

  // فصل وترتيب الطلاب حسب الجنس والكود
  const maleStudents = grades
    .filter(grade => grade.students?.gender === 'male')
    .sort(sortByCode);

  const femaleStudents = grades
    .filter(grade => grade.students?.gender === 'female')
    .sort(sortByCode);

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

      {/* واجهة رفع الدرجات */}
      <GradeUpload
        weekNumber={selectedWeek}
        groupName={selectedGroup}
        onSuccess={() => fetchGrades(Number(selectedWeek))}
      />

      <Card className="mt-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>درجات الأسبوع {selectedWeek}</CardTitle>
              <CardDescription>عرض وتعديل درجات {selectedGroup}</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                if (grades.length === 0) {
                  toast({
                    title: "تنبيه",
                    description: "لا توجد درجات للحذف في هذه المجموعة",
                    variant: "default"
                  });
                  return;
                }
                if (confirm(`هل أنت متأكد من حذف جميع درجات المجموعة ${selectedGroup} للأسبوع ${selectedWeek}؟`)) {
                  deleteGroupGrades();
                }
              }}
            >
              حذف جميع درجات المجموعة
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  if (grades.length === 0) {
                    toast({
                      title: "تنبيه",
                      description: "لا يوجد طلاب في هذه المجموعة",
                      variant: "default"
                    });
                    return;
                  }
                  if (confirm(`هل أنت متأكد من حذف جميع الطلاب من المجموعة ${selectedGroup}؟\n\nتحذير: سيتم حذف جميع الطلاب وجميع درجاتهم بشكل نهائي!`)) {
                    deleteGroupStudents();
                  }
                }}
              >
                حذف جميع الطلاب
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* جدول درجات الطلاب */}
            <div>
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
                  حذف جميع الدرجات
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
                    {maleStudents.map((grade) => (
                      <TableRow key={grade.id}>
                        <TableCell>
                          <Badge variant="outline" className="font-mono">
                            {grade.students?.code}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {grade.students?.name || ''}
                        </TableCell>
                        <TableCell>
                          <span className="font-bold">{grade.grade}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant={grade.grade >= 90 ? "default" : grade.grade >= 70 ? "secondary" : "destructive"}>
                            {grade.grade >= 90 ? "ممتاز" : grade.grade >= 70 ? "جيد" : "يحتاج تحسين"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => {
                                setEditingStudent(grade);
                                setCurrentGrade(grade.grade.toString());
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
                                  deleteGrade(grade.id);
                                }
                              }}
                            >
                              حذف
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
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
                  حذف جميع الدرجات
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
                    {femaleStudents.map((grade) => (
                      <TableRow key={grade.id}>
                        <TableCell>
                          <Badge variant="outline" className="font-mono">
                            {grade.students?.code}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {grade.students?.name || ''}
                        </TableCell>
                        <TableCell>
                          <span className="font-bold">{grade.grade}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant={grade.grade >= 90 ? "default" : grade.grade >= 70 ? "secondary" : "destructive"}>
                            {grade.grade >= 90 ? "ممتاز" : grade.grade >= 70 ? "جيد" : "يحتاج تحسين"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => {
                                setEditingStudent(grade);
                                setCurrentGrade(grade.grade.toString());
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
                                  deleteGrade(grade.id);
                                }
                              }}
                            >
                              حذف
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>

          {grades.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>لا توجد درجات للأسبوع المحدد</p>
              <p className="text-sm">قم باختيار مجموعة وأسبوع لعرض الدرجات</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* مربع حوار تعديل الدرجة */}
      <Dialog open={isGradeDialogOpen} onOpenChange={(open) => {
        if (!open) {
          setEditingStudent(null);
          setCurrentGrade("");
        } else {
          // عند فتح المربع نضع قيمة فارغة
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

export default GradesManagement;;