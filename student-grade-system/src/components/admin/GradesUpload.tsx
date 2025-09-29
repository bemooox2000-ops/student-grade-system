import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Upload, AlertTriangle, Loader2 } from "lucide-react";
import * as XLSX from 'xlsx';

interface GradeRow {
  code: string;
  week: number;
  topic: string;
  score: number;
}

export default function GradesUpload() {
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [stats, setStats] = useState<{
    total: number;
    success: number;
    failed: number;
    errors: string[];
  } | null>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setStats(null);

    try {
      const data = await readExcelFile(file);
      await processGrades(data);
    } catch (error: any) {
      console.error('Error processing file:', error);
      toast({
        title: "خطأ",
        description: error.message || "حدث خطأ أثناء معالجة الملف",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      // تنظيف حقل الملف
      event.target.value = '';
    }
  };

  const readExcelFile = (file: File): Promise<GradeRow[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const worksheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          // التحقق من صحة البيانات
          const validatedData = jsonData.map((row: any, index) => {
            if (!row.code || !row.week || !row.topic || row.score === undefined) {
              throw new Error(`صف ${index + 2}: بيانات غير مكتملة`);
            }

            return {
              code: row.code.toString(),
              week: parseInt(row.week),
              topic: row.topic,
              score: parseInt(row.score)
            };
          });

          resolve(validatedData);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = () => reject(new Error('خطأ في قراءة الملف'));
      reader.readAsArrayBuffer(file);
    });
  };

  const processGrades = async (grades: GradeRow[]) => {
    const stats = {
      total: grades.length,
      success: 0,
      failed: 0,
      errors: [] as string[]
    };

    for (const grade of grades) {
      try {
        // 1. البحث عن معرف الطالب
        const { data: student, error: studentError } = await supabase
          .from('students')
          .select('id')
          .eq('code', grade.code)
          .single();

        if (studentError || !student) {
          throw new Error(`لم يتم العثور على الطالب برقم ${grade.code}`);
        }

        // 2. إضافة أو تحديث الدرجة
        const { error: gradeError } = await supabase
          .from('grades')
          .upsert({
            student_id: student.id,
            week: grade.week,
            topic: grade.topic,
            score: grade.score,
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'student_id,week'
          });

        if (gradeError) throw gradeError;

        stats.success++;
      } catch (error: any) {
        stats.failed++;
        stats.errors.push(`${grade.code}: ${error.message}`);
      }
    }

    setStats(stats);

    // إظهار رسالة النجاح/الفشل
    if (stats.failed === 0) {
      toast({
        title: "تم بنجاح",
        description: `تم رفع ${stats.success} درجة بنجاح`,
      });
    } else {
      toast({
        title: "اكتمل مع وجود أخطاء",
        description: `تم رفع ${stats.success} درجة بنجاح، فشل في رفع ${stats.failed} درجة`,
        variant: "destructive",
      });
    }
  };

  const downloadTemplate = () => {
    const ws = XLSX.utils.json_to_sheet([
      {
        code: "12345",
        week: 1,
        topic: "المراجعة",
        score: 20
      }
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, "grades_template.xlsx");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>رفع الدرجات</CardTitle>
        <CardDescription>
          قم برفع ملف Excel يحتوي على درجات الطلاب
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>ملف الدرجات</Label>
          <div className="flex items-center gap-4">
            <Input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileUpload}
              disabled={isUploading}
              className="flex-1"
            />
            <Button
              variant="outline"
              onClick={downloadTemplate}
              disabled={isUploading}
            >
              تحميل النموذج
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            يجب أن يحتوي الملف على الأعمدة التالية: code, week, topic, score
          </p>
        </div>

        {isUploading && (
          <div className="flex items-center justify-center p-4">
            <Loader2 className="h-6 w-6 animate-spin text-primary mr-2" />
            <span>جاري رفع وتحديث الدرجات...</span>
          </div>
        )}

        {stats && (
          <Alert variant={stats.failed === 0 ? "default" : "destructive"}>
            <div className="flex items-start gap-4">
              {stats.failed === 0 ? (
                <Upload className="h-5 w-5" />
              ) : (
                <AlertTriangle className="h-5 w-5" />
              )}
              <div>
                <AlertTitle>نتيجة رفع الدرجات</AlertTitle>
                <AlertDescription>
                  <div className="mt-2 space-y-1">
                    <p>إجمالي الدرجات: {stats.total}</p>
                    <p className="text-green-600 dark:text-green-400">
                      تم رفعها بنجاح: {stats.success}
                    </p>
                    {stats.failed > 0 && (
                      <>
                        <p className="text-destructive">فشل في الرفع: {stats.failed}</p>
                        <div className="mt-2 space-y-1">
                          {stats.errors.map((error, index) => (
                            <p key={index} className="text-sm text-destructive">
                              {error}
                            </p>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </AlertDescription>
              </div>
            </div>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}