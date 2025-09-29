import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserPlus, Edit, Trash2, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Group {
  id: string;
  name: string;
  day: string;
  time: string;
}

interface Student {
  id: string;
  name: string;
  code: string;
  gender: "male" | "female";
  group_id: string;
  groups?: {
    name: string;
  };
}

// دالة مساعدة لاستخراج الرقم من الكود
const extractNumber = (code: string) => {
  const match = code.match(/(\d+)/);
  return match ? parseInt(match[1]) : 0;
};

// دالة مساعدة لاستخراج الجزء النصي من الكود
const extractPrefix = (code: string) => {
  return code.replace(/[0-9]/g, '');
};

const StudentsManagement = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadState, setUploadState] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [uploadController, setUploadController] = useState<AbortController | null>(null);
  const [selectedGender, setSelectedGender] = useState<'male' | 'female' | ''>('');
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newStudent, setNewStudent] = useState<{
    name: string;
    code: string;
    gender: 'male' | 'female' | '';
    group_id: string;
  }>({
    name: "",
    code: "",
    gender: "",
    group_id: ""
  });

  const filteredStudents = students.filter(student =>
    (student.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (student.groups?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a, b) => {
    // ترتيب حسب الكود أولاً
    const codeA = parseInt(a.code.match(/\d+/)?.[0] || '0');
    const codeB = parseInt(b.code.match(/\d+/)?.[0] || '0');
    if (codeA !== codeB) return codeA - codeB;
    
    // إذا كان نفس الكود، ضع السجل الذي يحتوي على اسم أولاً
    if (a.code === b.code) {
      if (a.name && !b.name) return -1;
      if (!a.name && b.name) return 1;
    }
    return 0;
  });

  // جلب بيانات المجموعات
  const fetchGroups = async () => {
    const { data, error } = await supabase
      .from("groups")
      .select("*")
      .order("name");
    
    if (error) {
      console.error("Error fetching groups:", error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء جلب بيانات المجموعات",
        variant: "destructive"
      });
      return;
    }

    setGroups(data || []);
  };

  // جلب بيانات الطلاب
  const fetchStudents = async () => {
    try {
      const { data, error } = await supabase
        .from("students")
        .select(`
          *,
          groups (
            name
          )
        `);
      
      if (error) throw error;

      // ترتيب البيانات حسب الكود
      const processedData = (data || []).sort((a, b) => {
        const codeA = parseInt(a.code.match(/\d+/)?.[0] || '0');
        const codeB = parseInt(b.code.match(/\d+/)?.[0] || '0');
        if (codeA !== codeB) return codeA - codeB;
        
        // إذا كان نفس الكود، ضع السجل الذي يحتوي على اسم أولاً
        if (a.name && !b.name) return -1;
        if (!a.name && b.name) return 1;
        return 0;
      });

      setStudents(processedData);
      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching students:", error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء جلب بيانات الطلاب",
        variant: "destructive"
      });
    }
  };

  // تحميل البيانات عند بدء التطبيق
  useEffect(() => {
    fetchGroups();
    fetchStudents();
  }, []);

  const downloadTemplate = () => {
    // إضافة علامة ترتيب البايتات للملف لدعم العربية
    const BOM = '\uFEFF';
    const template = BOM + 'الكود*,الاسم\nملاحظات مهمة:\n* الكود إجباري ويجب أن يكون فريداً\n* يمكن ترك حقل الاسم فارغاً\n* يجب أن يبدأ الكود بأحرف متبوعة بأرقام\n\nSTD001,محمد احمد علي\nSTD002,احمد محمد حسن\nSTD003,مريم احمد\nSTD004,';
    // استخدام ترميز UTF-8 مع BOM لدعم العربية في Excel
    const blob = new Blob([template], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'قالب_الطلاب.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // دالة لإعادة تعيين حالة الرفع
  const handleCloseUpload = () => {
    setSelectedFile(null);
    setUploadProgress(0);
    setUploadState('idle');
    setIsUploading(false);
    setIsUploadDialogOpen(false);
  };

  // معالجة الملف المرفوع
  const handleFileUpload = async () => {
    if (!selectedFile || !selectedGender || !selectedGroupId) {
      toast({
        title: "خطأ",
        description: "يرجى اختيار النوع والمجموعة وملف الطلاب",
        variant: "destructive"
      });
      return;
    }

    // التحقق من نوع الملف
    if (!selectedFile.name.toLowerCase().endsWith('.csv')) {
      toast({
        title: "خطأ",
        description: "يرجى اختيار ملف بتنسيق CSV",
        variant: "destructive"
      });
      return;
    }

    setIsUploading(true);
    setUploadState('uploading');

    try {
      const text = await selectedFile.text();
      const rows = text.split('\n').slice(1); // تجاهل سطر العناوين
      const tempData = [];
      let failCount = 0;

      // معالجة كل سطر في الملف
      for (const row of rows) {
        if (!row.trim()) continue;

        const [code, name] = row.split(',').map(str => str.trim());
        if (!code) {
          failCount++;
          continue;
        }

        // إضافة سجلين لكل كود - واحد بالاسم وواحد فارغ
        tempData.push({
          code,
          name: name || '',
          gender: selectedGender,
          group_id: selectedGroupId
        });

        tempData.push({
          code,
          name: '',
          gender: selectedGender,
          group_id: selectedGroupId
        });
      }

      // حذف السجلات القديمة للمجموعة المحددة
      await supabase
        .from('students')
        .delete()
        .eq('gender', selectedGender)
        .eq('group_id', selectedGroupId);

      // إضافة السجلات الجديدة
      if (tempData.length > 0) {
        const { error } = await supabase
          .from('students')
          .insert(tempData);

        if (error) throw error;
      }

      // تحديث القائمة وإغلاق النافذة
      await fetchStudents();
      
      const successCount = tempData.length;
      let description = `تم إضافة ${successCount} سجل بنجاح`;
      if (failCount > 0) description += `\n${failCount} سجل غير صالح (بدون كود)`;

      toast({
        title: "تم بنجاح",
        description,
        variant: "default"
      });

      handleCloseUpload();

    } catch (error) {
      console.error('Error uploading file:', error);
      setUploadState('error');
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء معالجة الملف",
        variant: "destructive"
      });
      setTimeout(handleCloseUpload, 2000);
    } finally {
      setIsUploading(false);
      if (uploadState !== 'error') {
        setUploadState('idle');
      }
    }
  };

  const handleAddStudent = async () => {
    if (!newStudent.name || !newStudent.code || !newStudent.gender || !newStudent.group_id) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    const { data, error } = await supabase
      .from("students")
      .insert({
        name: newStudent.name,
        code: newStudent.code,
        gender: newStudent.gender as 'male' | 'female',
        group_id: newStudent.group_id
      })
      .select("*, groups (name)")
      .single();

    if (error) {
      console.error("Error adding student:", error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء إضافة الطالب",
        variant: "destructive"
      });
      setIsSubmitting(false);
      return;
    }

    setStudents([...students, data]);
    setNewStudent({
      name: "",
      code: "",
      gender: "",
      group_id: ""
    });
    setIsAddDialogOpen(false);
    setIsSubmitting(false);
    
    toast({
      title: "تم بنجاح",
      description: "تم إضافة الطالب بنجاح"
    });
  };

  const handleDeleteStudent = async (id: string) => {
    const { error } = await supabase
      .from("students")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error deleting student:", error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء حذف الطالب",
        variant: "destructive"
      });
      return;
    }

    setStudents(students.filter(student => student.id !== id));
    toast({
      title: "تم الحذف",
      description: "تم حذف الطالب بنجاح"
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>إدارة الطلاب</CardTitle>
              <CardDescription>إضافة وتعديل وحذف بيانات الطلاب</CardDescription>
            </div>
            <div className="flex gap-2">
              <Dialog open={isUploadDialogOpen} onOpenChange={(open) => {
                setIsUploadDialogOpen(open);
                if (!open) handleCloseUpload();
              }}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <UserPlus className="h-4 w-4 mr-2" />
                    رفع قائمة طلاب
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>رفع قائمة طلاب</DialogTitle>
                    <DialogDescription>
                      اختر النوع ثم قم برفع ملف يحتوي على الكود والاسم فقط
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>النوع</Label>
                      <Select
                        value={selectedGender}
                        onValueChange={(value: 'male' | 'female') => setSelectedGender(value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="اختر النوع" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">ذكر</SelectItem>
                          <SelectItem value="female">أنثى</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>المجموعة</Label>
                      <Select
                        value={selectedGroupId}
                        onValueChange={setSelectedGroupId}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="اختر المجموعة" />
                        </SelectTrigger>
                        <SelectContent>
                          {groups.map((group) => (
                            <SelectItem key={group.id} value={group.id}>
                              {group.name} - {group.day} {group.time}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-4">
                      <Label>ملف القائمة</Label>
                      <div className="grid gap-4">
                        <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                          {!selectedFile ? (
                            <div className="space-y-2">
                              <div className="text-muted-foreground">
                                اختر ملف CSV يحتوي على قائمة الطلاب
                              </div>
                              <Input
                                id="studentsFile"
                                type="file"
                                accept=".csv"
                                onChange={(e) => setSelectedFile(e.target.files?.[0])}
                                disabled={!selectedGender || !selectedGroupId || isUploading}
                                className="hidden"
                              />
                              <Button 
                                variant="outline" 
                                onClick={() => document.getElementById('studentsFile')?.click()}
                                disabled={!selectedGender || !selectedGroupId || isUploading}
                              >
                                اختيار ملف
                              </Button>
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <div className="flex items-center justify-center gap-2">
                                <span className="text-primary font-medium">{selectedFile.name}</span>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setSelectedFile(null)}
                                  disabled={isUploading}
                                >
                                  تغيير الملف
                                </Button>
                              </div>
                              {isUploading && (
                                <div className="space-y-4">
                                  <div className="w-full bg-secondary rounded-full h-3 relative overflow-hidden">
                                    <div 
                                      className="bg-primary h-3 rounded-full transition-all duration-300" 
                                      style={{ width: `${uploadProgress}%` }}
                                    />
                                  </div>
                                  <div className="flex justify-between items-center gap-4">
                                    <div className="flex-1">
                                      <div className="font-medium text-sm">
                                        {uploadProgress}% - {uploadState === 'uploading' && 'جاري رفع وتحليل الملف...'}
                                        {uploadState === 'success' && 'تم الانتهاء من الرفع بنجاح'}
                                        {uploadState === 'error' && 'حدث خطأ أثناء الرفع'}
                                      </div>
                                    </div>
                                    {uploadState === 'uploading' && (
                                      <Button 
                                        variant="destructive" 
                                        size="sm"
                                        onClick={() => {
                                          if (uploadController) {
                                            uploadController.abort();
                                            setUploadState('idle');
                                            setUploadProgress(0);
                                            setIsUploading(false);
                                            toast({
                                              title: "تم الإلغاء",
                                              description: "تم إلغاء عملية رفع الملف"
                                            });
                                          }
                                        }}
                                      >
                                        إلغاء الرفع
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full"
                          onClick={downloadTemplate}
                        >
                          تحميل قالب تجريبي
                        </Button>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        يجب أن يحتوي الملف على عمودين: كود الطالب (إجباري)، اسم الطالب (اختياري)
                      </p>
                    </div>

                    <Button 
                      onClick={handleFileUpload} 
                      className="w-full"
                      disabled={!selectedFile || !selectedGender || !selectedGroupId || isUploading}
                    >
                      {isUploading ? "جاري الرفع..." : "رفع قائمة الطلاب"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <UserPlus className="h-4 w-4 mr-2" />
                    إضافة طالب جديد
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>إضافة طالب جديد</DialogTitle>
                    <DialogDescription>
                      املأ البيانات التالية لإضافة طالب جديد للنظام
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">اسم الطالب *</Label>
                      <Input
                        id="name"
                        value={newStudent.name}
                        onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                        placeholder="أدخل اسم الطالب الكامل"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="code">كود الطالب *</Label>
                      <Input
                        id="code"
                        value={newStudent.code}
                        onChange={(e) => setNewStudent({ ...newStudent, code: e.target.value })}
                        placeholder="مثال: STD004"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="gender">النوع *</Label>
                      <Select
                        value={newStudent.gender}
                        onValueChange={(value: 'male' | 'female') => setNewStudent({ ...newStudent, gender: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="اختر النوع" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">ذكر</SelectItem>
                          <SelectItem value="female">أنثى</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="group">المجموعة *</Label>
                      <Select
                        value={newStudent.group_id}
                        onValueChange={(value) => setNewStudent({ ...newStudent, group_id: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="اختر المجموعة" />
                        </SelectTrigger>
                        <SelectContent>
                          {groups.map((group) => (
                            <SelectItem key={group.id} value={group.id}>
                              {group.name} - {group.day} {group.time}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <Button 
                      onClick={handleAddStudent} 
                      className="w-full"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "جاري الإضافة..." : "إضافة الطالب"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="البحث في الطلاب..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-6">
            {/* جدول الطلاب */}
            <div>
              <h3 className="text-lg font-medium mb-4">الطلاب</h3>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>الاسم</TableHead>
                      <TableHead>الكود</TableHead>
                      <TableHead>المجموعة</TableHead>
                      <TableHead>الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8">
                          جاري تحميل البيانات...
                        </TableCell>
                      </TableRow>
                    ) : filteredStudents.filter(s => s.gender === 'male').length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                          لا يوجد طلاب
                        </TableCell>
                      </TableRow>
                    ) : (
                      // تجميع الطلاب حسب الكود وعرض كل كود مرتين
                      Object.values(
                        filteredStudents
                          .filter(s => s.gender === 'male')
                          .reduce((acc, student) => {
                            if (!acc[student.code]) {
                              acc[student.code] = {
                                code: student.code,
                                records: [],
                                group: student.groups?.name
                              };
                            }
                            acc[student.code].records.push(student);
                            return acc;
                          }, {} as Record<string, { code: string; records: Student[]; group: string; }>)
                      )
                      .sort((a, b) => {
                        const numA = parseInt(a.code.match(/\d+/)?.[0] || '0');
                        const numB = parseInt(b.code.match(/\d+/)?.[0] || '0');
                        return numA - numB;
                      })
                      .map(({ code, records, group }) => [
                        // عرض السجل مع الاسم
                        <TableRow key={`${code}-1`}>
                          <TableCell className="font-medium">
                            {records.find(r => r.name)?.name || ''}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{code}</Badge>
                          </TableCell>
                          <TableCell>{group}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="sm">
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleDeleteStudent(records[0].id)}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>,
                        // عرض السجل بدون اسم
                        <TableRow key={`${code}-2`}>
                          <TableCell className="font-medium"></TableCell>
                          <TableCell>
                            <Badge variant="outline">{code}</Badge>
                          </TableCell>
                          <TableCell>{group}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="sm">
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleDeleteStudent(records[0].id)}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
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

            {/* جدول الطالبات */}
            <div>
              <h3 className="text-lg font-medium mb-4">الطالبات</h3>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>الاسم</TableHead>
                      <TableHead>الكود</TableHead>
                      <TableHead>المجموعة</TableHead>
                      <TableHead>الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8">
                          جاري تحميل البيانات...
                        </TableCell>
                      </TableRow>
                    ) : filteredStudents.filter(s => s.gender === 'female').length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                          لا توجد طالبات
                        </TableCell>
                      </TableRow>
                    ) : (
                      // تجميع الطالبات حسب الكود وعرض كل كود مرتين
                      Object.values(
                        filteredStudents
                          .filter(s => s.gender === 'female')
                          .reduce((acc, student) => {
                            if (!acc[student.code]) {
                              acc[student.code] = {
                                code: student.code,
                                records: [],
                                group: student.groups?.name
                              };
                            }
                            acc[student.code].records.push(student);
                            return acc;
                          }, {} as Record<string, { code: string; records: Student[]; group: string; }>)
                      )
                      .sort((a, b) => {
                        const numA = parseInt(a.code.match(/\d+/)?.[0] || '0');
                        const numB = parseInt(b.code.match(/\d+/)?.[0] || '0');
                        return numA - numB;
                      })
                      .map(({ code, records, group }) => [
                        // عرض السجل مع الاسم
                        <TableRow key={`${code}-1`}>
                          <TableCell className="font-medium">
                            {records.find(r => r.name)?.name || ''}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{code}</Badge>
                          </TableCell>
                          <TableCell>{group}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="sm">
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleDeleteStudent(records[0].id)}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>,
                        // عرض السجل بدون اسم
                        <TableRow key={`${code}-2`}>
                          <TableCell className="font-medium"></TableCell>
                          <TableCell>
                            <Badge variant="outline">{code}</Badge>
                          </TableCell>
                          <TableCell>{group}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="sm">
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleDeleteStudent(records[0].id)}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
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
        </CardContent>
      </Card>
    </div>
  );
};

export default StudentsManagement;