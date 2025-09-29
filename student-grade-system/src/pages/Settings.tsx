import { useState, useEffect } from "react";
import { useSettings } from "@/contexts/SettingsContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Palette, Languages, Monitor, Lock, Settings as SettingsIcon, Save, Database, AlertTriangle, Trash2, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export default function Settings() {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const { t, i18n } = useTranslation();
  const [isDeleting, setIsDeleting] = useState(false);
  const [activeTab, setActiveTab] = useState("appearance");

  // حالة الإعدادات
  const { theme, setTheme } = useTheme();
  const { settings, updateSettings, isLoading } = useSettings();
    

    
    // إعدادات الواجهة


  const handleSave = async () => {
    setIsSaving(true);
    try {
      // التحقق من صحة القيم
      if (settings.totalWeeks < 1 || settings.totalWeeks > 52) {
        throw new Error('invalid_weeks');
      }
      if (settings.maxGrade < 0 || settings.maxGrade > 100) {
        throw new Error('invalid_max_grade');
      }
      if (settings.passGrade < 0 || settings.passGrade > settings.maxGrade) {
        throw new Error('invalid_pass_grade');
      }

      // حفظ الإعدادات في Local Storage
      localStorage.setItem('direction', settings.direction);
      localStorage.setItem('fontSize', settings.fontSize);
      document.documentElement.style.fontSize = {
        small: '14px',
        normal: '16px',
        large: '18px'
      }[settings.fontSize];

      // Settings will be updated through the context

      toast({
        title: "تم الحفظ",
        description: "تم حفظ الإعدادات بنجاح",
      });

      // محاولة إضافة نشاط جديد (تجاهل الأخطاء مؤقتاً)
      try {
        await supabase.from('activities').insert({
          type: 'settings_update',
          description: 'تم تحديث إعدادات النظام',
          status: 'completed',
          metadata: {
            total_weeks: settings.totalWeeks,
            max_grade: settings.maxGrade,
            pass_grade: settings.passGrade
          }
        });
      } catch (error) {
        // تجاهل أخطاء إضافة النشاط
        console.log('Could not add activity - database not available');
      }

    } catch (error: any) {
      console.error('Error saving settings:', error);
      let errorMessage = "حدث خطأ أثناء حفظ الإعدادات";
      
      if (error.message === 'invalid_weeks') {
        errorMessage = "عدد الأسابيع يجب أن يكون بين 1 و 52";
      } else if (error.message === 'invalid_max_grade') {
        errorMessage = "الدرجة النهائية يجب أن تكون بين 0 و 100";
      } else if (error.message === 'invalid_pass_grade') {
        errorMessage = "درجة النجاح يجب أن تكون أقل من أو تساوي الدرجة النهائية";
      }

      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const clearAllData = async () => {
    setIsDeleting(true);
    try {
      // حذف الدرجات أولاً (بسبب العلاقات)
      const { error: gradesError } = await supabase
        .from('grades')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000');

      if (gradesError) throw gradesError;

      // حذف الطلاب
      const { error: studentsError } = await supabase
        .from('students')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000');

      if (studentsError) throw studentsError;

      // حذف المجموعات
      const { error: groupsError } = await supabase
        .from('groups')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000');

      if (groupsError) throw groupsError;

      toast({
        title: "تم بنجاح",
        description: "تم حذف جميع البيانات من النظام",
      });

    } catch (error) {
      console.error('Error clearing data:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء حذف البيانات",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="container max-w-5xl py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t('settings.title')}</h1>
          <p className="text-muted-foreground">
            {t('settings.subtitle')}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => window.history.back()}>
            <ArrowLeft className="h-4 w-4 ml-2" />
            {t('common.back')}
          </Button>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4 ml-2" />
            {t('settings.save')}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="appearance" className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            {t('settings.appearance.title')}
          </TabsTrigger>
          <TabsTrigger value="language" className="flex items-center gap-2">
            <Languages className="h-4 w-4" />
            {t('settings.language.title')}
          </TabsTrigger>
          <TabsTrigger value="interface" className="flex items-center gap-2">
            <Monitor className="h-4 w-4" />
            {t('settings.interface.title')}
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Lock className="h-4 w-4" />
            {t('settings.security.title')}
          </TabsTrigger>
          <TabsTrigger value="system" className="flex items-center gap-2">
            <SettingsIcon className="h-4 w-4" />
            {t('settings.system.title')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="appearance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('settings.appearance.title')}</CardTitle>
              <CardDescription>
                {t('settings.appearance.description')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>السمة</Label>
                <Select
                  value={theme}
                  onValueChange={(value) => setTheme(value as 'light' | 'dark' | 'system')}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر السمة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">فاتح</SelectItem>
                    <SelectItem value="dark">داكن</SelectItem>
                    <SelectItem value="system">حسب النظام</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>{t('settings.appearance.fontSize')}</Label>
                <Select
                  value={settings.fontSize}
                  onValueChange={(value) =>
                    updateSettings({ fontSize: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('settings.appearance.fontSize')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">{t('settings.appearance.fontSizes.small')}</SelectItem>
                    <SelectItem value="normal">{t('settings.appearance.fontSizes.normal')}</SelectItem>
                    <SelectItem value="large">{t('settings.appearance.fontSizes.large')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="language" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('settings.language.title')}</CardTitle>
              <CardDescription>
                {t('settings.language.description')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>{t('settings.language.select')}</Label>
                <Select
                  value={i18n.language}
                  onValueChange={(value) => i18n.changeLanguage(value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('settings.language.select')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ar">{t('settings.language.languages.ar')}</SelectItem>
                    <SelectItem value="en">{t('settings.language.languages.en')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="interface" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('settings.interface.title')}</CardTitle>
              <CardDescription>
                {t('settings.interface.description')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>{t('settings.interface.itemsPerPage')}</Label>
                <Select
                  value={settings.itemsPerPage.toString()}
                  onValueChange={(value) =>
                    updateSettings({ itemsPerPage: parseInt(value) })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('settings.interface.itemsPerPage')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>{t('settings.interface.sortStudentsBy')}</Label>
                <Select
                  value={settings.sortStudentsBy}
                  onValueChange={(value) =>
                    updateSettings({ sortStudentsBy: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('settings.interface.sortStudentsBy')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="code">{t('settings.interface.sortOptions.code')}</SelectItem>
                    <SelectItem value="name">{t('settings.interface.sortOptions.name')}</SelectItem>
                    <SelectItem value="group">{t('settings.interface.sortOptions.group')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <Label>{t('settings.interface.showGradeColors')}</Label>
                <Switch
                  checked={settings.showGradeColors}
                  onCheckedChange={(checked) =>
                    updateSettings({ showGradeColors: checked })
                  }
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('settings.security.title')}</CardTitle>
              <CardDescription>
                {t('settings.security.description')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>{t('settings.security.twoFactor')}</Label>
                <Switch
                  checked={settings.enableTwoFactor}
                  onCheckedChange={(checked) =>
                    updateSettings({ enableTwoFactor: checked })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>{t('settings.security.sessionTimeout')}</Label>
                <Select
                  value={settings.sessionTimeout.toString()}
                  onValueChange={(value) =>
                    updateSettings({ sessionTimeout: parseInt(value) })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('settings.security.sessionTimeout')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">{t('settings.security.timeouts.15')}</SelectItem>
                    <SelectItem value="30">{t('settings.security.timeouts.30')}</SelectItem>
                    <SelectItem value="60">{t('settings.security.timeouts.60')}</SelectItem>
                    <SelectItem value="120">{t('settings.security.timeouts.120')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('settings.system.title')}</CardTitle>
              <CardDescription>
                {t('settings.system.description')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>{t('settings.system.totalWeeks')}</Label>
                <Input
                  type="number"
                  value={settings.totalWeeks}
                  onChange={(e) =>
                    updateSettings({
                      totalWeeks: parseInt(e.target.value)
                    })
                  }
                  min={1}
                  max={52}
                />
              </div>

              <div className="space-y-2">
                <Label>{t('settings.system.maxGrade')}</Label>
                <Input
                  type="number"
                  value={settings.maxGrade}
                  onChange={(e) =>
                    updateSettings({
                      maxGrade: parseInt(e.target.value)
                    })
                  }
                  min={0}
                  max={100}
                />
              </div>

              <div className="space-y-2">
                <Label>{t('settings.system.passGrade')}</Label>
                <Input
                  type="number"
                  value={settings.passGrade}
                  onChange={(e) =>
                    updateSettings({
                      passGrade: parseInt(e.target.value)
                    })
                  }
                  min={0}
                  max={100}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle>{t('settings.system.cleanup.title')}</CardTitle>
          <CardDescription>{t('settings.system.cleanup.description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>{t('settings.system.cleanup.warning.title')}</AlertTitle>
            <AlertDescription>
              {t('settings.system.cleanup.warning.description')}
              <ul className="list-disc list-inside mt-2">
                <li>{t('settings.system.cleanup.warning.items.groups')}</li>
                <li>{t('settings.system.cleanup.warning.items.students')}</li>
                <li>{t('settings.system.cleanup.warning.items.grades')}</li>
              </ul>
              {t('settings.system.cleanup.warning.finalNote')}
            </AlertDescription>
          </Alert>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="destructive" disabled={isDeleting}>
                <Trash2 className="h-4 w-4 mr-2" />
                {isDeleting ? t('settings.system.cleanup.deleting') : t('settings.system.cleanup.button')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('settings.system.cleanup.confirm.title')}</DialogTitle>
                <DialogDescription>
                  {t('settings.system.cleanup.confirm.description')}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => {}}>{t('settings.system.cleanup.confirm.cancel')}</Button>
                <Button 
                  variant="destructive" 
                  onClick={clearAllData}
                  disabled={isDeleting}
                >
                  {isDeleting ? t('settings.system.cleanup.deleting') : t('settings.system.cleanup.confirm.confirm')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
      </TabsContent>
      </Tabs>
    </div>
  );
}