import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GraduationCap, Search, BookOpen, Award, LogIn, LogOut, Settings } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const Index = () => {
  console.log('Index component rendering...');
  const navigate = useNavigate();
  const { user, userRole, signOut, isLoading } = useAuth();
  const [studentCode, setStudentCode] = useState("");
  const [gender, setGender] = useState("");
  const [isSearching, setIsSearching] = useState(false);


  const handleSearch = async () => {
    if (!studentCode || !gender) return;
    
    setIsSearching(true);
    // Simulate API call
    setTimeout(() => {
      setIsSearching(false);
      // Navigate to results page with search parameters
      navigate(`/results?code=${studentCode}&gender=${gender}`);
    }, 1000);
  };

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
                <h1 className="text-xl font-bold text-foreground">أكاديمية الأستاذ أحمد قطب</h1>
                <p className="text-sm text-muted-foreground">للأحياء - المرحلة الثانوية</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {!isLoading && user ? (
                <>
                  {userRole === 'admin' && (
                    <Link to="/admin">
                      <Button variant="outline" size="sm">
                        <Settings className="h-4 w-4 mr-2" />
                        لوحة التحكم
                      </Button>
                    </Link>
                  )}
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => signOut()}
                    className="text-destructive hover:text-destructive"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    تسجيل الخروج
                  </Button>
                </>
              ) : (
                <Link to="/auth">
                  <Button variant="outline" size="sm">
                    <LogIn className="h-4 w-4 mr-2" />
                    تسجيل الدخول
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-accent/10 text-accent px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Award className="h-4 w-4" />
              نظام متابعة درجات الأحياء
            </div>
            <h2 className="text-4xl font-bold text-foreground mb-4">
              استعلم عن درجاتك الأسبوعية
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              تابع تقدمك في مادة الأحياء على مدار 35 أسبوع مع الأستاذ أحمد قطب
            </p>
          </div>

          {/* Search Form */}
          <Card className="shadow-xl border-0 bg-card/60 backdrop-blur-sm">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-foreground">البحث عن النتائج</CardTitle>
              <CardDescription>
                أدخل كود الطالب ونوعه للاستعلام عن الدرجات
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="studentCode" className="text-foreground font-medium">
                  كود الطالب
                </Label>
                <Input
                  id="studentCode"
                  placeholder="أدخل كود الطالب هنا"
                  value={studentCode}
                  onChange={(e) => setStudentCode(e.target.value)}
                  className="text-lg py-3 text-center"
                  dir="ltr"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender" className="text-foreground font-medium">
                  النوع
                </Label>
                <Select value={gender} onValueChange={setGender}>
                  <SelectTrigger className="text-lg py-3">
                    <SelectValue placeholder="اختر النوع" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">ذكر</SelectItem>
                    <SelectItem value="female">أنثى</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={handleSearch}
                disabled={!studentCode || !gender || isSearching}
                className="w-full text-lg py-6"
                size="lg"
              >
                {isSearching ? (
                  "جاري البحث..."
                ) : (
                  <>
                    <Search className="h-5 w-5 mr-2" />
                    استعلام عن النتائج
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <div className="text-center p-6 rounded-lg bg-card/40 backdrop-blur-sm">
              <div className="bg-accent/10 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
                <BookOpen className="h-6 w-6 text-accent" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">متابعة أسبوعية</h3>
              <p className="text-sm text-muted-foreground">تتبع درجاتك على مدار 35 أسبوع</p>
            </div>

            <div className="text-center p-6 rounded-lg bg-card/40 backdrop-blur-sm">
              <div className="bg-warning/10 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Award className="h-6 w-6 text-warning" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">تقييم شامل</h3>
              <p className="text-sm text-muted-foreground">درجات مفصلة لكل موضوع في المنهج</p>
            </div>

            <div className="text-center p-6 rounded-lg bg-card/40 backdrop-blur-sm">
              <div className="bg-success/10 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
                <GraduationCap className="h-6 w-6 text-success" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">تحديث فوري</h3>
              <p className="text-sm text-muted-foreground">النتائج محدثة باستمرار</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;