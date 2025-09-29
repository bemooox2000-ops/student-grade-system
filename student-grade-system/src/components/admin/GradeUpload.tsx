import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { read, utils, writeFile, WorkBook, WorkSheet } from 'xlsx';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/hooks/use-toast';
import { FileSpreadsheet, Download } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';

interface UploadedGrade {
  code: string;
  grade: number;
}

function GradeUpload({
  weekNumber,
  groupName,
  onSuccess
}: {
  weekNumber: string;
  groupName: string | null;
  onSuccess: () => void;
}) {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedGrades, setUploadedGrades] = useState<UploadedGrade[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setUploadError(null);
    setUploadProgress(0);
    setIsUploading(true);
    setUploadedGrades([]);

    if (!groupName) {
      setUploadError('يجب اختيار المجموعة أولاً');
      setIsUploading(false);
      return;
    }

    try {
      // التحقق من وجود ملف
      if (!acceptedFiles || acceptedFiles.length === 0) {
        throw new Error('لم يتم اختيار ملف');
      }

      // التحقق من نوع الملف من خلال اسمه
      const file = acceptedFiles[0];
      const isForMales = file.name.toLowerCase().includes('_طلاب_');
      const isForFemales = file.name.toLowerCase().includes('_طالبات_');

      if (!isForMales && !isForFemales) {
        throw new Error('يجب استخدام القالب الذي تم تحميله من النظام (قالب الطلاب أو قالب الطالبات)');
      }

      const gender = isForMales ? 'male' : 'female';

      // قراءة الملف
      const data = await file.arrayBuffer();
      if (!data) {
        throw new Error('فشل في قراءة الملف');
      }

      const workbook = read(data);
      if (!workbook || !workbook.SheetNames || workbook.SheetNames.length === 0) {
        throw new Error('الملف ليس ملف Excel صالح');
      }

      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      if (!worksheet) {
        throw new Error('لم يتم العثور على ورقة عمل في الملف');
      }

      // قراءة كل البيانات من Excel بدون أي تجاهل
      const rawData = utils.sheet_to_json(worksheet, { 
        header: 1,
        raw: true, // قراءة القيم كما هي
        blankrows: true, // تضمين الصفوف الفارغة
        rawNumbers: false // قراءة الأرقام كما هي بدون تحويل
      }) as Array<Array<any>>;

      if (!rawData || !Array.isArray(rawData)) {
        throw new Error('حدث خطأ في قراءة الملف. تأكد من أن الملف بتنسيق Excel صحيح');
      }

      if (rawData.length < 2) {
        throw new Error('الملف يحتوي على عناوين فقط. يجب إضافة بيانات الطلاب');
      }

      // تنظيف البيانات وحذف الصفوف الفارغة
      const cleanData = rawData.filter(row => 
        row.some(cell => cell !== '' && cell !== null && cell !== undefined)
      );

      // التحقق من وجود بيانات في الصف الأول
      if (!rawData[0] || !Array.isArray(rawData[0]) || rawData[0].length === 0) {
        throw new Error('لم يتم العثور على عناوين الأعمدة في الملف');
      }

      // تحويل العناوين إلى نص وتنظيفها
      const headers = rawData[0].map((header: any) => 
        String(header).trim().toLowerCase()
      );

      console.log('File headers:', headers); // للمساعدة في التشخيص

      // البحث عن عمود رقم الطالب
      const possibleCodeHeaders = ['رقم', 'كود', 'code', 'رقم الطالب', 'كود الطالب'];
      const studentCodeIndex = headers.findIndex(header => 
        possibleCodeHeaders.some(possible => header.includes(possible))
      );

      if (studentCodeIndex === -1) {
        throw new Error('لم يتم العثور على عمود رقم/كود الطالب. يجب أن يحتوي العمود على كلمة "رقم" أو "كود"');
      }

      // البحث عن عمود الدرجة
      const possibleGradeHeaders = ['درجة', 'الدرجة', 'grade', 'درجة الفصل', 'درجة الاختبار'];
      const gradeHeaderIndex = headers.findIndex(header => 
        possibleGradeHeaders.some(possible => header.includes(possible))
      );

      if (gradeHeaderIndex === -1) {
        throw new Error('لم يتم العثور على عمود الدرجة. يجب أن يحتوي العمود على كلمة "درجة"');
      }

      // التحقق من وجود بيانات في الأعمدة
      const hasData = rawData.slice(1).some(row => 
        row[studentCodeIndex] && row[gradeHeaderIndex] !== undefined
      );

      if (!hasData) {
        throw new Error('لم يتم العثور على بيانات صالحة في الملف. تأكد من وجود أكواد ودرجات في الأعمدة الصحيحة.');
      }

      // تجميع كل البيانات كما هي
      const grades: { code: string; grade: number; rowIndex: number; sequence_number?: number }[] = [];
      
      for (let i = 1; i < rawData.length; i++) {
        const row = rawData[i];
        const code = row[studentCodeIndex];
        const grade = row[gradeHeaderIndex];

        // إضافة كل البيانات بدون أي تجاهل
        grades.push({
          code: code ? String(code) : '',
          grade: grade ? Number(grade) : 0,
          rowIndex: i,
          sequence_number: 1
        });
      }

      // التحقق من وجود بيانات
      if (grades.length === 0) {
        throw new Error('لم يتم العثور على أي بيانات في الملف');
      }

      // ترتيب الدرجات حسب ترتيبها في الملف الأصلي
      grades.sort((a, b) => a.rowIndex - b.rowIndex);

      // التحقق من البيانات
      const invalidGrades = grades.filter(g => 
        isNaN(g.grade) || g.grade < 0 || g.grade > 100 || !g.code || g.rowIndex < 1
      );

      if (invalidGrades.length > 0) {
        throw new Error(`توجد درجات غير صالحة في الملف. تأكد أن جميع الدرجات بين 0 و 100`);
      }

      // جلب معرف المجموعة
      const { data: groupData, error: groupError } = await supabase
        .from('groups')
        .select('id')
        .eq('name', groupName)
        .single();

      if (groupError || !groupData) {
        throw new Error('خطأ في العثور على المجموعة');
      }

      // جلب الطلاب في المجموعة حسب الجنس
      const { data: studentsData, error: studentsError } = await supabase
        .from('students')
        .select('*')
        .eq('group_id', groupData.id)
        .eq('gender', gender);

      if (studentsError || !studentsData) {
        throw new Error('خطأ في جلب بيانات الطلاب');
      }

      const students = studentsData as Array<{
        id: string;
        code: string;
        name: string | null;
        gender: 'male' | 'female';
        group_id: string;
        sequence_number: number;
        created_at: string;
        updated_at: string;
      }>;

      // التحقق من وجود جميع الطلاب وصحة الجنس
      const missingStudents = grades.filter(grade => 
        !students.some(student => 
          student.code === grade.code && 
          (student.sequence_number || 1) === (grade.sequence_number || 1)
        )
      );

      if (missingStudents.length > 0) {
        const uniqueMissingCodes = [...new Set(missingStudents.map(s => `${s.code}(${s.sequence_number})`))];
        const genderText = gender === 'male' ? 'الطلاب' : 'الطالبات';
        throw new Error(`بعض الأكواد غير موجودة في قائمة ${genderText}: ${uniqueMissingCodes.join(', ')}`);
      }

      // تجميع الدرجات لكل طالب
      const gradesByStudent = new Map<string, { student: any, grades: number[] }>();
      
      for (const grade of grades) {
        const student = students.find(s => s.code === grade.code);
        if (!student) {
          throw new Error(`لم يتم العثور على الطالب برقم ${grade.code}`);
        }

        if (!gradesByStudent.has(student.id)) {
          gradesByStudent.set(student.id, { student, grades: [] });
        }
        gradesByStudent.get(student.id)?.grades.push(grade.grade);
      }

      // تحويل البيانات للتخزين في قاعدة البيانات مع الحفاظ على التكرار
      const gradesToInsert = [];
      for (const [studentId, data] of gradesByStudent.entries()) {
        for (const grade of data.grades) {
          gradesToInsert.push({
            student_id: studentId,
            week_number: Number(weekNumber),
            grade: grade
          });
        }
      }

      // حذف الدرجات الموجودة قبل إضافة الجديدة
      const studentIds = [...gradesByStudent.keys()];
      
      const { error: deleteError } = await supabase
        .from('grades')
        .delete()
        .eq('week_number', Number(weekNumber))
        .in('student_id', studentIds);

      if (deleteError) {
        throw deleteError;
      }

      // رفع الدرجات الجديدة للقاعدة مع الحفاظ على التكرار
      const { error: insertError } = await supabase
        .from('grades')
        .insert(gradesToInsert);

      if (insertError) {
        throw insertError;
      }

      setUploadedGrades(grades);
      setUploadProgress(100);
      toast({
        title: "تم بنجاح",
        description: `تم رفع ${grades.length} درجة للأسبوع ${weekNumber}`,
      });
      onSuccess();

    } catch (error) {
      console.error('Error processing file:', error);
      setUploadError(error instanceof Error ? error.message : 'حدث خطأ أثناء معالجة الملف');
    } finally {
      setIsUploading(false);
    }
  }, [groupName, weekNumber, onSuccess]);

  const downloadTemplate = useCallback(async (gender: 'male' | 'female') => {
    if (!groupName) return;

    try {
      // جلب معرف المجموعة
      const { data: groupData, error: groupError } = await supabase
        .from('groups')
        .select('id')
        .eq('name', groupName)
        .single();

      if (groupError || !groupData) {
        throw new Error('خطأ في العثور على المجموعة');
      }

      // جلب الطلاب في المجموعة حسب الجنس
      const { data: students, error: studentsError } = await supabase
        .from('students')
        .select('code, name')
        .eq('group_id', groupData.id)
        .eq('gender', gender)
        .order('code');

      if (studentsError) {
        throw new Error('خطأ في جلب بيانات الطلاب');
      }

      // دالة لاستخراج الرقم من الكود
      const extractNumber = (code: string) => {
        const match = code.match(/(\d+)/);
        return match ? parseInt(match[1]) : 0;
      };

      // دالة لاستخراج الجزء النصي من الكود
      const extractPrefix = (code: string) => {
        return code.replace(/[0-9]/g, '');
      };

      // ترتيب الطلاب حسب الكود
      const sortedStudents = [...students].sort((a, b) => {
        const prefixA = extractPrefix(a.code);
        const prefixB = extractPrefix(b.code);
        if (prefixA !== prefixB) {
          return prefixA.localeCompare(prefixB);
        }
        return extractNumber(a.code) - extractNumber(b.code);
      });

      // إنشاء ملف Excel
      const worksheet: WorkSheet = utils.json_to_sheet([]);
      
      // إضافة العناوين
      utils.sheet_add_aoa(worksheet, [['رقم الطالب', 'الاسم', 'الدرجة']], { origin: 'A1' });
      
      // إضافة بيانات الطلاب المرتبة مع تكرار كل كود مرتين
      const data = sortedStudents.flatMap(student => [
        // السطر الأول مع الاسم
        [student.code, student.name || '', ''],
        // السطر الثاني بدون اسم
        [student.code, '', '']
      ]);
      utils.sheet_add_aoa(worksheet, data, { origin: 'A2' });

      // تنسيق العرض
      const columnWidths = [
        { wch: 15 }, // code
        { wch: 30 }, // name
        { wch: 10 }  // grade
      ];
      worksheet['!cols'] = columnWidths;

      // إنشاء الملف
      const workbook: WorkBook = {
        Sheets: { 'Grades': worksheet },
        SheetNames: ['Grades']
      };

      // تحميل الملف
      const genderText = gender === 'male' ? 'طلاب' : 'طالبات';
      writeFile(workbook, `grades_template_${groupName}_${genderText}_week${weekNumber}.xlsx`);

      toast({
        title: "تم بنجاح",
        description: `تم تحميل قالب درجات ${gender === 'male' ? 'الطلاب' : 'الطالبات'}`,
      });
    } catch (error) {
      console.error('Error creating template:', error);
      toast({
        title: "خطأ",
        description: error instanceof Error ? error.message : "حدث خطأ أثناء تحميل القالب",
        variant: "destructive"
      });
    }
  }, [groupName, weekNumber]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'text/csv': ['.csv']
    },
    maxFiles: 1,
    disabled: isUploading || !groupName
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>رفع الدرجات</CardTitle>
        <CardDescription>قم برفع ملف Excel يحتوي على درجات الطلاب</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsTemplateDialogOpen(true)}
            disabled={!groupName}
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            تحميل قالب الدرجات
          </Button>
        </div>

        <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>اختر نوع القالب</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 gap-4 py-4">
              <Button
                variant="outline"
                onClick={() => {
                  downloadTemplate('male');
                  setIsTemplateDialogOpen(false);
                }}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                تحميل قالب درجات الطلاب
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  downloadTemplate('female');
                  setIsTemplateDialogOpen(false);
                }}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                تحميل قالب درجات الطالبات
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
            transition-colors duration-200 space-y-4
            ${isDragActive ? 'border-primary bg-primary/10' : 'border-gray-300 hover:border-primary'}
            ${!groupName ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          <input {...getInputProps()} />
          <FileSpreadsheet className="h-12 w-12 mx-auto text-muted-foreground" />
          <div>
            {isDragActive ? (
              <p>أفلت الملف هنا</p>
            ) : (
              <div className="space-y-2">
                <p>اسحب وأفلت ملف Excel هنا، أو انقر للاختيار</p>
                <p className="text-sm text-muted-foreground">
                  يجب أن يحتوي الملف على عمودين: code للكود و grade للدرجة
                </p>
              </div>
            )}
          </div>
          {!groupName && (
            <p className="text-sm text-destructive">يجب اختيار المجموعة أولاً</p>
          )}
          {uploadError && (
            <Alert variant="destructive">
              <AlertTitle>خطأ</AlertTitle>
              <AlertDescription>{uploadError}</AlertDescription>
            </Alert>
          )}
        </div>

        {isUploading && (
          <div className="mt-4 space-y-2">
            <p className="text-sm text-muted-foreground">جاري رفع وتحليل الملف...</p>
            <Progress value={uploadProgress} />
          </div>
        )}

        {uploadedGrades.length > 0 && (
          <div className="mt-4 space-y-2">
            <p>تم رفع {uploadedGrades.length} درجة بنجاح.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default GradeUpload;