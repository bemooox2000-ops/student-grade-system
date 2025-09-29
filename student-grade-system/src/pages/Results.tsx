import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, User, Calendar, BarChart3, TrendingUp, FileText, Trophy, Target } from "lucide-react";

interface WeeklyGrade {
  week: number;     // week_number from database
  topic: string;    // Generated from week number
  score: number;    // grade from database
  maxScore: number; // Always 100 in our system
  date: string;     // created_at from database
}

interface StudentResult {
  studentName: string;  // name from students table
  studentCode: string;  // code from students table
  gender: string;      // gender from students table
  group: string;       // group name from groups table
  grades: WeeklyGrade[];
}

const Results = () => {
  const [searchParams] = useSearchParams();
  const studentCode = searchParams.get('code');
  const gender = searchParams.get('gender');
  
  const [studentData, setStudentData] = useState<StudentResult | null>(null);
  const [loading, setLoading] = useState(true);

  // Mock data - في التطبيق الحقيقي سيتم جلب البيانات من قاعدة البيانات
  useEffect(() => {
    const fetchStudentData = async () => {
      if (!studentCode) return;
      
      setLoading(true);
      try {
        // 1. جلب بيانات الطالب
        let query = supabase
          .from('students')
          .select(`
            *,
            groups:group_id (
              name
            )
          `)
          .eq('code', studentCode);
          
        // إضافة فلتر النوع إذا تم تحديده
        if (gender && (gender === 'male' || gender === 'female')) {
          query = query.eq('gender', gender);
        }

        const { data: studentData, error: studentError } = await query.single();

        if (studentError) throw studentError;
        if (!studentData) {
          setStudentData(null);
          setLoading(false);
          return;
        }

        // 2. جلب درجات الطالب
        const { data: gradesData, error: gradesError } = await supabase
          .from('grades')
          .select('*')
          .eq('student_id', studentData.id)
          .order('week_number');

        if (gradesError) throw gradesError;

        // 3. تنسيق البيانات
        const formattedData: StudentResult = {
          studentName: studentData.name,
          studentCode: studentData.code,
          gender: studentData.gender,
          group: studentData.groups?.name || 'غير محدد',
          grades: gradesData.map(grade => ({
            week: grade.week_number,
            topic: 'الأسبوع ' + grade.week_number,  // Since we don't have topics in schema
            score: grade.grade,
            maxScore: 100, // Grades are out of 100 in our schema
            date: grade.created_at
          }))
        };

        setStudentData(formattedData);
      } catch (error) {
        console.error('Error fetching student data:', error);
        setStudentData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, [studentCode]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-lg text-muted-foreground">جاري تحميل النتائج...</p>
        </div>
      </div>
    );
  }

  if (!studentData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="p-8 text-center">
            <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">لم يتم العثور على النتائج</h2>
            <p className="text-muted-foreground mb-6">تأكد من كود الطالب والنوع المدخل</p>
            <Link to="/">
              <Button>
                <ArrowLeft className="h-4 w-4 mr-2" />
                العودة للبحث
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalScore = studentData.grades.reduce((sum, grade) => sum + grade.score, 0);
  const totalMaxScore = studentData.grades.reduce((sum, grade) => sum + grade.maxScore, 0);
  const averagePercentage = (totalScore / totalMaxScore) * 100;
  const completedWeeks = studentData.grades.length;

  const getScoreColor = (score: number, maxScore: number) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 90) return "text-success";
    if (percentage >= 70) return "text-warning";
    return "text-destructive";
  };

  const getScoreBadgeVariant = (score: number, maxScore: number) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 90) return "default";
    if (percentage >= 70) return "secondary";
    return "destructive";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <Link to="/">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                العودة للبحث
              </Button>
            </Link>
            <div className="text-center">
              <h1 className="text-xl font-bold text-foreground">نتائج الطالب</h1>
              <p className="text-sm text-muted-foreground">أكاديمية الأستاذ أحمد قطب</p>
            </div>
            <div className="w-24"></div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Student Info */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <User className="h-8 w-8 text-primary" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-2xl">{studentData.studentName}</CardTitle>
                <CardDescription className="text-lg">
                  كود الطالب: {studentData.studentCode} • {studentData.gender} • {studentData.group}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <BarChart3 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">إجمالي النقاط</p>
                  <p className="text-2xl font-bold">{totalScore}/{totalMaxScore}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-secondary/10 rounded-lg">
                  <Target className="h-5 w-5 text-secondary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">النسبة المئوية</p>
                  <p className="text-2xl font-bold">{averagePercentage.toFixed(1)}%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-success/10 rounded-lg">
                  <Trophy className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">الأسابيع المكتملة</p>
                  <p className="text-2xl font-bold">{completedWeeks}/35</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-warning/10 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">التقدير العام</p>
                  <p className="text-lg font-bold">
                    {averagePercentage >= 90 ? "ممتاز" : averagePercentage >= 70 ? "جيد" : "يحتاج تحسين"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Progress Overview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>نظرة عامة على التقدم</CardTitle>
            <CardDescription>التقدم الإجمالي في المنهج</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">التقدم في المنهج</span>
                <span className="text-sm text-muted-foreground">{completedWeeks} من 35 أسبوع</span>
              </div>
              <Progress value={(completedWeeks / 35) * 100} className="h-3" />
              
              <div className="flex items-center justify-between mt-4">
                <span className="text-sm font-medium">الأداء العام</span>
                <span className="text-sm text-muted-foreground">{averagePercentage.toFixed(1)}%</span>
              </div>
              <Progress value={averagePercentage} className="h-3" />
            </div>
          </CardContent>
        </Card>

        {/* Detailed Grades Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>الدرجات التفصيلية</CardTitle>
                <CardDescription>درجات جميع الأسابيع المكتملة</CardDescription>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>آخر تحديث: اليوم</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>الأسبوع</TableHead>
                    <TableHead>الموضوع</TableHead>
                    <TableHead>التاريخ</TableHead>
                    <TableHead>الدرجة</TableHead>
                    <TableHead>النسبة المئوية</TableHead>
                    <TableHead>التقييم</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {studentData.grades.map((grade, index) => {
                    const percentage = (grade.score / grade.maxScore) * 100;
                    return (
                      <TableRow key={index}>
                        <TableCell>
                          <Badge variant="outline">الأسبوع {grade.week}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">{grade.topic}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(grade.date).toLocaleDateString('ar-EG')}
                        </TableCell>
                        <TableCell>
                          <span className={getScoreColor(grade.score, grade.maxScore)}>
                            {grade.score} / {grade.maxScore}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress value={percentage} className="w-16" />
                            <span className="text-sm">{percentage.toFixed(1)}%</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getScoreBadgeVariant(grade.score, grade.maxScore)}>
                            {percentage >= 90 ? "ممتاز" : percentage >= 70 ? "جيد" : "يحتاج تحسين"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Results;