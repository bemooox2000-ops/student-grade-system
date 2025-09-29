import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  UserPlus, 
  BookOpen, 
  BarChart3, 
  Upload, 
  Settings,
  Home,
  GraduationCap,
  TrendingUp
} from "lucide-react";
import { Link } from "react-router-dom";
import type { Database } from "@/integrations/supabase/types";

type Activity = Database['public']['Tables']['activities']['Row'] & {
  groups?: { name: string };
};
import StudentsManagement from "@/components/admin/StudentsManagement";
import GroupsManagement from "@/components/admin/GroupsManagement";
import GradesManagement from "@/components/admin/GradesManagement";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");

  const [activities, setActivities] = useState<Activity[]>([]);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalGroups: 0,
    completedWeeks: 0,
    averageGrade: 0
  });

  const fetchActivities = async () => {
    try {
      const { data, error } = await supabase
        .from('activities')
        .select(`
          *,
          groups:group_id (*)
        `)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;
      setActivities(data || []);
    } catch (error) {
      console.error('Error fetching activities:', error);
    }
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // إجمالي الطلاب
        const { count: totalStudents } = await supabase
          .from('students')
          .select('*', { count: 'exact', head: true });
        
        // عدد المجموعات
        const { count: totalGroups } = await supabase
          .from('groups')
          .select('*', { count: 'exact', head: true });

        // الأسابيع المكتملة (الأسابيع التي لها درجات)
        const { data: weeksData } = await supabase
          .from('grades')
          .select('week_number')
          .order('week_number');
        
        const uniqueWeeks = new Set(weeksData?.map(w => w.week_number) || []);
        const completedWeeks = uniqueWeeks.size;

        // متوسط الدرجات
        const { data: gradesData } = await supabase
          .from('grades')
          .select('grade');

        const averageGrade = gradesData?.length 
          ? Math.round((gradesData.reduce((sum, g) => sum + g.grade, 0) / gradesData.length) * 10) / 10
          : 0;

        setStats({
          totalStudents,
          totalGroups,
          completedWeeks,
          averageGrade
        });

      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
    fetchActivities();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary rounded-lg">
                <GraduationCap className="h-8 w-8 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">لوحة التحكم - أ. أحمد قطب</h1>
                <p className="text-sm text-muted-foreground">إدارة نظام درجات الأحياء</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/">
                <Button variant="outline" size="sm" className="flex items-center gap-2">
                  <Home className="h-4 w-4" />
                  الصفحة الرئيسية
                </Button>
              </Link>
              <Link to="/settings">
                <Button variant="outline" size="sm" className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  الإعدادات
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              نظرة عامة
            </TabsTrigger>
            <TabsTrigger value="students" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              إدارة الطلاب
            </TabsTrigger>
            <TabsTrigger value="groups" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              إدارة المجموعات
            </TabsTrigger>
            <TabsTrigger value="grades" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              إدارة الدرجات
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">إجمالي الطلاب</CardTitle>
                  <Users className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{stats.totalStudents}</div>
                  <p className="text-xs text-muted-foreground">+12 منذ الشهر الماضي</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">المجموعات النشطة</CardTitle>
                  <BookOpen className="h-4 w-4 text-secondary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-secondary">{stats.totalGroups}</div>
                  <p className="text-xs text-muted-foreground">موزعة على الفترات</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">الأسابيع المكتملة</CardTitle>
                  <BarChart3 className="h-4 w-4 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-accent">{stats.completedWeeks}/35</div>
                  <p className="text-xs text-muted-foreground">من إجمالي المنهج</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-success/10 to-success/5 border-success/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">متوسط الدرجات</CardTitle>
                  <TrendingUp className="h-4 w-4 text-success" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-success">{stats.averageGrade}%</div>
                  <p className="text-xs text-muted-foreground">+2.1% من الأسبوع الماضي</p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>الإجراءات السريعة</CardTitle>
                <CardDescription>المهام الأكثر استخداماً في النظام</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Button 
                    onClick={() => setActiveTab("students")}
                    className="h-20 flex-col gap-2"
                    variant="outline"
                  >
                    <UserPlus className="h-6 w-6" />
                    إضافة طالب جديد
                  </Button>
                  
                  <Button 
                    onClick={() => setActiveTab("grades")}
                    className="h-20 flex-col gap-2"
                    variant="outline"
                  >
                    <Upload className="h-6 w-6" />
                    رفع درجات الأسبوع
                  </Button>
                  
                  <Button 
                    onClick={() => setActiveTab("groups")}
                    className="h-20 flex-col gap-2"
                    variant="outline"
                  >
                    <BookOpen className="h-6 w-6" />
                    إدارة المجموعات
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>النشاط الأخير</CardTitle>
                <CardDescription>آخر العمليات المنفذة في النظام</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {activities.length > 0 ? (
                    activities.map(activity => {
                      const activityIcon = {
                        'grade_upload': <Upload className="h-4 w-4" />,
                        'student_add': <UserPlus className="h-4 w-4" />,
                        'group_create': <BookOpen className="h-4 w-4" />
                      }[activity.type] || <BarChart3 className="h-4 w-4" />;

                      const getTimeAgo = (date: string) => {
                        const diff = Date.now() - new Date(date).getTime();
                        const minutes = Math.floor(diff / 60000);
                        const hours = Math.floor(minutes / 60);
                        const days = Math.floor(hours / 24);

                        if (days > 0) return `منذ ${days} يوم${days > 1 ? ' ' : ''}`;
                        if (hours > 0) return `منذ ${hours} ساعة${hours > 2 ? ' ' : ''}`;
                        if (minutes > 0) return `منذ ${minutes} دقيقة${minutes > 2 ? ' ' : ''}`;
                        return 'الآن';
                      };

                      return (
                        <div key={activity.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                          <div className="bg-success text-success-foreground p-2 rounded-lg">
                            {activityIcon}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{activity.description}</p>
                            <p className="text-sm text-muted-foreground">
                              {activity.groups?.name} - {getTimeAgo(activity.created_at)}
                            </p>
                          </div>
                          <Badge 
                            variant={activity.status === 'completed' ? "secondary" : "outline"}
                          >
                            {activity.status === 'completed' ? 'مكتملة' : 'قيد التنفيذ'}
                          </Badge>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      لا يوجد نشاطات حديثة
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="students">
            <StudentsManagement />
          </TabsContent>

          <TabsContent value="groups">
            <GroupsManagement />
          </TabsContent>

          <TabsContent value="grades">
            <GradesManagement />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminDashboard;